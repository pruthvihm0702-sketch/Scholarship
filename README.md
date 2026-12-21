# Scholarship & Government Scheme Eligibility Checker (India)

A production-minded, full-stack educational welfare discovery platform built for students across India. It helps students find Central Government and State (Karnataka & All-India) scholarships matching their academic, demographic, and financial background using a **deterministic, rule-based eligibility engine** with zero personal data retention.

---

## 🏛️ Key Features

- **Public Web Application:**
  - **Home Page:** Clear value proposition, "Start Eligibility Check" primary CTA, quick search, real database-backed featured schemes, and three-step discovery breakdown.
  - **Student Eligibility Questionnaire:** Responsive stepper wizard covering education level, course, institution type, state of domicile, social category (SC/ST/OBC/EWS/General/Minority), qualifying marks %, annual family income in INR with presets, and voluntary disability/gender declarations.
  - **3-Tier Evaluated Results:**
    1. `Meets listed criteria`: All known mandatory criteria satisfied on verified rules.
    2. `Potential match — verification needed`: Matching academic profile but missing optional information (e.g. income not entered) or unverified demo status.
    3. `Does not meet listed criteria`: Disqualifying criteria clearly highlighted (e.g. family income exceeded, state domicile mismatch).
  - **Criterion-by-Criterion Reasoning:** Detailed audit accordion showing each rule, operator, student value, required condition, and official government notification clause reference.
  - **Directory & Filters:** Search with multi-dimensional filtering by State, Central/State type, Education Level, Category, Income range, Benefit type, Application status, and Verification confidence.
  - **Full Scheme Pages:** Deep profiles with statutory benefits, document checklists with issuing authorities, exclusions, application steps, and direct links to official portals (`scholarships.gov.in`, `ssp.postmatric.karnataka.gov.in`, etc.).
  - **About, Methodology, Privacy & Contact Pages:** Transparent disclosure of deterministic rules and Indian data privacy standards.

- **Deterministic Rule Engine:**
  - Evaluates structured rules with type-safe operators (`equals`, `in`, `greater_than`, `greater_than_or_equal`, `less_than`, `less_than_or_equal`, `boolean_equals`).
  - Supports OR condition groups (e.g. alternative qualifying courses or multiple category paths).
  - Handles missing student info safely without guessing.
  - Disclaims that final eligibility and disbursements are made exclusively by the administering authority.
  - Keeps AI optional and independent; never uses probabilistic guesses to determine eligibility.

- **Protected Administrator Dashboard:**
  - Secure role-based authentication (PBKDF2-SHA256 password hashing, JWT Bearer tokens).
  - Scheme CRUD management, live rule addition, benefit and document management.
  - Record verification workflow with audit logging.
  - CLI bootstrapping tool (`python -m app.cli create-admin`) to prevent default or hardcoded credentials.

- **Privacy & Security by Design:**
  - **Zero Sensitive Data:** Never collects or stores Aadhaar numbers, bank accounts, parent identities, or passwords.
  - **In-Memory Rule Processing:** Questionnaire answers are evaluated in-memory and discarded. Responses are never saved to database tables.
  - **Transparent Data-Confidence Badges:** Clearly labels verified official records versus unverified demonstration seed records.

---

## 💻 Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React, React Router v7 |
| **Backend** | Python FastAPI, Pydantic v2, SQLAlchemy 2.0 ORM, PyJWT |
| **Database** | SQLite (development) with SQLAlchemy abstraction ready for PostgreSQL |
| **Testing** | Pytest, Pytest-Asyncio, HTTPX, Vitest, React Testing Library, JSDOM |

---

## 📁 Repository Structure

```
SCR/
├── backend/
│   ├── app/
│   │   ├── api/             # REST endpoints (public, eligibility, auth, admin)
│   │   ├── engine/          # Deterministic rule engine & comparison operators
│   │   ├── models/          # SQLAlchemy normalized database models
│   │   ├── schemas/         # Pydantic v2 validation models
│   │   ├── security/        # PBKDF2 password hashing & JWT token handling
│   │   ├── seed/            # Verified Central & Karnataka schemes starter dataset
│   │   ├── cli.py           # Command-line administrative tool
│   │   ├── config.py        # Environment settings (Pydantic BaseSettings)
│   │   ├── database.py      # SQLAlchemy session & SQLite foreign keys
│   │   └── main.py          # FastAPI application entrypoint & middleware
│   ├── tests/               # Unit & integration test suites
│   ├── pytest.ini           # Pytest configuration
│   ├── requirements.txt     # Backend Python dependencies
│   ├── .env.example         # Environment template
│   └── .env                 # Local configuration
├── frontend/
│   ├── src/
│   │   ├── api/             # Typed API client
│   │   ├── components/      # Common badges, Navbar, Footer
│   │   ├── pages/           # Public, Questionnaire, Results, Detail, Admin pages
│   │   ├── test/            # Vitest component & questionnaire tests
│   │   ├── types/           # Core TypeScript interfaces
│   │   ├── App.tsx          # Router configuration
│   │   └── index.css        # Tailwind styles & theme variables
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── vitest.config.ts
├── start.bat                # Windows 1-click startup launcher
├── run-dev.ps1              # PowerShell 1-click startup launcher
└── README.md
```

---

## 🚀 Quick Start (Open Directly in Browser)

Simply double-click **`index.html`** in the project root folder (`SCR/index.html`) — no server, batch file, or startup script required.

The standalone HTML file bundles the React UI, Tailwind CSS, curated dataset, and deterministic client-side eligibility engine so browsing, searching, filtering, scheme detail pages, and the eligibility check all work directly in the browser.

If you edit files inside `frontend/src/`, rebuild the standalone `index.html` with:
```bash
cd frontend
npm run build
```
*(This updates both `frontend/dist/index.html` and the root `index.html`.)*

> **Note:** Administrator login and editing persistent database records require the optional FastAPI backend inside `backend/`.

---

## 🛠️ Manual Installation & Setup

### 1. Prerequisites
- **Python**: 3.10+ (Tested on Python 3.14)
- **Node.js**: v18+ (Tested on Node v24.15.0 with npm 11+)

---

### 2. Backend Setup
```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
.\venv\Scripts\activate
# Linux/macOS:
# source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Initialize database and seed starter dataset
python -m app.cli init-db
```

#### Create an Administrator Account (Owner-Only, Terminal):
Public admin sign-up on the website is disabled so visitors cannot register themselves as admin. Create your own User ID and password privately in your terminal:

For the standalone **`index.html`** website (writes only a salted SHA-256 hash into `frontend/src/lib/localAdminConfig.ts` and rebuilds `index.html`):
```cmd
cd backend
.\venv\Scripts\python.exe -m app.cli create-admin --local
```

For the **backend SQLite/PostgreSQL database**:
```cmd
cd backend
.\venv\Scripts\python.exe -m app.cli create-admin
```
*(Prompts for your User ID/email and a hidden password — nothing is echoed or hardcoded.)*

#### Run Backend Server:
```bash
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

---

### 3. Frontend Setup
```bash
# Open a new terminal in the frontend directory
cd frontend

# Install node dependencies
npm install

# Start Vite dev server
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🧪 Running Automated Tests

### 1. Backend Test Suite (Pytest)
Tests cover relational operators, evaluator logic, OR condition groups, missing criteria handling, income cutoffs, public API routes, synthetic student eligibility checks, and admin authentication:
```bash
cd backend
.\venv\Scripts\pytest
```
*Result: 30 passed in < 1 second.*

### 2. Frontend Test Suite (Vitest)
Tests cover component badges, status chips, multi-step questionnaire validation, and results categorization:
```bash
cd frontend
npm test
```
*Result: 7 passed in 1.4 seconds.*

### 3. Frontend Production Build Check
```bash
cd frontend
npm run build
```
*Compiles TypeScript and generates optimized client bundle in `frontend/dist` without errors.*

---

## 📊 Starter Dataset: Verified Indian & Karnataka Schemes

The database comes pre-seeded with authentic, verified Central and Karnataka state welfare scholarships sourced from published guidelines:

1. **SSP Karnataka - Post-Matric Scholarship for SC/ST Students**
   - *Authority:* Karnataka State Scholarship Portal (SSP), Social Welfare Department.
   - *Rules:* Karnataka domicile, SC/ST social category, family income $\le ₹2,50,000$.
   - *Benefits:* 100% course tuition fee waiver + monthly hostel maintenance allowance.
   - *Official Portal:* `https://ssp.postmatric.karnataka.gov.in/`

2. **SSP Karnataka - Post-Matric Scholarship for Backward Classes (OBC)**
   - *Authority:* Department of Backward Classes Welfare (BCWD), Karnataka.
   - *Rules:* Karnataka domicile, OBC category, income $\le ₹2,50,000$.
   - *Benefits:* Government fee concession + Vidyasiri food and accommodation stipend.

3. **Central Sector Scheme of Scholarship for College and University Students (PM-USP)**
   - *Authority:* Department of Higher Education, Ministry of Education, GoI.
   - *Rules:* Regular UG/PG degree, marks $\ge 80\%$ (top 20th percentile), income $\le ₹4,50,000$.
   - *Benefits:* ₹12,000/yr for UG; ₹20,000/yr for PG.
   - *Official Portal:* `https://scholarships.gov.in/`

4. **AICTE Pragati Scholarship Scheme for Girl Students**
   - *Authority:* All India Council for Technical Education (AICTE), Ministry of Education.
   - *Rules:* Female students in technical degree/diploma, family income $\le ₹8,00,000$.
   - *Benefits:* ₹50,000 per annum lump sum contingency and college fee grant.

5. **Post-Matric Scholarship Scheme for Minorities (MoMA)**
   - *Authority:* Ministry of Minority Affairs, GoI.
   - *Rules:* Notified minority community, marks $\ge 50\%$, income $\le ₹2,00,000$.
   - *Benefits:* Admission/tuition fee subsidy + monthly maintenance allowance.

6. **Post-Matric Scholarship for Students with Disabilities (DEPwD)**
   - *Authority:* Department of Empowerment of Persons with Disabilities, MSJE.
   - *Rules:* Certified benchmark disability ($\ge 40\%$), family income $\le ₹2,50,000$.
   - *Benefits:* Maintenance allowance, reader/escort grant, and assistive books allowance.

7. **INSPIRE Scholarship for Higher Education (SHE)**
   - *Authority:* Department of Science and Technology (DST), GoI.
   - *Rules:* Basic/Natural sciences degree (B.Sc / Int. M.Sc), top 1% board cutoff ($\ge 90\%$).
   - *Benefits:* ₹80,000 per annum (₹60,000 cash + ₹20,000 summer research project mentorship).

8. **Demo / Unverified Research Fellowship Seed Scheme**
   - Clearly labeled record: `[Demo/Unverified] National Advanced Research Fellowship Prototype`.
   - Used for testing platform warning banners, audit logs, and development inspection.

---

## 🔒 Security, Privacy & Compliance

- **No Passwords or PII in Questionnaire:** Evaluated without requiring user sign-in; answers are held in volatile RAM for the duration of the HTTP request and discarded immediately after.
- **Parametrized SQL Queries:** SQLAlchemy ORM ensures immunization against SQL injection attacks.
- **Cryptographic Password Storage:** Administrative passwords hashed using PBKDF2 with SHA-256 and unique cryptographic salts (100,000 iterations).
- **HTTP Security Headers:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `X-XSS-Protection: 1; mode=block`, and `Referrer-Policy: strict-origin-when-cross-origin`.
- **CORS Allowlist:** Narrowly configured to explicit development and production origins.

---

## 🌐 Production Deployment Guide

### Database Migration to PostgreSQL
The backend uses SQLAlchemy 2.0 abstractions. To switch from SQLite to PostgreSQL:
1. Set `DATABASE_URL` in `backend/.env`:
   ```env
   DATABASE_URL=postgresql://dbuser:securepassword@dbhost:5432/scholarships
   ```
2. Install `psycopg2-binary` or `asyncpg`:
   ```bash
   pip install psycopg2-binary
   ```
3. Run `python -m app.cli init-db` to create the schema and seed verified data.

### Production ASGI Server
Run behind a reverse proxy (Nginx or Caddy) with TLS/HTTPS:
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

### Frontend Static Build
```bash
cd frontend
npm run build
```
Serve the generated `frontend/dist` directory using Nginx, Cloudflare Pages, or AWS S3 + CloudFront with clean history fallback.

---

## 📋 Summary of Implemented Features

1. **Full-stack Architecture:** FastAPI + React 19 + TypeScript + Vite + Tailwind CSS.
2. **Deterministic Rules Engine:** Type-safe relational operators, mandatory vs optional handling, OR condition groups, missing information reasoning.
3. **Public Pages:** Home, 4-step Questionnaire Stepper, 3-Tier Results Page, Filterable Catalog, Deep Scheme Detail Pages, About, Methodology, Privacy Policy, and Feedback.
4. **Authoritative Links & Data Confidence:** Explicit badges distinguishing verified official gazette entries from unverified demo data.
5. **Admin Portal:** JWT authentication, dashboard analytics, rule management, scheme creation/editing, verification status toggles, and audit logging.
6. **Testing & Quality:** 30 passing backend pytest tests, 7 passing frontend vitest tests, and error-free TypeScript production build.

---

© 2026 Scholarship & Government Scheme Eligibility Checker. Built for students across India.
