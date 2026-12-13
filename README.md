# Personal Finance Manager

A simple, beginner-friendly Personal Finance Manager web application built with **React**, **FastAPI**, and **SQLite**.

## Features

- **Dashboard**: View current balance, total income, total expenses, recent transactions, and a monthly overview.
- **Add, Edit & Delete Transactions**: Manage income and expense records with validation.
- **Categories**: Organize transactions into `Food`, `Travel`, `Shopping`, `Education`, `Salary`, and `Other`.
- **Search & Filters**: Search by title or notes and filter by category or type (`income` / `expense`).
- **Monthly Summary**: Compare monthly income, expenses, and net balance.
- **Local Persistence**: Data is stored locally in `backend/finance.db` using SQLite.

## Project Structure

```
personal-finance-manager/
├── backend/
│   ├── database.py         # SQLite connection and table initialization
│   ├── main.py             # FastAPI REST endpoints and CORS setup
│   ├── schemas.py          # Pydantic request/response validation models
│   └── requirements.txt    # Python dependencies
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js      # Vite dev server and /api proxy
│   └── src/
│       ├── api.js          # Fetch helpers for FastAPI endpoints
│       ├── App.jsx         # Main app layout and state
│       ├── App.css         # Dark theme styles and responsive layout
│       ├── index.css       # Base theme variables and reset
│       ├── main.jsx
│       └── components/
│           ├── MonthlySummary.jsx
│           ├── TransactionForm.jsx
│           └── TransactionTable.jsx
├── .gitignore
└── README.md
```

## Setup Instructions

### 1. Backend (FastAPI)

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment:

- **Windows (PowerShell):**
  ```powershell
  .\.venv\Scripts\Activate.ps1
  ```
- **macOS / Linux:**
  ```bash
  source .venv/bin/activate
  ```

Install dependencies and start the server:

```bash
pip install -r requirements.txt
uvicorn main:app --reload
```

The FastAPI server runs at `http://127.0.0.1:8000` (API docs at `http://127.0.0.1:8000/docs`).

### 2. Frontend (React + Vite)

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

The React app runs at `http://localhost:5173`.

## API Endpoints

- `GET /api/health` — Server health check
- `GET /api/summary` — Current balance, total income, and total expenses
- `GET /api/monthly-summary` — Monthly income, expenses, and net totals
- `GET /api/transactions` — List transactions (supports `search`, `category`, `type`)
- `POST /api/transactions` — Add a transaction
- `PUT /api/transactions/{id}` — Update a transaction
- `DELETE /api/transactions/{id}` — Delete a transaction
