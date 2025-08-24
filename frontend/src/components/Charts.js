import React, { useContext } from 'react';
import { TransactionContext } from './TransactionContext';
import { Pie, Bar, Line } from 'react-chartjs-2';
import { ThemeContext } from './ThemeContext';
import {
  Chart,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';

Chart.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Tooltip, Legend);

const Charts = () => {
  const { transactions } = useContext(TransactionContext);
  const { theme } = useContext(ThemeContext);

  const textColor = theme === 'dark' ? '#ffffff' : '#000000';

  const expenseData = transactions.filter(t => t.type === 'expense');
  const incomeData = transactions.filter(t => t.type === 'income');

  // ✅ Group expense amounts by category for pie chart
  const categoryMap = {};
  expenseData.forEach(txn => {
    const category = txn.category;
    if (!categoryMap[category]) {
      categoryMap[category] = 0;
    }
    categoryMap[category] += Math.abs(txn.amount);
  });

  const pieLabels = Object.keys(categoryMap);
  const pieValues = Object.values(categoryMap);
  const pieColors = pieLabels.map((_, idx) =>
    ['#ff6384', '#36a2eb', '#ffcd56', '#8bc34a', '#ff9800', '#ab47bc'][idx % 6]
  );

  const pieData = {
    labels: pieLabels,
    datasets: [{
      label: 'Expenses by Category',
      data: pieValues,
      backgroundColor: pieColors,
    }],
  };

  const barData = {
    labels: transactions.map(t => t.date),
    datasets: [{
      label: 'Amount',
      data: transactions.map(t => Math.abs(t.amount)),
      backgroundColor: transactions.map(t =>
        t.type === 'income' ? '#4caf50' : '#f44336'
      ),
    }],
  };

  const lineData = {
    labels: transactions.map(t => t.date),
    datasets: [{
      label: 'Transaction Flow',
      data: transactions.map(t => t.amount),
      fill: false,
      borderColor: '#42a5f5',
    }],
  };

  return (
    <div>
      <h2 className="text-center my-3">Visual Insights</h2>

      <div className="d-flex flex-column align-items-center gap-4">
        {/* Pie Chart */}
        <div style={{ width: '300px', height: '300px' }}>
          <Pie
            data={pieData}
            options={{
              responsive: false,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  position: 'bottom',
                  labels: {
                    color: textColor,
                  },
                },
              },
            }}
            width={250}
            height={250}
          />
        </div>

        {/* Bar Chart */}
        <div className="w-100">
          <Bar
            data={barData}
            options={{
              responsive: true,
              plugins: {
                legend: {
                  display: false,
                },
              },
              scales: {
                x: {
                  ticks: {
                    color: textColor,
                  },
                },
                y: {
                  ticks: {
                    color: textColor,
                  },
                },
              },
            }}
          />
        </div>

        {/* Line Chart */}
        <div className="w-100">
          <Line
            data={lineData}
            options={{
              responsive: true,
              plugins: {
                legend: {
                  position: 'top',
                  labels: {
                    color: textColor,
                  },
                },
              },
              scales: {
                x: {
                  ticks: {
                    color: textColor,
                  },
                },
                y: {
                  ticks: {
                    color: textColor,
                  },
                },
              },
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default Charts;
