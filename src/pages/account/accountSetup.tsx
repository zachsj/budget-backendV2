
import { useState, useEffect, FormEvent } from 'react';
import styles from '@/styles/Auth.module.css';

interface Account {
    id: number;
    description: string;
    type: string;
    balance: number;
}

const AccountSetup = () => {
    const [description, setDescription] = useState('');
    const [type, setType] = useState('CHECKING'); // or 'SAVINGS'
    const [balance, setBalance] = useState<string>('');
    const [accounts, setAccounts] = useState<Account[]>([]);

    // Fetch existing accounts
        const fetchAccounts = async () => {
            const token = localStorage.getItem('sessionToken'); // Assuming token is stored in local storage
            const response = await fetch('http://localhost:8080/api/accounts', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });
            // Check for successful response
            if (response.ok) {
                const data: Account[] = await response.json();
                console.log(data); // Log the data to check its structure
                setAccounts(data);
            } else {
                console.error('Failed to fetch accounts', response.status);
                setAccounts([]); // Set to an empty array on error
            }
        };

    useEffect(() => {
        fetchAccounts();
    }, []);


    // Handle account creation
    const handleCreateAccount = async (e: FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem('sessionToken');
        const numbericBalance = parseFloat(balance);

        if (isNaN(numbericBalance)) {
            alert("Balance must be a number");
            return;
        }

        const response = await fetch('http://localhost:8080/api/accounts/track', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({ description, type, balance: numbericBalance }),
        });

        if (response.ok) {
            alert('Account created successfully');
            setDescription('');
            setBalance('');
            // Optionally refresh the account list
            fetchAccounts();
        } else {
            alert('Failed to create account');
        }
    };

    return (
        <div className={styles.container}>
            <h1>Set Up Your Tracking Account</h1>
            <form onSubmit={handleCreateAccount} className={styles.form}>
                <input
                    type="text"
                    placeholder="Account Description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required className={styles.input}
                />
                <select value={type} onChange={(e) => setType(e.target.value)}>
                    <option value="CHECKING">Checking</option>
                    <option value="SAVINGS">Savings</option>
                </select>
                <input
                    type="number"
                    placeholder="Current Balance"
                    value={balance}
                    onChange={(e) => setBalance(e.target.value)}
                    required className={styles.input}
                />
                <button type="submit" className={styles.button}>Create Account</button>
            </form>
            <h2>Your Accounts</h2>
            <ul>
                {Array.isArray(accounts) && accounts.length > 0 ? (
                    accounts.map(account => (
                        <li key={account.id}>
                            {account.description} - {account.type} - ${account.balance.toFixed(2)}
                        </li>
                    ))
                ) : (
                    <li>No accounts found.</li>
                )}
            </ul>

        </div>
    );
};

export default AccountSetup; 


