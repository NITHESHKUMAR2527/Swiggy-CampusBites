# Swiggy CampusBites – Smart Group Food Ordering

> **"Good Food. Great Friends. Smarter Orders."**  
> Hackathon Prototype for **Swiggy Food for Thought 2.0**

CampusBites is a full-stack smart group food ordering platform built specifically for college students in India. It lets students form campus squads, share invitation codes, add individual meals with cart-ownership protection, split delivery charges and group discounts proportionally to the exact paisa (`₹0.01`), get AI-assisted budget meal recommendations via **SmartBite AI**, track simulated orders, earn campus rewards, and view live analytics.

---

## 1. Problem Statement

College students frequently order food together in hostels and classrooms, facing:
- Friction coordinating everyone's orders in messy chat threads.
- Different food preferences (veg/non-veg/cuisine) and tight student budgets.
- High individual delivery & platform charges.
- Confusion and rounding errors when splitting shared fees and discounts.
- Lack of affordable student-tailored group deals.

## 2. Proposed Solution

**CampusBites** brings the entire group food workflow into one cohesive web platform:
- **Group Rooms** with countdown timers, unique invite codes (`CB-XXXXXX`), and shareable links.
- **Individual Cart Protection** so friends cannot accidentally edit or delete each other's items (`403 Forbidden` enforced server-side).
- **Automatic Proportional Bill Splitting** using integer paise and the **Hamilton Largest Remainder Method** — mathematically guaranteeing `SUM(individual payables) == final group bill`.
- **Smart Group Discounts** with configurable tier rules (`₹500 → ₹20`, `₹800 → ₹50`, `₹1,200 → ₹100`) plus optional squad bonus coupons (`LUNCH50`).
- **SmartBite AI** (Python FastAPI microservice) providing real deterministic scoring & 2-item value combos under budget, with optional Gemini API narrative enhancement.
- **Modular Swiggy MCP Adapter** (`SwiggyIntegrationService`) cleanly separating mock/demo catalog operations from future authorized Swiggy MCP tools.

---

## 3. Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite 6, TypeScript, Tailwind CSS 3, React Router 6, Lucide React, Recharts |
| **Backend** | Java 21, Spring Boot 3.4, Spring Web, Spring Data JPA, Spring Security (JWT + BCrypt), Jakarta Validation |
| **Database** | MySQL 8.0 (production/dev profile `mysql`) & H2 MySQL-compatible mode (zero-setup `demo` profile) |
| **AI Service** | Python 3.14, FastAPI, Pydantic v2, Uvicorn, optional `google-genai` LLM hook |
| **Integration** | Modular `SwiggyIntegrationService` port with `MockSwiggyIntegrationAdapter` (demo mode) |

---

## 4. Project Structure

```text
Swiggy-CampusBites/
├── frontend/               # React + Vite + TypeScript + Tailwind UI (port 5173)
│   ├── public/images/      # Studio-lit bespoke food photography (.jpg)
│   └── src/                # Pages, components, contexts, typed API client
├── backend/                # Java 21 + Spring Boot 3.4 REST API (port 8080)
│   ├── .tools/             # Portable Apache Maven 3.9.9 (local dev convenience)
│   └── src/                # Entities, repositories, services, controllers, tests
├── ai-service/             # Python FastAPI SmartBite AI engine (port 8000)
│   ├── main.py
│   └── requirements.txt
├── database/               # MySQL 8.0 DDL & sample data scripts
│   ├── schema.sql
│   └── seed.sql
├── docs/                   # Architecture & REST API reference
│   └── API_AND_ARCHITECTURE.md
├── start-all.ps1           # One-click Windows launcher for all 3 services
└── README.md
```

---

## 5. System Architecture

```text
React + Vite Frontend (5173)
        │  REST / JSON (Vite /api proxy)
        ▼
Spring Boot 3.4 Backend (8080)
  ├── Spring Security (JWT + BCrypt + Demo Auth endpoint)
  ├── BillSplitService (Hamilton Largest Remainder in exact paise)
  ├── DiscountService (Configurable coupon/tier rules)
  ├── SwiggyIntegrationService ──► MockSwiggyIntegrationAdapter (Demo Mode)
  ├── SmartBiteService ──────────► Python FastAPI AI Service (8000)
  │                                  (rule-based scorer + optional Gemini LLM)
  └── Spring Data JPA / Hibernate
        ├── Profile: demo  ──► H2 In-Memory (MySQL compatibility mode)
        └── Profile: mysql ──► MySQL 8.0 (campusbites DB)
```

---

## 6. Database Design

12 normalized tables defined in [`database/schema.sql`](database/schema.sql):
`colleges`, `students`, `restaurants`, `menu_items`, `coupons`, `group_orders`, `group_members`, `cart_items`, `customer_orders`, `order_items`, `payments`, `rewards`.

All foreign keys, unique constraints (`uq_group_student`, `invite_code`, `email`, `order_number`), status enums, indexes, and timestamps are enforced.

---

## 7. Quick Start (Run Everything Locally)

### Prerequisites
- **Node.js 20+** (verified with v24.16.0)
- **Java JDK 21** (`C:\Program Files\Java\jdk-21.0.11`)
- **Python 3.11+** with `fastapi` and `uvicorn`
- **Optional:** MySQL 8.0 Server (only needed for `mysql` profile)

### Option A: One-Click Windows Launcher
```powershell
powershell -ExecutionPolicy Bypass -File .\start-all.ps1
```

### Option B: Run Each Service Independently

#### 1. Backend (Spring Boot on port 8080)
```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21.0.11"
cd backend
.\.tools\apache-maven-3.9.9\bin\mvn.cmd spring-boot:run
```
> By default, runs with `SPRING_PROFILES_ACTIVE=demo` (H2 MySQL-compatible DB auto-seeded with all demo accounts, restaurants, menus, `CSE Lunch Squad`, historical orders, and rewards).

**Switch to MySQL 8.0:**
```powershell
mysql -u root -p < database/schema.sql
$env:SPRING_PROFILES_ACTIVE = "mysql"
$env:DB_URL = "jdbc:mysql://localhost:3306/campusbites?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=Asia/Kolkata"
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "your_mysql_password"
.\.tools\apache-maven-3.9.9\bin\mvn.cmd spring-boot:run
```

#### 2. SmartBite AI Service (FastAPI on port 8000)
```powershell
cd ai-service
pip install -r requirements.txt
# Optional LLM summary enrichment:
# $env:GEMINI_API_KEY = "your-gemini-api-key"
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```
> Note: If the AI microservice is offline, the Spring Boot backend transparently falls back to its built-in deterministic rule engine and explicitly labels the engine in the UI.

#### 3. Frontend (React + Vite on port 5173)
```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```
Open **http://localhost:5173** in your browser.

---

## 8. Environment Variables

| Variable | Service | Default | Description |
|---|---|---|---|
| `SPRING_PROFILES_ACTIVE` | Backend | `demo` | `demo` (H2 auto-seed) or `mysql` (MySQL 8.0) |
| `DB_URL` | Backend | `jdbc:mysql://localhost:3306/campusbites...` | JDBC URL for MySQL profile |
| `DB_USERNAME` / `DB_PASSWORD` | Backend | `root` / empty | MySQL credentials |
| `JWT_SECRET` | Backend | Hackathon default | HMAC-SHA256 signing secret (override in prod) |
| `AI_SERVICE_URL` | Backend | `http://localhost:8000` | SmartBite FastAPI endpoint |
| `SWIGGY_MCP_MODE` | Backend | `MOCK_DEMO` | Integration adapter telemetry mode |
| `GEMINI_API_KEY` | AI Service | *(unset)* | Optional key to enable Gemini narrative summary |

---

## 9. Demo Login Credentials

All pre-seeded demo accounts share password **`demo123`** (or use the clearly labelled **Instant Demo Auth** buttons on `/auth`):

| Account | Email | Role |
|---|---|---|
| Nithi | `nithi@campusbites.demo` | STUDENT (Host) |
| Aarav (Friend 1) | `aarav@campusbites.demo` | STUDENT |
| Karthik (Friend 2) | `karthik@campusbites.demo` | STUDENT |
| Priya (Friend 3) | `priya@campusbites.demo` | STUDENT |
| Rohan (Friend 4) | `rohan@campusbites.demo` | STUDENT |
| CampusBites Admin | `admin@campusbites.demo` | ADMIN |

---

## 10. Hackathon Demo Scenario (`CSE Lunch Squad`)

Reproducible with zero manual DB edits!
- **College:** ABC Engineering College
- **Pre-seeded Group Invite Code:** `CB-CSE580` (or create a fresh one via **Fill CSE Lunch Squad Preset** + **Auto-Populate 4 Demo Friends**)
- **Restaurant:** Campus Food Hub
- **Selections:**
  - Nithi — Chicken Burger — `₹120`
  - Aarav (Friend 1) — Veg Pizza — `₹150`
  - Karthik (Friend 2) — Chicken Fried Rice — `₹140`
  - Priya (Friend 3) — Paneer Roll — `₹100`
  - Rohan (Friend 4) — French Fries — `₹70`
- **Calculation:**
  - Food Subtotal = `₹580`
  - Shared Delivery (`₹30`) + Platform Fee (`₹10`) + Taxes (`₹10`) = `₹50`
  - Demo Squad Coupon `LUNCH50` (5+ members & `₹500+`) = `−₹50`
  - **Final Group Bill = `₹580.00`** (verified exact match across all 5 student shares!)

### Demo Walkthrough
1. Click **Try Demo** on the landing page (logs in as Nithi via Demo Auth).
2. Open **CSE Lunch Squad (`CB-CSE580`)** from the Dashboard (or create a new group).
3. Inspect the **Combined Cart** tab — notice items owned by friends display a lock icon and reject edits server-side.
4. Switch to **Automatic Bill Split** — view the Hamilton Largest Remainder breakdown and stacked Recharts bar chart.
5. Toggle `LUNCH50` vs automatic tier rules (`TIER20` = `₹20` off at `₹500+`) to see live recalculation & progress bar.
6. Confirm simulated individual payments (or **Confirm All Payments (Demo Simulation)**).
7. Click **Place Simulated Group Order** → opens **Order Tracking** timeline with step-by-step stage simulation.
8. Check **Rewards** to see updated points & unlocked badges.
9. Open **Admin Analytics** to explore Recharts KPIs, restaurant/item rankings, Swiggy MCP status, and configurable discount rules.

---

## 11. Swiggy MCP Integration Status

- **Current Status:** `MOCK_DEMO` (`mcpConnected: false`)
- No Swiggy MCP server or authorized ordering credentials were present in the development environment.
- In accordance with best practices, CampusBites **never invents MCP tool names** and **never claims a real Swiggy order was placed**.
- Instead, `SwiggyIntegrationService` defines a clean modular port implemented by `MockSwiggyIntegrationAdapter`, displayed transparently in the **Swiggy MCP Integration Status** panel on the Dashboard and Admin pages.

---

## 12. Known Limitations (Hackathon Prototype)

- Payments, rewards, discounts, restaurants, menus, and tracking updates are simulated demo data.
- Demo Auth allows passwordless login strictly for pre-seeded `.demo` accounts; production would enforce verified college SSO/OTP, refresh tokens, and strict endpoint-level RBAC.
- No live GPS tracking is simulated or implied.
- Real Swiggy MCP order execution requires authorized Swiggy MCP tools & credentials.

---

## 13. Verification Tests

Run the Java unit test suite verifying exact paise rounding across 1, 3, 5, and 7 members:
```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21.0.11"
cd backend
.\.tools\apache-maven-3.9.9\bin\mvn.cmd test
```
