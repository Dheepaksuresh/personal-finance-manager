export function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

export default function TransactionTable({
  transactions,
  onEdit,
  onDelete,
  loading,
}) {
  if (loading) {
    return <p className="empty-state">Loading transactions...</p>;
  }

  if (transactions.length === 0) {
    return (
      <p className="empty-state">
        No transactions found. Add one using the form or adjust your filters.
      </p>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Title</th>
            <th>Category</th>
            <th>Type</th>
            <th className="align-right">Amount</th>
            <th className="align-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => (
            <tr key={tx.id}>
              <td className="mono">{tx.date}</td>
              <td>
                <div className="tx-title">{tx.title}</div>
                {tx.notes && <div className="tx-notes">{tx.notes}</div>}
              </td>
              <td>
                <span className="badge badge-neutral">{tx.category}</span>
              </td>
              <td>
                <span
                  className={`badge ${
                    tx.type === "income" ? "badge-income" : "badge-expense"
                  }`}
                >
                  {tx.type}
                </span>
              </td>
              <td
                className={`align-right mono ${
                  tx.type === "income" ? "text-income" : "text-expense"
                }`}
              >
                {tx.type === "income" ? "+" : "-"}
                {formatCurrency(tx.amount)}
              </td>
              <td className="align-right">
                <div className="row-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onEdit(tx)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => onDelete(tx.id)}
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
