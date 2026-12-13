import { useCallback, useEffect, useState } from "react";
import {
  createTransaction,
  deleteTransaction,
  fetchMonthlySummary,
  fetchSummary,
  fetchTransactions,
  updateTransaction,
} from "./api";
import MonthlySummary from "./components/MonthlySummary";
import TransactionForm, { CATEGORIES } from "./components/TransactionForm";
import TransactionTable, { formatCurrency } from "./components/TransactionTable";
import "./App.css";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard" },
  { id: "transactions", label: "Transactions" },
  { id: "monthly", label: "Monthly Summary" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [summary, setSummary] = useState({
    total_income: 0,
    total_expenses: 0,
    balance: 0,
  });
  const [transactions, setTransactions] = useState([]);
  const [monthlySummary, setMonthlySummary] = useState([]);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("all");

  const [editingTransaction, setEditingTransaction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setError("");
    try {
      const [summaryData, txData, monthlyData] = await Promise.all([
        fetchSummary(),
        fetchTransactions({
          search,
          category: categoryFilter,
          type: typeFilter,
        }),
        fetchMonthlySummary(),
      ]);
      setSummary(summaryData);
      setTransactions(txData);
      setMonthlySummary(monthlyData);
    } catch (err) {
      setError(err.message || "Failed to load data from server.");
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, typeFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleSaveTransaction(payload) {
    setSubmitting(true);
    setError("");
    try {
      if (editingTransaction) {
        await updateTransaction(editingTransaction.id, payload);
        setEditingTransaction(null);
      } else {
        await createTransaction(payload);
      }
      await loadData();
      return true;
    } catch (err) {
      setError(err.message || "Failed to save transaction.");
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteTransaction(id) {
    setError("");
    try {
      await deleteTransaction(id);
      if (editingTransaction && editingTransaction.id === id) {
        setEditingTransaction(null);
      }
      await loadData();
    } catch (err) {
      setError(err.message || "Failed to delete transaction.");
    }
  }

  function handleEditClick(transaction) {
    setEditingTransaction(transaction);
    if (activeTab === "monthly") {
      setActiveTab("transactions");
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function handleResetFilters() {
    setSearch("");
    setCategoryFilter("All");
    setTypeFilter("all");
  }

  const recentTransactions = transactions.slice(0, 5);

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-title">Finance Manager</span>
          <span className="brand-subtitle">Personal Ledger</span>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${activeTab === item.id ? "active" : ""}`}
              onClick={() => setActiveTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      <main className="main-content">
        <header className="page-header">
          <h1>
            {activeTab === "dashboard" && "Dashboard"}
            {activeTab === "transactions" && "Transactions"}
            {activeTab === "monthly" && "Monthly Summary"}
          </h1>
        </header>

        {error && (
          <div className="alert-error" role="alert">
            {error}
          </div>
        )}

        <section className="summary-grid" aria-label="Financial summary">
          <div className="summary-card">
            <span className="summary-label">Current Balance</span>
            <strong
              className={`summary-value ${
                summary.balance >= 0 ? "text-income" : "text-expense"
              }`}
            >
              {formatCurrency(summary.balance)}
            </strong>
          </div>

          <div className="summary-card">
            <span className="summary-label">Total Income</span>
            <strong className="summary-value text-income">
              {formatCurrency(summary.total_income)}
            </strong>
          </div>

          <div className="summary-card">
            <span className="summary-label">Total Expenses</span>
            <strong className="summary-value text-expense">
              {formatCurrency(summary.total_expenses)}
            </strong>
          </div>
        </section>

        {(activeTab === "dashboard" || activeTab === "transactions") && (
          <TransactionForm
            editingTransaction={editingTransaction}
            onSubmit={handleSaveTransaction}
            onCancelEdit={() => setEditingTransaction(null)}
            submitting={submitting}
          />
        )}

        {activeTab === "dashboard" && (
          <>
            <section className="card">
              <div className="card-header">
                <h2>Recent Transactions</h2>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setActiveTab("transactions")}
                >
                  View All
                </button>
              </div>
              <TransactionTable
                transactions={recentTransactions}
                onEdit={handleEditClick}
                onDelete={handleDeleteTransaction}
                loading={loading}
              />
            </section>

            <MonthlySummary months={monthlySummary.slice(0, 6)} loading={loading} />
          </>
        )}

        {activeTab === "transactions" && (
          <section className="card">
            <div className="card-header">
              <h2>Transaction History</h2>
              {(search || categoryFilter !== "All" || typeFilter !== "all") && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleResetFilters}
                >
                  Clear Filters
                </button>
              )}
            </div>

            <div className="filters-bar">
              <input
                type="search"
                aria-label="Search transactions"
                placeholder="Search by title or notes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <select
                aria-label="Filter by category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by type"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <option value="all">All Types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>

            <TransactionTable
              transactions={transactions}
              onEdit={handleEditClick}
              onDelete={handleDeleteTransaction}
              loading={loading}
            />
          </section>
        )}

        {activeTab === "monthly" && (
          <MonthlySummary months={monthlySummary} loading={loading} />
        )}
      </main>
    </div>
  );
}
