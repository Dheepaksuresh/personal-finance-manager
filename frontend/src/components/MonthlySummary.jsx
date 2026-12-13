import { formatCurrency } from "./TransactionTable";

function formatMonthLabel(monthStr) {
  const [year, month] = monthStr.split("-");
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

export default function MonthlySummary({ months, loading }) {
  if (loading) {
    return (
      <section className="card">
        <h2>Monthly Summary</h2>
        <p className="empty-state">Loading monthly summary...</p>
      </section>
    );
  }

  const maxAmount = months.reduce(
    (max, item) => Math.max(max, item.income, item.expenses),
    0
  );

  return (
    <section className="card">
      <div className="card-header">
        <h2>Monthly Income &amp; Expense Summary</h2>
      </div>

      {months.length === 0 ? (
        <p className="empty-state">
          No monthly data yet. Add income or expense transactions to see your
          monthly breakdown.
        </p>
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Month</th>
                <th className="align-right">Income</th>
                <th className="align-right">Expenses</th>
                <th className="align-right">Net Balance</th>
                <th>Comparison</th>
              </tr>
            </thead>
            <tbody>
              {months.map((item) => {
                const incomePct =
                  maxAmount > 0 ? Math.round((item.income / maxAmount) * 100) : 0;
                const expensePct =
                  maxAmount > 0
                    ? Math.round((item.expenses / maxAmount) * 100)
                    : 0;

                return (
                  <tr key={item.month}>
                    <td>{formatMonthLabel(item.month)}</td>
                    <td className="align-right mono text-income">
                      {formatCurrency(item.income)}
                    </td>
                    <td className="align-right mono text-expense">
                      {formatCurrency(item.expenses)}
                    </td>
                    <td
                      className={`align-right mono ${
                        item.net >= 0 ? "text-income" : "text-expense"
                      }`}
                    >
                      {item.net >= 0 ? "+" : ""}
                      {formatCurrency(item.net)}
                    </td>
                    <td className="bar-cell">
                      <div className="bar-group">
                        <div className="bar-track">
                          <div
                            className="bar-fill bar-income"
                            style={{ width: `${incomePct}%` }}
                          />
                        </div>
                        <div className="bar-track">
                          <div
                            className="bar-fill bar-expense"
                            style={{ width: `${expensePct}%` }}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
