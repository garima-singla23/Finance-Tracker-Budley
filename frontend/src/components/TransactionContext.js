// TransactionContext.js
import React, { createContext, useEffect, useState } from 'react';

export const TransactionContext = createContext();

export const TransactionProvider = ({ children }) => {
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    fetch('http://localhost:8000/transactions')
      .then(res => res.json())
      .then(data => setTransactions(data));
  }, []);

  const addTransaction = async (txn) => {
    const endpoint = txn.type === 'expense' ? '/expense' : '/income';
    const { type, ...payload } = txn;

    const res = await fetch(`http://localhost:8000${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const newTxn = await res.json();
    setTransactions((prev) => [...prev, { ...newTxn, type }]);
  };

  return (
    <TransactionContext.Provider value={{ transactions, addTransaction }}>
      {children}
    </TransactionContext.Provider>
  );
};