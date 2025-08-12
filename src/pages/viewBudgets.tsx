/*import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import styles from '@/styles/Budget.module.css';

interface TopSpendingItem {
  category: {
    id: number;
    name: string;
  };
  totalSpend: number;
}

const ViewBudgets = () => {
  const [budgetsData, setBudgetsData] = useState<{ [key: string]: { 
    actualSpend: number; 
    budgetAmount: number;
    overspent: boolean 
  } }>({});
  const [topSpending, setTopSpending] = useState<TopSpendingItem[]>([]);
  const [monthlySpending, setMonthlySpending] = useState<{ [key: string]: number }>({});
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const { sessionToken } = useAuth();

  useEffect(() => {
    const today = new Date();
    const end = today.toISOString().split("T")[0];
    const start = new Date(today);
    start.setMonth(today.getMonth() - 3);
    const startStr = start.toISOString().split("T")[0];
    const endStr = end;
    setStartDate(startStr);
    setEndDate(endStr);
  
    // Only fetch if user is logged in
    if (sessionToken) {
      fetchBudgetsVsActualSpend(startStr, endStr);
      fetchTopSpendingCategories();
      fetchMonthlySpending();
    }
  }, [sessionToken,]);
  
  

  const fetchBudgetsVsActualSpend = async (start?: string, end?: string) => {
    const token = localStorage.getItem('sessionToken');
    const response = await fetch(`http://localhost:8080/api/budgets/spend?startDate=${start || startDate}&endDate=${end || endDate}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (response.ok) {
      const data = await response.json();
      setBudgetsData(data);
    } else {
      console.error('Failed to fetch budgets vs actual spend', response.status);
    }
  };

const fetchTopSpendingCategories = async () => {
  const token = localStorage.getItem('sessionToken');
  const response = await fetch(`http://localhost:8080/api/budgets/top-spending`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (response.ok) {
    const data = await response.json();
    setTopSpending(data);
  } else {
    console.error('Failed to fetch top spending categories', response.status);
  }
};

const fetchMonthlySpending = async () => {
  const token = localStorage.getItem('sessionToken');
  const response = await fetch(`http://localhost:8080/api/budgets/monthly-spending`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (response.ok) {
    const data = await response.json();
    setMonthlySpending(data);
  } else {
    console.error('Failed to fetch monthly spending', response.status);
  }
};

const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault();
  fetchBudgetsVsActualSpend();
  fetchTopSpendingCategories();
  fetchMonthlySpending();
}; */


import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import styles from '@/styles/Budget.module.css';

interface TopSpendingItem {
  category: {
    id: number;
    name: string;
  };
  totalSpend: number;
}

const ViewBudgets = () => {
  const [budgetsData, setBudgetsData] = useState<{
    [key: string]: { actualSpend: number; budgetAmount: number; overspent: boolean }
  }>({});
  const [topSpending, setTopSpending] = useState<TopSpendingItem[]>([]);
  const [monthlySpending, setMonthlySpending] = useState<{ [key: string]: number }>({});
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const { sessionToken } = useAuth();

  useEffect(() => {
    if (!sessionToken) return;

    const today = new Date();
    const end = today.toISOString().split("T")[0];
    const start = new Date(today);
    start.setMonth(today.getMonth() - 3);
    const startStr = start.toISOString().split("T")[0];
    const endStr = end;

    setStartDate(startStr);
    setEndDate(endStr);

    const token = localStorage.getItem('sessionToken');

    const fetchBudgetsVsActualSpend = async () => {
      const response = await fetch(
        `http://localhost:8080/api/budgets/spend?startDate=${startStr}&endDate=${endStr}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.ok) {
        const data = await response.json();
        setBudgetsData(data);
      } else {
        console.error('Failed to fetch budgets vs actual spend', response.status);
      }
    };

    const fetchTopSpendingCategories = async () => {
      const response = await fetch(`http://localhost:8080/api/budgets/top-spending?startDate=${startStr}&endDate=${endStr}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setTopSpending(data);
      } else {
        console.error('Failed to fetch top spending categories', response.status);
      }
    };

    const fetchMonthlySpending = async () => {
      const response = await fetch(`http://localhost:8080/api/budgets/monthly-spending?startDate=${startStr}&endDate=${endStr}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setMonthlySpending(data);
      } else {
        console.error('Failed to fetch monthly spending', response.status);
      }
    };

    fetchBudgetsVsActualSpend();
    fetchTopSpendingCategories();
    fetchMonthlySpending();
  }, [sessionToken]);

  // To resolve eslint warning, needed fetch functions above for initial render w/default calendar dates
  // and again below for when user submits specific dates.
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // On submit, fetch using whatever date range is currently selected
    const token = localStorage.getItem('sessionToken');

    const fetchBudgetsVsActualSpend = async () => {
      const response = await fetch(
        `http://localhost:8080/api/budgets/spend?startDate=${startDate}&endDate=${endDate}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.ok) {
        const data = await response.json();
        setBudgetsData(data);
      } else {
        console.error('Failed to fetch budgets vs actual spend', response.status);
      }
    };

    const fetchTopSpendingCategories = async () => {
      const response = await fetch(`http://localhost:8080/api/budgets/top-spending?startDate=${startDate}&endDate=${endDate}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setTopSpending(data);
      } else {
        console.error('Failed to fetch top spending categories', response.status);
      }
    };

    const fetchMonthlySpending = async () => {
      const response = await fetch(`http://localhost:8080/api/budgets/monthly-spending?startDate=${startDate}&endDate=${endDate}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setMonthlySpending(data);
      } else {
        console.error('Failed to fetch monthly spending', response.status);
      }
    };

    fetchBudgetsVsActualSpend();
    fetchTopSpendingCategories();
    fetchMonthlySpending();
  };


  return (
    <div className={styles.container}>
      <h1 className={styles.h1}>Budget Info</h1>
      <form onSubmit={handleSubmit}>
        <input
          className={styles.dateInput}
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          required
        />
        <input
          className={styles.dateInput}
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          required
        />
        <button className={`${styles.button} ${styles.viewButton}`} type="submit">View</button>
      </form>

      <h2 className={styles.h2}>Budgets vs Actual Spend</h2>
      <ul className={styles.ul}>
        {Object.entries(budgetsData).map(([categoryName, { actualSpend, budgetAmount, overspent }]) => (
          <li key={categoryName} className={`${styles.li} ${overspent ? styles.overspent : ''}`}>
            {categoryName}: ${actualSpend.toFixed(2)} spent of ${budgetAmount.toFixed(2)} budget
          </li>
        ))}
      </ul>

      <h2 className={styles.h2}>Month-by-Month Spending</h2>
      <ul className={styles.ul}>
        {Object.entries(monthlySpending).map(([month, totalSpend]) => {
          const formattedMonth = new Date(`${month}-01T00:00:00`).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
          });

          return (
            <li key={month} className={styles.li}>
              {formattedMonth}: ${totalSpend.toFixed(2)}
            </li>
          );
        })}
      </ul>


      <h2 className={styles.h2}>Top 5 Spending Categories</h2>
      <ul className={styles.ul}>
        {topSpending.map(({ category, totalSpend }) => (
          <li key={category.id} className={styles.li}>
            {category.name}: ${totalSpend.toFixed(2)}
          </li>
        ))}
      </ul>

    </div>
  );
};

export default ViewBudgets;
