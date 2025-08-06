
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';
import styles from '@/styles/Budget.module.css';

interface Category {
  id: number;
  name: string;
}

interface Budget {
  id: number;
  amount: number;
  period: string;
  category: Category;
  enabled: boolean;
}

interface NewBudget {
  categoryId: number | null;
  amount: number;
  period: string;
  enabled: boolean;
}

const CreateBudget = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [newBudget, setNewBudget] = useState<NewBudget>({
    categoryId: null,
    amount: 0,
    period: 'monthly',
    enabled: true,
  });
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const router = useRouter();
  const { sessionToken } = useAuth();
  const [message, setMessage] = useState('');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!sessionToken) {
      router.push('/auth/login');
    }
  }, [sessionToken, router]);

  useEffect(() => {
    const fetchCategories = async () => {
      const token = localStorage.getItem('sessionToken');
      const response = await fetch('http://localhost:8080/api/categories', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setCategories(data);
      } else {
        console.error('Failed to fetch categories', response.status);
      }
    };

    fetchCategories();
    fetchBudgets();
  }, []);

  const fetchBudgets = async () => {
    const token = localStorage.getItem('sessionToken');
    const response = await fetch('http://localhost:8080/api/budgets', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (response.ok) {
      const data = await response.json();
      setBudgets(data);
    } else {
      console.error('Failed to fetch budgets', response.status);
    }
  };

  const handleCreateBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('sessionToken');

    const budgetToSend = {
      category: { id: newBudget.categoryId },
      amount: newBudget.amount,
      period: newBudget.period,
      enabled: true,
    };

    try {
      const response = await fetch('http://localhost:8080/api/budgets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(budgetToSend),
      });

      if (!response.ok) {
        throw new Error('Failed to create budget');
      }

      setMessage('Budget created successfully!');
      setVisible(true);
      setNewBudget({ categoryId: null, amount: 0, period: 'monthly', enabled: true });
      await fetchBudgets();
    } catch (err) {
      console.error(err);
      alert('Failed to create budget');
    }
  };

  const handleEditBudget = async (budget: Budget) => {
    setEditingBudget(budget);
    setNewBudget({
      categoryId: budget.category.id,
      amount: budget.amount,
      period: budget.period,
      enabled: budget.enabled,
    });
  };

  const handleUpdateBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('sessionToken');

    const budgetToUpdate = {
      category: { id: newBudget.categoryId },
      amount: newBudget.amount,
      period: newBudget.period,
      enabled: newBudget.enabled, // or use `editingBudget.enabled`
    };

    try {
      const response = await fetch(`http://localhost:8080/api/budgets/${editingBudget?.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(budgetToUpdate),
      });

      if (!response.ok) {
        throw new Error('Failed to update budget');
      }

      setMessage('Budget updated successfully!');
      setVisible(true);
      setEditingBudget(null);
      setNewBudget({ categoryId: null, amount: 0, period: 'monthly', enabled: true });
      await fetchBudgets();
    } catch (err) {
      console.error(err);
      alert('Failed to update budget');
    }
  };

  const handleDeleteBudget = async (id: number) => {
    const token = localStorage.getItem('sessionToken');

    try {
      const response = await fetch(`http://localhost:8080/api/budgets/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete budget');
      }

      setMessage('Budget deleted successfully!');
      setVisible(true);
      await fetchBudgets();
    } catch (err) {
      console.error(err);
      alert('Failed to delete budget');
    }
  };

    useEffect(() => {
      if (visible) {
          const timer = setTimeout(() => {
              setVisible(false);
              setMessage('');
          }, 2000); // Notification disappears after 2 seconds

          return () => clearTimeout(timer); // Cleanup the timer
      }
  }, [visible]);

  return (
    <div className={styles.container}>
      <h1 className={styles.h1}>{editingBudget ? 'Update Budget' : 'Create Budget'}</h1>
      <form onSubmit={editingBudget ? handleUpdateBudget : handleCreateBudget}>
        <select
          className={styles.select}
          value={newBudget.categoryId || ''}
          onChange={(e) => setNewBudget({ ...newBudget, categoryId: Number(e.target.value) })}
          required
          disabled={!!editingBudget} // Disable if editing
        >
          <option value="">Select Category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        <input
          className={styles.input}
          type="number"
          value={newBudget.amount || ''}
          onChange={(e) => setNewBudget({ ...newBudget, amount: Number(e.target.value) })}
          placeholder="Amount"
          required
        />
        <select
          className={styles.select}
          value={newBudget.period}
          onChange={(e) => setNewBudget({ ...newBudget, period: e.target.value })}
          required
        >
          <option value="monthly">Monthly</option>
          <option value="quarterly">Quarterly</option>
          <option value="yearly">Yearly</option>
        </select>
        <button className={`${styles.button} ${styles.createButton}`} type="submit">
          {editingBudget ? 'Update Budget' : 'Create Budget'}
        </button>
        {visible && <div className={styles.notify}>{message}</div>}
        <label>
          <input
            type="checkbox"
            checked={newBudget.enabled}
            onChange={(e) => setNewBudget({ ...newBudget, enabled: e.target.checked })}
          />
          <span className={styles.checkboxLabel}>Enabled</span>
        </label>
      </form>

      <h2 className={styles.h2}>Current Budgets</h2>
      <ul className={styles.ul}>
        {budgets.map((budget) => (
          <li key={budget.id} className={styles.li}>
            Category: {budget.category.name}, Amount: ${budget.amount}, Period: {budget.period},
            Status: {budget.enabled ? 'Enabled' : 'Disabled'}
            <div className={styles.buttonGroup}>
              <button
                className={`${styles.button} ${styles.editButton}`}
                onClick={() => handleEditBudget(budget)}
              >
                Edit
              </button>
              <button
                className={`${styles.button} ${styles.deleteButton}`}
                onClick={() => handleDeleteBudget(budget.id)}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default CreateBudget;

