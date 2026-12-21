import argparse
import getpass
import hashlib
import json
import secrets
import shutil
import subprocess
import sys
from pathlib import Path

from app.database import SessionLocal
from app.models.audit import AdminAuditLog
from app.models.user import User
from app.security.auth import get_password_hash
from app.seed.seeder import init_db

ROOT_DIR = Path(__file__).resolve().parents[2]
FRONTEND_DIR = ROOT_DIR / "frontend"
LOCAL_ADMIN_CONFIG_PATH = FRONTEND_DIR / "src" / "lib" / "localAdminConfig.ts"
LOCAL_HASH_ITERATIONS = 10000


def hash_local_password(password: str, salt: str, iterations: int = LOCAL_HASH_ITERATIONS) -> str:
    """Salted iterative SHA-256 matching frontend/src/lib/localStore.ts bit-for-bit."""
    digest = f"{salt}:{password}"
    for i in range(iterations):
        digest = hashlib.sha256(f"{salt}:{digest}:{i}".encode("utf-8")).hexdigest()
    return digest


def create_admin(email: str, password: str, full_name: str, role: str = "superadmin"):
    db = SessionLocal()
    try:
        existing = db.query(User).filter(User.email == email).first()
        if existing:
            print(f"Error: User with ID / email '{email}' already exists.")
            sys.exit(1)

        admin_user = User(
            email=email,
            hashed_password=get_password_hash(password),
            full_name=full_name,
            role=role,
            is_active=True,
        )
        db.add(admin_user)
        db.flush()

        audit = AdminAuditLog(
            admin_id=admin_user.id,
            admin_email=admin_user.email,
            action="CREATE_ADMIN",
            entity_type="USER",
            entity_id=admin_user.id,
            details=f"Admin account created via CLI for {email} with role {role}.",
        )
        db.add(audit)
        db.commit()
        print(f"Success: Backend administrator '{email}' created successfully.")
    except Exception as e:
        db.rollback()
        print(f"Failed to create admin: {e}")
        sys.exit(1)
    finally:
        db.close()


def create_local_admin(email: str, password: str, full_name: str, role: str = "superadmin", rebuild: bool = True):
    salt = secrets.token_hex(16)
    password_hash = hash_local_password(password, salt, LOCAL_HASH_ITERATIONS)
    payload = {
        "email": email,
        "full_name": full_name,
        "role": role,
        "salt": salt,
        "password_hash": password_hash,
        "iterations": LOCAL_HASH_ITERATIONS,
    }
    ts_content = (
        "export interface LocalAdminHashConfig {\n"
        "  email: string;\n"
        "  full_name: string;\n"
        "  role: 'admin' | 'superadmin';\n"
        "  salt: string;\n"
        "  password_hash: string;\n"
        "  iterations: number;\n"
        "}\n\n"
        "// Generated privately via: python -m app.cli create-admin --local\n"
        "// Contains ONLY a salted SHA-256 hash — never a plaintext password.\n"
        f"export const LOCAL_ADMIN_CONFIG: LocalAdminHashConfig | null = {json.dumps(payload, indent=2)};\n"
    )
    LOCAL_ADMIN_CONFIG_PATH.write_text(ts_content, encoding="utf-8")
    print(f"Success: Wrote salted admin hash for '{email}' to {LOCAL_ADMIN_CONFIG_PATH}.")

    if rebuild:
        npm = shutil.which("npm")
        if not npm:
            print("Warning: 'npm' not found on PATH. Run 'npm run build' in frontend/ to update index.html.")
            return
        print("Rebuilding standalone index.html...")
        result = subprocess.run([npm, "run", "build"], cwd=str(FRONTEND_DIR))
        if result.returncode != 0:
            print("Error: Frontend build failed. Fix errors and run 'npm run build' in frontend/.")
            sys.exit(result.returncode)
        print(f"Done! Open {ROOT_DIR / 'index.html'} and sign in with your admin User ID and password.")


def main():
    parser = argparse.ArgumentParser(description="Scholarship Eligibility Checker Administrative CLI")
    subparsers = parser.add_subparsers(dest="command", help="Available subcommands")

    # Command: init-db
    subparsers.add_parser("init-db", help="Initialize and seed database")

    # Command: create-admin
    admin_parser = subparsers.add_parser("create-admin", help="Create an administrator account privately via terminal")
    admin_parser.add_argument("--email", type=str, required=False, help="Admin User ID or email")
    admin_parser.add_argument("--password", type=str, required=False, help="Admin password (omit to type hidden)")
    admin_parser.add_argument("--name", type=str, required=False, default="Scholarship Admin", help="Admin full name")
    admin_parser.add_argument("--role", type=str, default="superadmin", choices=["admin", "superadmin"], help="Role")
    admin_parser.add_argument(
        "--local",
        action="store_true",
        help="Write a salted SHA-256 hash into the standalone HTML build (index.html) and rebuild it.",
    )
    admin_parser.add_argument(
        "--no-build",
        action="store_true",
        help="With --local, update localAdminConfig.ts without running npm run build.",
    )

    args = parser.parse_args()

    if args.command == "init-db":
        init_db()
    elif args.command == "create-admin":
        email = args.email.strip().lower() if args.email else input("Enter admin User ID / email: ").strip().lower()
        if len(email) < 3:
            print("Error: Admin User ID / email must be at least 3 characters.")
            sys.exit(1)

        password = args.password
        if not password:
            password = getpass.getpass("Enter admin password: ").strip()
            confirm = getpass.getpass("Confirm password: ").strip()
            if password != confirm:
                print("Error: Passwords do not match.")
                sys.exit(1)

        if len(password) < 8:
            print("Error: Password must be at least 8 characters.")
            sys.exit(1)

        if args.local:
            create_local_admin(
                email=email,
                password=password,
                full_name=args.name,
                role=args.role,
                rebuild=not args.no_build,
            )
        else:
            create_admin(email=email, password=password, full_name=args.name, role=args.role)
    else:
        parser.print_help()


if __name__ == "__main__":
    main()
