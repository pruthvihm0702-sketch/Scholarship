export interface LocalAdminHashConfig {
  email: string;
  full_name: string;
  role: 'admin' | 'superadmin';
  salt: string;
  password_hash: string;
  iterations: number;
}

// Generated privately via: python -m app.cli create-admin --local
// Contains ONLY a salted SHA-256 hash — never a plaintext password.
export const LOCAL_ADMIN_CONFIG: LocalAdminHashConfig | null = {
  "email": "admin@gmail.com",
  "full_name": "Administrator",
  "role": "superadmin",
  "salt": "1259ae0ae7b3864ee6ae738bd9261aa0",
  "password_hash": "9fab651b33478cb79ade5e654897ec8842ae0f828093a6b8498f79076d1c8dd4",
  "iterations": 10000
};
