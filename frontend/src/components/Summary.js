// Summary.js
import React, { useContext } from 'react';
import { TransactionContext } from './TransactionContext';
import { ThemeContext } from './ThemeContext';

const Summary = () => {
  const { transactions } = useContext(TransactionContext);
  const {theme} = useContext(ThemeContext);
  const income = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const expense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + Math.abs(t.amount), 0);

   return (

    <div className="row my-4">
      {/* Summary Cards */}
      <div className="col-md-4">
        <div className="card border-success mb-3">
          <div className="card-body"style={{backgroundColor: theme==='dark'?'#212529ff':'#ffffffff',color: theme === 'dark' ? '#fff' : '#000',}}>
            <h5 className="card-title">Total Income</h5>
            <p className="card-text text-success fw-bold">₹{income}</p>
          </div>
        </div>
      </div>
      <div className="col-md-4">
        <div className="card border-danger mb-3">
          <div className="card-body"style={{backgroundColor: theme === 'dark' ? '#212529ff' : '#e9ecef',color: theme === 'dark' ? '#fff' : '#000',}}>
            <h5 className="card-title">Total Expense</h5>
            <p className="card-text text-danger fw-bold">₹{Math.abs(expense)}</p>
          </div>
        </div>
      </div>
      <div className="col-md-4">
        <div className="card border-primary mb-3">
          <div className="card-body" style={{backgroundColor: theme === 'dark' ? '#212529ff' : '#e9ecef',color: theme === 'dark' ? '#fff' : 'rgba(0, 0, 0, 1)',}}>
            <h5 className="card-title">Balance</h5>
            <p className="card-text text-primary fw-bold">₹{income-expense}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Summary;

