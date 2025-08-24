import React, { useContext, useState } from 'react';
import { TransactionContext } from './TransactionContext';
import { ThemeContext } from './ThemeContext';
import { Pencil, Trash2 } from 'lucide-react';

const TransactionList = () => {
  const { transactions, deleteTransaction, editTransaction } = useContext(TransactionContext);
  const { theme } = useContext(ThemeContext);
  const [typeFilter, setTypeFilter] = useState("all");

  const filteredTransactions =
    typeFilter === "all" ? transactions : transactions.filter((t) => t.type === typeFilter);

  const groupedByDate = filteredTransactions.reduce((acc, txn) => {
    const date = txn.date;
    if (!acc[date]) acc[date] = [];
    acc[date].push(txn);
    return acc;
  }, {});

  const sortedDates = Object.keys(groupedByDate).sort((a, b) => new Date(b) - new Date(a));

  const styles = {
    card: {
      backgroundColor: theme === "dark" ? "#1e1e2f" : "#ffffff",
      color: theme === "dark" ? "#f1f1f1" : "#212529",
      border: "1px solid",
      borderColor: theme === "dark" ? "#444" : "#ddd",
      borderRadius: "12px",
      padding: "1rem",
      transition: "0.3s",
      boxShadow: theme === "dark" ? "0 2px 10px rgba(255,255,255,0.05)" : "0 2px 6px rgba(0,0,0,0.08)",
    },
    income: {
      borderLeft: "6px solid #28a745",
      backgroundColor: theme === "dark" ? "#203520" : "#e6f4ea",
    },
    expense: {
      borderLeft: "6px solid #dc3545",
      backgroundColor: theme === "dark" ? "#3a1c1c" : "#fcebea",
    },
    heading: {
      color: theme === "dark" ? "#ffffff" : "#2c3e50",
    },
    badge: {
      fontSize: "0.85rem",
      fontWeight: "600",
      borderRadius: "20px",
      padding: "0.4rem 0.9rem",
      color: "white",
    },
    category: {
      color: theme === "dark" ? "#bbbbbb" : "#666666",
      fontSize: "0.85rem",
    },
    dateBadge: {
      backgroundColor: theme === "dark" ? "#5c5c6c" : "#6c757d",
      color: "#fff",
      padding: "0.4rem 1rem",
      borderRadius: "12px",
    },
  };

  return (
    <div className="container my-5" style={{ maxWidth: '100%', overflowX: 'hidden' }}>
      <h2 className="text-center mb-4" style={styles.heading}>Transaction History</h2>

      <div className="text-center mb-4">
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="form-select w-auto mx-auto"
        >
          <option value="all">All</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
      </div>

      {sortedDates.map((date) => (
        <div key={date} className="mb-4">
          <h5 className="mb-3">
            <span style={styles.dateBadge}>{date}</span>
          </h5>

          <div className="d-flex flex-column gap-3">
            {groupedByDate[date].map((txn, idx) => (
              <div
                key={`${date}-${idx}`}
                className="d-flex justify-content-between align-items-center flex-wrap"
                style={{
                  ...styles.card,
                  ...(txn.type === "income" ? styles.income : styles.expense),
                }}
              >
                <div>
                  <div className="fw-semibold" style={{ fontSize: "1.1rem" }}>{txn.description}</div>
                  <div style={styles.category}>{txn.category}</div>
                </div>

                <div className="d-flex align-items-center gap-2 mt-2 mt-md-0">
                  <span
                    className={`badge ${txn.type === "income" ? "bg-success" : "bg-danger"}`}
                    style={styles.badge}
                  >
                    ₹{txn.amount}
                  </span>

                  <button
                    className="btn btn-sm btn-outline-secondary d-flex align-items-center"
                    onClick={() => editTransaction(txn)}
                  >
                    <Pencil size={16} className="me-1" />
                    Edit
                  </button>

                  <button
                    className="btn btn-sm btn-outline-danger d-flex align-items-center"
                    onClick={() => deleteTransaction(idx)}
                  >
                    <Trash2 size={16} className="me-1" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default TransactionList;
