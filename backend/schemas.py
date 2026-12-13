from datetime import date
from typing import Literal
from pydantic import BaseModel, Field, field_validator

ALLOWED_CATEGORIES = ("Food", "Travel", "Shopping", "Education", "Salary", "Other")
TransactionType = Literal["income", "expense"]
CategoryType = Literal["Food", "Travel", "Shopping", "Education", "Salary", "Other"]


class TransactionBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=120)
    amount: float = Field(..., gt=0)
    type: TransactionType
    category: CategoryType
    date: date
    notes: str = Field(default="", max_length=300)

    @field_validator("title")
    @classmethod
    def title_must_not_be_blank(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Title cannot be empty.")
        return cleaned

    @field_validator("notes")
    @classmethod
    def clean_notes(cls, value: str) -> str:
        return value.strip()


class TransactionCreate(TransactionBase):
    pass


class TransactionUpdate(TransactionBase):
    pass


class TransactionOut(BaseModel):
    id: int
    title: str
    amount: float
    type: TransactionType
    category: CategoryType
    date: str
    notes: str
    created_at: str


class SummaryOut(BaseModel):
    total_income: float
    total_expenses: float
    balance: float


class MonthlySummaryItem(BaseModel):
    month: str
    income: float
    expenses: float
    net: float
