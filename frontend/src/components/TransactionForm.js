import React, { useState, useContext, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { TransactionContext } from './TransactionContext';
import { ThemeContext } from './ThemeContext';

const TransactionForm = () => {
  const { addTransaction } = useContext(TransactionContext);
  const { theme } = useContext(ThemeContext);

  // Get transaction data from navigation
  const location = useLocation();
  const prefillData = useMemo(() => location.state || null, [location.state]);

  const [type, setType] = useState('expense');
  const [expenseName, setExpenseName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const [date, setDate] = useState('');
  const [comment, setComment] = useState('');

  useEffect(() => {
    if (prefillData) {
      setType(prefillData.type || 'expense');
      setExpenseName(prefillData.name || '');
      setAmount(prefillData.amount || '');
      setCategory(prefillData.category || '');
      setCustomCategory(prefillData.customCategory || '');
      setDate(prefillData.date || '');
      setComment(prefillData.comment || '');
    }
  }, [prefillData]);

  const handleSubmit = (e) => {
    e.preventDefault();

    const finalCategory = category === 'Other' ? customCategory : category;

    const txn = {
      type,
      name: type === 'expense' ? expenseName : null,
      amount:
        type === 'expense'
          ? -Math.abs(parseFloat(amount))
          : Math.abs(parseFloat(amount)),
      category: finalCategory,
      date,
      comment,
    };

    addTransaction(txn);
  };

  return (
    <>
      <div className="d-flex justify-content-center mb-3">
        <div className="btn-group">
          <button
            type="button"
            className={`btn ${type === 'income' ? 'btn-success' : 'btn-outline-success'}`}
            onClick={() => setType('income')}
          >
            Income
          </button>
          <button
            type="button"
            className={`btn ${type === 'expense' ? 'btn-danger' : 'btn-outline-danger'}`}
            onClick={() => setType('expense')}
          >
            Expense
          </button>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="card p-4 shadow-sm transaction-card"
        style={{
          backgroundColor: theme === 'dark' ? '#212529ff' : '#e9ecef',
          color: theme === 'dark' ? '#fff' : 'rgba(0, 0, 0, 1)',
        }}
      >
        {type === 'expense' && (
          <div className="mb-3">
            <label className="form-label">Expense Name</label>
            <input
              type="text"
              className="form-control"
              value={expenseName}
              onChange={(e) => setExpenseName(e.target.value)}
              required
            />
          </div>
        )}

        <div className="mb-3">
          <label className="form-label">Amount</label>
          <input
            type="number"
            className="form-control"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Category</label>
          <select
            className="form-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
          >
            <option value="">Select Category</option>
            {type === 'expense' ? (
              <>
                <option value="Food">Food</option>
                <option value="Transport">Transport</option>
                <option value="Shopping">Shopping</option>
                <option value="Health">Health</option>
              </>
            ) : (
              <>
                <option value="Salary">Salary</option>
                <option value="Freelance">Freelance</option>
                <option value="Investment">Investment</option>
              </>
            )}
            <option value="Other">Other</option>
          </select>
        </div>

        {category === 'Other' && (
          <div className="mb-3">
            <label className="form-label">Custom Category</label>
            <input
              type="text"
              className="form-control"
              placeholder="Enter custom category"
              value={customCategory}
              onChange={(e) => setCustomCategory(e.target.value)}
              required
            />
          </div>
        )}

        <div className="mb-3">
          <label className="form-label">Date</label>
          <input
            type="date"
            className="form-control"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Comment (optional)</label>
          <textarea
            className="form-control"
            rows="2"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          ></textarea>
        </div>

        <button
          type="submit"
          className={`btn ${type === 'income' ? 'btn-success' : 'btn-danger'} w-100`}
        >
          Add {type === 'income' ? 'Income' : 'Expense'}
        </button>
      </form>
    </>
  );
};

export default TransactionForm;

