import React, { useState, useMemo, useEffect } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { motion } from "framer-motion";
import "./App.css";

const COLORS = ["#22c55e", "#ef4444", "#3b82f6", "#f59e0b"];

export default function App() {
  const [transactions, setTransactions] = useState([]);
  const [role, setRole] = useState("viewer");
  const [search, setSearch] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const [filterType, setFilterType] = useState("all");

  const [isAdding, setIsAdding] = useState(false);
  const [newTx, setNewTx] = useState({
    date: "",
    category: "",
    amount: "",
    type: "expense",
  });

  const [editingId, setEditingId] = useState(null);
  const [editTx, setEditTx] = useState({
    date: "",
    category: "",
    amount: "",
    type: "expense",
  });

  // Load
  useEffect(() => {
    const data = localStorage.getItem("transactions");
    if (data) setTransactions(JSON.parse(data));
  }, []);

  // Save
  useEffect(() => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }, [transactions]);

  // Calculations
  const income = useMemo(
    () =>
      transactions
        .filter(t => t.type?.toLowerCase().trim() === "income")
        .reduce((a, b) => a + Number(b.amount), 0),
    [transactions]
  );

  const expense = useMemo(
    () =>
      transactions
        .filter(t => t.type?.toLowerCase().trim() === "expense")
        .reduce((a, b) => a + Number(b.amount), 0),
    [transactions]
  );

  const balance = income - expense;

  // Filter
  const filtered = transactions.filter(
    t =>
      t.category.toLowerCase().includes(search.toLowerCase()) &&
      (filterType === "all" || t.type === filterType)
  );

  // Add
  const handleAddClick = () => {
    setIsAdding(true);
    setNewTx({ date: "", category: "", amount: "", type: "expense" });
  };

  const handleSaveNew = () => {
    if (!newTx.date || !newTx.category || !newTx.amount) {
      alert("Fill all fields");
      return;
    }

    setTransactions([
      ...transactions,
      {
        ...newTx,
        id: Date.now(),
        amount: Number(newTx.amount),
        type: newTx.type.toLowerCase().trim(),
      },
    ]);

    setIsAdding(false);
  };

  // Edit
  const startEdit = (t) => {
    setEditingId(t.id);
    setEditTx({ ...t });
  };

  const handleSaveEdit = () => {
    setTransactions(
      transactions.map(t =>
        t.id === editingId
          ? {
              ...editTx,
              amount: Number(editTx.amount),
              type: editTx.type.toLowerCase().trim(),
            }
          : t
      )
    );
    setEditingId(null);
  };

  const handleDelete = (id) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  // Export JSON
  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(transactions, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "transactions.json";
    a.click();
  };

  // Export CSV
  const exportCSV = () => {
    const header = "Date,Category,Amount,Type\n";
    const rows = transactions
      .map(t => `${t.date},${t.category},${t.amount},${t.type}`)
      .join("\n");

    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "transactions.csv";
    a.click();
  };

  // Chart
  const categoryData = Object.values(
    transactions.reduce((acc, t) => {
      if (t.type?.toLowerCase() === "expense") {
        acc[t.category] = acc[t.category] || { name: t.category, value: 0 };
        acc[t.category].value += Number(t.amount);
      }
      return acc;
    }, {})
  );

  return (
    <motion.div
      className={darkMode ? "app dark" : "app"}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <h1>💰 Finance Dashboard</h1>

      <div className="controls">
        <select onChange={(e) => setRole(e.target.value)}>
          <option value="viewer">Viewer</option>
          <option value="admin">Admin</option>
        </select>

        <select onChange={(e) => setFilterType(e.target.value)}>
          <option value="all">All</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>

        <button onClick={() => setDarkMode(!darkMode)}>🌙</button>
        <button onClick={exportJSON}>Export JSON</button>
        <button onClick={exportCSV}>Export CSV</button>
      </div>

      <div className="cards">
        {[{ label: "Balance", value: balance }, { label: "Income", value: income }, { label: "Expense", value: expense }].map((item, i) => (
          <motion.div key={i} className="card" whileHover={{ scale: 1.05 }}>
            {item.label}: ₹{item.value}
          </motion.div>
        ))}
      </div>

      <motion.div className="chart">
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie data={categoryData} dataKey="value">
              {categoryData.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </motion.div>

      <input placeholder="Search..." onChange={(e) => setSearch(e.target.value)} />

      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Category</th>
            <th>Amount</th>
            <th>Type</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {filtered.map((t) => (
  editingId === t.id ? (
    <tr key={t.id}>
      <td>
        <input
          type="date"
          value={editTx.date}
          onChange={(e) =>
            setEditTx({ ...editTx, date: e.target.value })
          }
        />
      </td>
      <td>
        <input
          value={editTx.category}
          onChange={(e) =>
            setEditTx({ ...editTx, category: e.target.value })
          }
        />
      </td>
      <td>
        <input
          type="number"
          value={editTx.amount}
          onChange={(e) =>
            setEditTx({ ...editTx, amount: e.target.value })
          }
        />
      </td>
      <td>
        <select
          value={editTx.type}
          onChange={(e) =>
            setEditTx({
              ...editTx,
              type: e.target.value.toLowerCase().trim(),
            })
          }
        >
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
      </td>
      <td>
        <button onClick={handleSaveEdit}>Save</button>
      </td>
    </tr>
  ) : (
    <motion.tr key={t.id} whileHover={{ scale: 1.01 }}>
      <td>{t.date}</td>
      <td>{t.category}</td>
      <td className={t.type === "income" ? "green" : "red"}>
        ₹{t.amount}
      </td>
      <td>{t.type}</td>
      <td>
        {role === "admin" && (
          <>
            <button onClick={() => startEdit(t)}>Edit</button>
            <button onClick={() => handleDelete(t.id)}>Delete</button>
          </>
        )}
      </td>
    </motion.tr>
  )
))}

          {isAdding && (
            <tr>
              <td>
                <input type="date" onChange={(e) => setNewTx({ ...newTx, date: e.target.value })} />
              </td>
              <td>
                <input onChange={(e) => setNewTx({ ...newTx, category: e.target.value })} />
              </td>
              <td>
                <input type="number" onChange={(e) => setNewTx({ ...newTx, amount: e.target.value })} />
              </td>
              <td>
                <select
                  value={newTx.type}
                  onChange={(e) =>
                    setNewTx({ ...newTx, type: e.target.value.toLowerCase().trim() })
                  }
                >
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
              </td>
              <td>
                <button onClick={handleSaveNew}>Save</button>
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {role === "admin" && (
        <motion.button whileHover={{ scale: 1.1 }} className="add-btn" onClick={handleAddClick}>
          Add Transaction
        </motion.button>
      )}
    </motion.div>
  );
}