
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';
import styles from '@/styles/Transactions.module.css';
import { useAlertContext } from '@/context/AlertContext';


interface Account {
  id: number;
  description: string;
  type: string;
  balance: number;
}

/*interface Category {
  id: number;
  name: string;
} */

interface Transaction {
  id: number;
  date: string;
  amount: number;
  description: string;
  accountFrom: Account;
  transactionType: string;
  categories: { id: number }[];
  budgetFrom?: Budget;
  tags?: string[];
  recurringParent?: RecurringParent;
}

interface NewTransaction {
   date: string;
   amount: string;
   description: string;
   budgetFromId: number | null;
   //budgetFrom?: { id: number; name: string } | null;
   accountFrom: { id: number; description: string; type: string } | null;
   transactionType: string;
   recurrence: string;
   categories: { id: number }[];
   tags: string[];
 }
 interface TransactionFilter {
  startDate: string;
  endDate: string;
  budgetFromId: number | null;
  accountFromId: number | null; 
  includeFuture: boolean;
}

interface RecurringParent {
   id: number;
}

interface Budget {
   id: number;
   amount: number;
   period: string;
   enabled: boolean;
   category: {
     id: number;
     name: string;
   };
 }
   
const Transactions = () => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  //const [categories, setCategories] = useState<Category[]>([]);
  const [filter, setFilter] = useState<TransactionFilter>({
      startDate: '',
      endDate: '',
      budgetFromId: null,
      accountFromId: null,
      includeFuture: false, 
  });
  const [newTransaction, setNewTransaction] = useState<NewTransaction>({
      date: '',
      amount: '',
      description: '',
      budgetFromId: null,
      //budgetFrom: null,
      accountFrom: { id: 0, description: '', type: '' },
      transactionType: 'EXPENSE',
      recurrence: 'none',
      categories: [],
      tags: []
  });
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  //const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const router = useRouter();
  const { sessionToken } = useAuth();
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [budgets, setBudgets] = useState<Budget[]>([]);


  // Existing state declarations...
  //const [selectedBudgetCategory, setSelectedBudgetCategory] = useState<number | null>(null);
  const [optionalTags, setOptionalTags] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  
  const categoryTags: { [key: string]: string[] } = {
      'Housing': ['Rent/Mortgage', 'Home Improvement', 'Yard Care'],
      'Utilities': ['Gas/Electric', 'Internet', 'Phone'],
      'Food': ['Groceries', 'Dining Out', 'Takeout/Delivery'],
      'Transportation': ['Car Payment', 'Fuel', 'Ride-shares'],
      'Debt Payments': ['Credit Card payments', 'Student Loans', 'Personal Loans'],
      'Personal & Family': ['Childcare/Daycare', 'Pet Expenses', 'Clothing/Shoes'],
      'Entertainment': ['Movies/Events', 'Travel/Vacation', 'Streaming Services'],
      'Health': ['Spa/Massage', 'Therapy', 'Gym Membership'],
      'Misc': ['Gifts', 'Office Supplies', 'Unexpected Expense']
    };
  const { refreshAlerts } = useAlertContext();
  
  useEffect(() => {
   if (!sessionToken) {
     router.push('/auth/login');
   }
 }, [sessionToken, router]);

  useEffect(() => {
   fetch('http://localhost:8080/api/budgets', {
     headers: {
       Authorization: `Bearer ${localStorage.getItem('token')}`
     }
   })
     .then((res) => res.json())
     .then((data) => setBudgets(data))
     .catch((err) => console.error('Failed to fetch budgets:', err));
 }, []); 
 
 
  const fetchAccounts = async () => {
   const token = localStorage.getItem('sessionToken');
   const response = await fetch('http://localhost:8080/api/accounts', {
       headers: { 'Authorization': `Bearer ${token}` },
   });
   const data: Account[] = await response.json();
   setAccounts(data);
};

useEffect(() => {
    fetchAccounts();    
  }, []); 


  // Fetch accounts and categories
  /*useEffect(() => {
      const fetchCategories = async () => {
          const token = localStorage.getItem('sessionToken');
          const response = await fetch('http://localhost:8080/api/categories', {
              headers: { 'Authorization': `Bearer ${token}` },
          });
          if (response.ok) {
              const data = await response.json();
              setCategories(data);
          } else {
              console.error('Failed to fetch categories', response.status);
          }
      };
      fetchCategories();
  }, []); */

   const generateFutureTransactions = async (endDate: string) => {
       const token = localStorage.getItem('sessionToken');
       console.log(`Generating future transactions until: ${endDate}`);

       const response = await fetch(`http://localhost:8080/api/transactions/generate?until=${endDate}`, {
       method: 'POST',
       headers: {
           'Authorization': `Bearer ${token}`,
       },
       });
  
       if (!response.ok) {
       console.error('Failed to generate recurring transactions:', response.status);
       const errorMessage = await response.text();
       console.error('Error message:', errorMessage);
   } else {
       console.log('Future transactions generated successfully.');
   }
   };

  // Fetch transactions based on filter. See notes in AlertContext file regarding useCallback purpose.
  /*const fetchTransactions = useCallback(async (page = 0, size = 10) => {
    const token = localStorage.getItem('sessionToken');
  
    if (filter.includeFuture && filter.endDate) {
      await generateFutureTransactions(filter.endDate);
    }
  
    // Build params explicitly and only add if valid (non-empty / non-null)
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('size', size.toString());
  
    if (filter.startDate && filter.startDate.trim() !== '') { //after the && confirms not just white space
      params.append('startDate', filter.startDate);
    }
    if (!filter.includeFuture) {
      const today = new Date().toISOString().split('T')[0]; //converts to ISO format & splits at T
      //and keeps everything before the T  2025-08-07T12:34:56.789Z which is just the date.
      params.append('endDate', today);
    } else if (filter.endDate && filter.endDate.trim() !== '') {
      params.append('endDate', filter.endDate);
    }    
    if (filter.budgetFromId !== null && filter.budgetFromId !== undefined) {
      params.append('budgetFromId', filter.budgetFromId.toString());
    }
    if (filter.accountFromId !== null && filter.accountFromId !== undefined) {
      params.append('accountFromId', filter.accountFromId.toString());
    }
  
    const url = `http://localhost:8080/api/transactions?${params.toString()}`;
  
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });
  
    if (response.ok) {
      const data = await response.json();
      setTransactions(data.content);
      setTotalPages(data.totalPages);
      setCurrentPage(data.number);
    } else {
      console.error('Failed to fetch transactions:', response.status);
    }
  }, [filter])*/

  const fetchTransactions = useCallback(async (page = 0, size = 10) => {
    const token = localStorage.getItem('sessionToken');
  
  
    if (filter.includeFuture && filter.endDate) {
      await generateFutureTransactions(filter.endDate);
    }
  
  
    // Create params first
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('size', size.toString());
  
  
    if (filter.startDate && filter.startDate.trim() !== '') {
      params.append('startDate', filter.startDate);
    }
  
  
    // Handle endDate logic
    const today = new Date().toISOString().split('T')[0];
    if (!filter.includeFuture) {
      if (filter.endDate && filter.endDate.trim() !== '') {
        // Use earlier of endDate or today
        params.append('endDate', filter.endDate < today ? filter.endDate : today);
      } else {
        params.append('endDate', today);
      }
    } else if (filter.endDate && filter.endDate.trim() !== '') {
      params.append('endDate', filter.endDate);
    }
  
  
    if (filter.budgetFromId !== null && filter.budgetFromId !== undefined) {
      params.append('budgetFromId', filter.budgetFromId.toString());
    }
    if (filter.accountFromId !== null && filter.accountFromId !== undefined) {
      params.append('accountFromId', filter.accountFromId.toString());
    }
  
  
    const url = `http://localhost:8080/api/transactions?${params.toString()}`;
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });
  
  
    if (response.ok) {
      const data = await response.json();
      setTransactions(data.content);
      setTotalPages(data.totalPages);
      setCurrentPage(data.number);
    } else {
      console.error('Failed to fetch transactions:', response.status);
    }
  }, [filter]);
    

  useEffect(() => {
    setCurrentPage(0);
  }, [filter]);

  useEffect(() => {
      fetchTransactions(currentPage);
  }, [fetchTransactions, currentPage]);
  

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Selected Tags:', selectedTags); // Debugging line
    // Find the selected budget by ID (based on the selected budgetFromId)
    const selectedBudget = budgets.find(b => b.id === newTransaction.budgetFromId);
  
    if (newTransaction.transactionType === 'EXPENSE' && !selectedBudget) {
      alert('No budget found for selected category.');
      return;
    }
  
    const transactionToSend = {
      date: newTransaction.date,
      amount: parseFloat(newTransaction.amount),
      description: newTransaction.description,
      transactionType: newTransaction.transactionType,
      recurrence: newTransaction.recurrence,
      accountFrom: newTransaction.accountFrom
        ? { id: newTransaction.accountFrom.id }
        : null,
      budgetFrom: newTransaction.transactionType === 'EXPENSE'
        ? { id: selectedBudget!.id }
        : null,
        tags: selectedTags
    };
    const token = localStorage.getItem('sessionToken');
    try {
      const res = await fetch('http://localhost:8080/api/transactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(transactionToSend)
      });
  
      if (!res.ok) {
        throw new Error('Failed to add transaction');
      }
  
      const savedTransaction = await res.json();
      console.log('Saved transaction response:', savedTransaction);

      setFilter(prev => ({ ...prev, includeFuture: false }));
      await fetchTransactions(0);
  
      // Reset form
      setNewTransaction({
        date: '',
        amount: '',
        description: '',
        budgetFromId: null,
        accountFrom: null,
        transactionType: 'EXPENSE',
        recurrence: 'none',
        categories: [],
        tags: [],
      });
      setOptionalTags([]);
      setSelectedTags([]);
      //setSelectedBudgetCategory(null);
      await fetchAccounts();
      await refreshAlerts();
    } catch (err) {
      console.error(err);
      alert('Failed to add transaction');
    } 
  }; 
 
const handleEditTransaction = async (id: number, updatedTransaction: Partial<Transaction>) => {
   const token = localStorage.getItem('sessionToken');
   const response = await fetch(`http://localhost:8080/api/transactions/${id}`, {
      method: 'PUT',
      headers: {
         'Content-Type': 'application/json',
         'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(updatedTransaction),
   });
   if (response.ok) {
      //alert('Transaction updated!');
      fetchTransactions(); // reload list
      fetchAccounts();
      await refreshAlerts();
   } else {
      alert('Failed to update transaction');
   }
};

const handleDeleteTransaction = async (id: number) => {
   const token = localStorage.getItem('sessionToken');
   const response = await fetch(`http://localhost:8080/api/transactions/${id}`, {
      method: 'DELETE',
      headers: {
         'Authorization': `Bearer ${token}`,
      },
   });
   if (response.ok) {
      //alert('Transaction deleted!');
      fetchTransactions(); // reload list
      fetchAccounts();
      await refreshAlerts();
   } else {
      alert('Failed to delete transaction');
   }
};

const handleExportCsv = async () => {
   const token = localStorage.getItem('sessionToken');
   let url = 'http://localhost:8080/api/transactions/export';
    // Add filters to query params if set
   const params = new URLSearchParams();
   if (filter.startDate) params.append('startDate', filter.startDate);
   if (filter.endDate) params.append('endDate', filter.endDate);
   if ([...params].length) url += `?${params.toString()}`;
    const response = await fetch(url, {
     headers: { Authorization: `Bearer ${token}` },
   });
    if (!response.ok) {
     alert('Failed to export transactions');
     return;
   }
    const blob = await response.blob();
   const link = document.createElement('a');
   link.href = window.URL.createObjectURL(blob);
   link.download = 'transactions.csv';
   link.click();
   link.remove();
 };

 const handleBudgetChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
  const budgetId = Number(e.target.value);
  setNewTransaction({ ...newTransaction, budgetFromId: budgetId });
  
  const selectedBudget = budgets.find(b => b.id === budgetId);
  
  if (selectedBudget) {
    //setSelectedBudgetCategory(selectedBudget.id);
    const categoryName = selectedBudget.category.name;
    setOptionalTags(categoryTags[categoryName] || []);
    setSelectedTags([]); // Reset tags when budget changes
  } else {
    //setSelectedBudgetCategory(null);
    setOptionalTags([]);
  }
};

const handleTagChange = (tag: string) => {
  setSelectedTags(prev => 
    //creates a new array, if prev includes tag then t !== tag excludes it, otherwise include.
    prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
  );
};


   return (
       <div className={styles.container}>
         <h1 className={styles.h1}>Transactions</h1>
    
         <h2 className={styles.h2}>Account Balances</h2>
         <ul className={styles.ul}>
           {accounts.map(account => (
             <li className={styles.li} key={account.id}>
               {account.description} - {account.type} - ${account.balance.toFixed(2)}
             </li>
           ))}
         </ul>
    
         <div className={styles.formsContainer}>
           <div className={styles.form}>
             <h2 className={styles.h2}>Filter Transactions</h2>
             <form onSubmit={(e) => { e.preventDefault(); setCurrentPage(0); fetchTransactions(0); }}>
               <input
                 className={styles.dateInput}
                 type="date"
                 value={filter.startDate}
                 onChange={(e) => setFilter({ ...filter, startDate: e.target.value })}
               />
               <input
                 className={styles.dateInput}
                 type="date"
                 value={filter.endDate}
                 onChange={(e) => setFilter({ ...filter, endDate: e.target.value })}
               />
               <select
                 className={styles.select}
                 value={filter.budgetFromId || ''}
                 onChange={(e) => setFilter({ ...filter, budgetFromId: e.target.value ? Number(e.target.value) : null })}
               >
                 <option value="">Select Budget</option>
                 {budgets.map(budget => (
                   <option key={budget.id} value={budget.id}>{budget.category.name}</option>
                 ))}
               </select>
               <select
                 className={styles.select}
                 value={filter.accountFromId || ''}
                 onChange={(e) => setFilter({ ...filter, accountFromId: e.target.value ? Number(e.target.value) : null })}
               >
                 <option value="">Select Account</option>
                 {accounts.map(account => (
                   <option key={account.id} value={account.id}>{account.description} - {account.type}</option>
                 ))}
               </select>
               {/*<button className={styles.button} type="submit">Filter</button> */}
               <button className={styles.button} type="button" onClick={() => {
                setFilter({startDate: '', endDate: '', budgetFromId: null, accountFromId: null,
                 includeFuture: false,});
               }}
                >
                  Reset Filters
                </button>
             </form>
             <label>
            <input
              type="checkbox"
              checked={filter.includeFuture}
              onChange={(e) => setFilter({ ...filter, includeFuture: e.target.checked })}
            />
            <span className={styles.additionalInfo}>Include Future Transactions</span>
           </label>
           </div>

           <div className={styles.form}>
             <h2 className={styles.h2}>Add Transaction</h2>
             <form onSubmit={handleAddTransaction}>
               <select
                 className={styles.select}
                 onChange={(e) => setNewTransaction({ ...newTransaction, transactionType: e.target.value })}
                 required
                 value={newTransaction.transactionType}
               >
                 <option value="">Select Type</option>
                 <option value="EXPENSE">Expense</option>
                 <option value="INCOME">Income</option>
               </select>
               <input
                 className={styles.dateInput}
                 type="date"
                 value={newTransaction.date}
                 onChange={(e) => setNewTransaction({ ...newTransaction, date: e.target.value })}
                 required
               />
               <input
                 className={styles.input}
                 type="number"
                 value={newTransaction.amount}
                 onChange={(e) => setNewTransaction({ ...newTransaction, amount: e.target.value })}
                 placeholder="Amount"
                 required
               />
               <input
                 className={styles.input}
                 type="text"
                 value={newTransaction.description}
                 onChange={(e) => setNewTransaction({ ...newTransaction, description: e.target.value })}
                 placeholder="Description"
                 required
               />


              {/* {newTransaction.transactionType === 'EXPENSE' && (
               <select
                   className={styles.select}
                   value={newTransaction.budgetFromId ?? ''}
                   onChange={(e) =>
                   setNewTransaction({
                       ...newTransaction,
                       budgetFromId: Number(e.target.value),
                   })
                   }
                   required
               > */}

              {newTransaction.transactionType === 'EXPENSE' && (
              <select
                className={styles.select}
                value={newTransaction.budgetFromId ?? ''}
                onChange={handleBudgetChange}
                required
              >

                
                   <option value="">Select Budget</option>
                   {budgets.map((budget) => (
                   <option key={budget.id} value={budget.id}>
                       {budget.category.name}
                   </option>
                   ))}
               </select>
               )}

               {/* Render optional tags here */}
              {optionalTags.length > 0 && (
                <div>
                  <h3 className={styles.h3}>Select Optional Tags</h3>
                  {optionalTags.map(tag => (
                    <label className={styles.tags} key={tag}>
                      <input
                        type="checkbox"
                        checked={selectedTags.includes(tag)}
                        onChange={() => handleTagChange(tag)}
                      />
                      {tag}
                    </label>
                  ))}
                </div>
              )}


              <select
                className={styles.select}
                value={newTransaction.accountFrom?.id || ''}
                onChange={(e) => {
                  const selectedAccountId = Number(e.target.value);
                  const selectedAccount = accounts.find(account => account.id === selectedAccountId);
                  if (selectedAccount) {
                    setNewTransaction({
                      ...newTransaction,
                      accountFrom: selectedAccount
                    });
                  }
                }}
                required
              >

                 <option value="">Select Account</option>
                 {accounts.map(account => (
                   <option key={account.id} value={account.id}>{account.description} - {account.type}</option>
                 ))}
               </select>
               <select
                 className={styles.select}
                 value={newTransaction.recurrence}
                 onChange={(e) => setNewTransaction({ ...newTransaction, recurrence: e.target.value })}
                 required
               >
                 <option value="none">One-time</option>
                 <option value="daily">Daily</option>
                 <option value="weekly">Weekly</option>
                 <option value="monthly">Monthly</option>
               </select>
               <button className={styles.button} type="submit">Add Transaction</button>
             </form>
           </div>
         </div>
    

          <h2 className={styles.h2}>Transactions</h2>
          <ul className={styles.ul}>
            {transactions.map(transaction => {
              //console.log('Rendering transaction:', transaction); // Log each transaction
              return (
                <li className={styles.li} key={transaction.id}>
                  <div className={styles.transactionRow}>
                    <span className={styles.transactionDetails}>
                      {new Date(transaction.date + "T00:00:00").toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: '2-digit'
                      }
                      )} - {transaction.description} - ${transaction.amount.toFixed(2)}
                    </span> 
                    {/*<span className={styles.transactionDetails}>
                      {transaction.date} - {transaction.description} - ${transaction.amount.toFixed(2)}
                    </span> */}
                    <span className={styles.additionalInfo}>
                    {transaction.transactionType === 'INCOME' ? (
                      <>Deposit</>
                    ) : (
                      <>
                        {transaction.budgetFrom && (
                          <> {transaction.budgetFrom.category.name} • </>
                        )}
                        {transaction.tags && transaction.tags.length > 0 && (
                          <> {transaction.tags.join(', ')}</>
                        )}
                      </>
                      )}
                    </span>
                    <span className={styles.accountInfo}>{transaction.accountFrom && (
                        <>{transaction.accountFrom.description} - {transaction.accountFrom.type.charAt(0).toUpperCase() + transaction.accountFrom.type.slice(1).toLowerCase()}</>
                      )}</span>
                  </div>

                  <div className={styles.actions}>
                    <button onClick={() => setEditingTransaction(transaction)} className={styles.buttonEdit}>Edit</button>
                    <button onClick={() => handleDeleteTransaction(transaction.id)} className={styles.buttonDelete}>Delete</button>
                  </div>
                </li>
              );
            })}
          </ul>  
         {editingTransaction && (
           <form
             className={styles.form}
             onSubmit={e => {
               e.preventDefault();
               handleEditTransaction(editingTransaction.id, editingTransaction);
               setEditingTransaction(null);
             }}
           >
             <h3 className={styles.h3}>Edit Transaction</h3>
             <input
               className={styles.input}
               type="date"
               value={editingTransaction.date}
               onChange={e => setEditingTransaction({ ...editingTransaction, date: e.target.value })}
               required
             />
             <input
               className={styles.input}
               type="number"
               value={editingTransaction.amount}
               onChange={e => setEditingTransaction({ ...editingTransaction, amount: parseFloat(e.target.value) })}
               required
             />
             <input
               className={styles.input}
               type="text"
               value={editingTransaction.description}
               onChange={e => setEditingTransaction({ ...editingTransaction, description: e.target.value })}
               required
             />
             <button className={styles.buttonEditDelete} type="submit">Save</button>
             <button className={styles.buttonEditDelete} type="button" onClick={() => setEditingTransaction(null)}>Cancel</button>
           </form>
         )}
    
         <div>
           <button
             className={styles.button}
             disabled={currentPage === 0}
             onClick={() => {
               setCurrentPage(currentPage - 1);
               fetchTransactions(currentPage - 1);
             }}
           >
             Previous
           </button>
    
           <span className={styles.transactionDetails}> Page {currentPage + 1} of {totalPages} </span>
    
           <button
             className={styles.button}
             disabled={currentPage + 1 >= totalPages}
             onClick={() => {
               setCurrentPage(currentPage + 1);
               fetchTransactions(currentPage + 1);
             }}
           >
             Next
           </button>
           < br /> < br />
           <button className={styles.button} onClick={handleExportCsv}>Export CSV</button>
         </div>
       </div>
     );


};


export default Transactions;


