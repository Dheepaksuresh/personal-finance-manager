import { useEffect, useState } from "react";

export const CATEGORIES = [
  "Food",
  "Travel",
  "Shopping",
  "Education",
  "Salary",
  "Other",
];

function getTodayDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const EMPTY_FORM = {
  title: "",
  amount: "",
  type: "expense",
  category: "Food",
  date: getTodayDate(),
  notes: "",
};

export default function TransactionForm({
  editingTransaction,
  onSubmit,
  onCancelEdit,
  submitting,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (editingTransaction) {
      setForm({
        title: editingTransaction.title,
        amount: String(editingTransaction.amount),
        type: editingTransaction.type,
        category: editingTransaction.category,
        date: editingTransaction.date,
        notes: editingTransaction.notes || "",
      });
      setFormError("");
    } else {
      setForm({ ...EMPTY_FORM, date: getTodayDate() });
      setFormError("");
    }
  }, [editingTransaction]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");

    const trimmedTitle = form.title.trim();
    const numericAmount = Number(form.amount);

    if (!trimmedTitle) {
      setFormError("Please enter a transaction title.");
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setFormError("Amount must be greater than 0.");
      return;
    }
    if (!form.date) {
      setFormError("Please select a date.");
      return;
    }

    const ok = await onSubmit({
      title: trimmedTitle,
      amount: numericAmount,
      type: form.type,
      category: form.category,
      date: form.date,
      notes: form.notes.trim(),
    });

    if (ok && !editingTransaction) {
      setForm({ ...EMPTY_FORM, date: getTodayDate() });
    }
  }

  return (
    <section className="card">
      <div className="card-header">
        <h2>{editingTransaction ? "Edit Transaction" : "Add Transaction"}</h2>
        {editingTransaction && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onCancelEdit}
            disabled={submitting}
          >
            Cancel
          </button>
        )}
      </div>

      {formError && <p className="alert-error">{formError}</p>}

      <form className="transaction-form" onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="tx-title">Title</label>
            <input
              id="tx-title"
              name="title"
              type="text"
              placeholder="e.g. Grocery store, Monthly salary"
              value={form.title}
              onChange={handleChange}
              maxLength={120}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="tx-amount">Amount</label>
            <input
              id="tx-amount"
              name="amount"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              value={form.amount}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="tx-type">Type</label>
            <select
              id="tx-type"
              name="type"
              value={form.type}
              onChange={handleChange}
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="tx-category">Category</label>
            <select
              id="tx-category"
              name="category"
              value={form.category}
              onChange={handleChange}
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="tx-date">Date</label>
            <input
              id="tx-date"
              name="date"
              type="date"
              value={form.date}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="tx-notes">Notes (optional)</label>
            <input
              id="tx-notes"
              name="notes"
              type="text"
              placeholder="Short description"
              value={form.notes}
              onChange={handleChange}
              maxLength={300}
            />
          </div>
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting
              ? "Saving..."
              : editingTransaction
              ? "Update Transaction"
              : "Add Transaction"}
          </button>
        </div>
      </form>
    </section>
  );
}
