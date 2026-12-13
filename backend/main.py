from contextlib import asynccontextmanager
from typing import Optional
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from database import get_connection, init_db
from schemas import (
    ALLOWED_CATEGORIES,
    MonthlySummaryItem,
    SummaryOut,
    TransactionCreate,
    TransactionOut,
    TransactionUpdate,
)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    yield


app = FastAPI(title="Personal Finance Manager API", lifespan=lifespan)

# Allow React dev server origins to call the API.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health_check():
    return {"status": "ok"}


@app.get("/api/transactions", response_model=list[TransactionOut])
def list_transactions(
    search: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    type: Optional[str] = Query(default=None),
):
    query = "SELECT id, title, amount, type, category, date, notes, created_at FROM transactions WHERE 1=1"
    params: list = []

    if search and search.strip():
        like = f"%{search.strip()}%"
        query += " AND (title LIKE ? OR notes LIKE ?)"
        params.extend([like, like])

    if category and category != "All":
        if category not in ALLOWED_CATEGORIES:
            raise HTTPException(status_code=400, detail="Invalid category filter.")
        query += " AND category = ?"
        params.append(category)

    if type and type != "all":
        if type not in ("income", "expense"):
            raise HTTPException(status_code=400, detail="Invalid type filter.")
        query += " AND type = ?"
        params.append(type)

    query += " ORDER BY date DESC, id DESC"

    with get_connection() as conn:
        rows = conn.execute(query, params).fetchall()
    return [dict(row) for row in rows]


@app.post("/api/transactions", response_model=TransactionOut, status_code=201)
def create_transaction(payload: TransactionCreate):
    with get_connection() as conn:
        cursor = conn.execute(
            """
            INSERT INTO transactions (title, amount, type, category, date, notes)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (
                payload.title,
                round(payload.amount, 2),
                payload.type,
                payload.category,
                payload.date.isoformat(),
                payload.notes,
            ),
        )
        conn.commit()
        row = conn.execute(
            "SELECT id, title, amount, type, category, date, notes, created_at FROM transactions WHERE id = ?",
            (cursor.lastrowid,),
        ).fetchone()
    return dict(row)


@app.put("/api/transactions/{transaction_id}", response_model=TransactionOut)
def update_transaction(transaction_id: int, payload: TransactionUpdate):
    with get_connection() as conn:
        existing = conn.execute(
            "SELECT id FROM transactions WHERE id = ?",
            (transaction_id,),
        ).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Transaction not found.")

        conn.execute(
            """
            UPDATE transactions
            SET title = ?, amount = ?, type = ?, category = ?, date = ?, notes = ?
            WHERE id = ?
            """,
            (
                payload.title,
                round(payload.amount, 2),
                payload.type,
                payload.category,
                payload.date.isoformat(),
                payload.notes,
                transaction_id,
            ),
        )
        conn.commit()
        row = conn.execute(
            "SELECT id, title, amount, type, category, date, notes, created_at FROM transactions WHERE id = ?",
            (transaction_id,),
        ).fetchone()
    return dict(row)


@app.delete("/api/transactions/{transaction_id}")
def delete_transaction(transaction_id: int):
    with get_connection() as conn:
        cursor = conn.execute(
            "DELETE FROM transactions WHERE id = ?",
            (transaction_id,),
        )
        conn.commit()
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Transaction not found.")
    return {"deleted": True, "id": transaction_id}


@app.get("/api/summary", response_model=SummaryOut)
def get_summary():
    with get_connection() as conn:
        row = conn.execute(
            """
            SELECT
                COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS total_income,
                COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS total_expenses
            FROM transactions
            """
        ).fetchone()

    total_income = round(float(row["total_income"]), 2)
    total_expenses = round(float(row["total_expenses"]), 2)
    return {
        "total_income": total_income,
        "total_expenses": total_expenses,
        "balance": round(total_income - total_expenses, 2),
    }


@app.get("/api/monthly-summary", response_model=list[MonthlySummaryItem])
def get_monthly_summary():
    with get_connection() as conn:
        rows = conn.execute(
            """
            SELECT
                substr(date, 1, 7) AS month,
                COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS income,
                COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS expenses
            FROM transactions
            GROUP BY substr(date, 1, 7)
            ORDER BY month DESC
            """
        ).fetchall()

    result = []
    for row in rows:
        income = round(float(row["income"]), 2)
        expenses = round(float(row["expenses"]), 2)
        result.append(
            {
                "month": row["month"],
                "income": income,
                "expenses": expenses,
                "net": round(income - expenses, 2),
            }
        )
    return result
