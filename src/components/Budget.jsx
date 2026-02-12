import { useState } from 'react';

const CATEGORIES = ['Food', 'Transport', 'Accommodation', 'Activities', 'Shopping', 'Other'];

export default function Budget({ trip, onUpdate }) {
  const [form, setForm] = useState({ description: '', amount: '', category: 'Food' });

  const expenses = trip.expenses || [];
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const budgetGoal = trip.budgetGoal || 0;
  const remaining = budgetGoal - total;

  function handleAdd(e) {
    e.preventDefault();
    if (!form.description.trim() || !form.amount) return;

    const newExpenses = [
      ...expenses,
      {
        id: crypto.randomUUID(),
        description: form.description.trim(),
        amount: Number(form.amount),
        category: form.category,
      },
    ];
    onUpdate({ expenses: newExpenses });
    setForm({ description: '', amount: '', category: 'Food' });
  }

  function handleRemove(id) {
    onUpdate({ expenses: expenses.filter((e) => e.id !== id) });
  }

  const byCategory = expenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {});

  return (
    <div className="budget">
      <h2>Budget</h2>

      <div className="budget-summary">
        <div className="budget-stat">
          <span className="budget-label">Spent</span>
          <span className="budget-value">${total.toFixed(2)}</span>
        </div>
        {budgetGoal > 0 && (
          <>
            <div className="budget-stat">
              <span className="budget-label">Goal</span>
              <span className="budget-value">${budgetGoal.toFixed(2)}</span>
            </div>
            <div className="budget-stat">
              <span className="budget-label">Remaining</span>
              <span className={`budget-value ${remaining < 0 ? 'over-budget' : ''}`}>
                ${remaining.toFixed(2)}
              </span>
            </div>
          </>
        )}
      </div>

      {budgetGoal > 0 && (
        <div className="budget-bar">
          <div
            className={`budget-bar-fill ${total > budgetGoal ? 'over' : ''}`}
            style={{ width: `${Math.min((total / budgetGoal) * 100, 100)}%` }}
          />
        </div>
      )}

      {Object.keys(byCategory).length > 0 && (
        <div className="category-breakdown">
          <h3>By Category</h3>
          {Object.entries(byCategory).map(([cat, amt]) => (
            <div key={cat} className="category-row">
              <span>{cat}</span>
              <span>${amt.toFixed(2)}</span>
            </div>
          ))}
        </div>
      )}

      <form className="expense-form" onSubmit={handleAdd}>
        <input
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
        <input
          type="number"
          placeholder="Amount"
          value={form.amount}
          onChange={(e) => setForm({ ...form, amount: e.target.value })}
          min="0"
          step="0.01"
        />
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <button type="submit" className="btn btn-sm btn-primary">Add</button>
      </form>

      {expenses.length > 0 && (
        <table className="expense-table">
          <thead>
            <tr>
              <th>Description</th>
              <th>Category</th>
              <th>Amount</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((e) => (
              <tr key={e.id}>
                <td>{e.description}</td>
                <td>{e.category}</td>
                <td>${e.amount.toFixed(2)}</td>
                <td>
                  <button className="btn btn-sm btn-danger" onClick={() => handleRemove(e.id)}>x</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
