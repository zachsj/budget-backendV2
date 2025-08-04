import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import styles from '../styles/Navbar.module.css';

const Navbar: React.FC = () => {
    const { sessionToken, setSessionToken } = useAuth();

    const isLoggedIn = !!sessionToken

    const handleLogout = () => {
        setSessionToken(null);
        localStorage.removeItem('sessionToken');
    }

    return (
        <nav className={styles.nav}>
            <Link href="/">Home</Link>
            {!isLoggedIn ? (
                <>
                    <Link href="/auth/register">Register</Link>
                    <Link href="/auth/login">Login</Link>
                </>
            ) : (
                <>
                    <Link href="/profile">Profile</Link>
                    <Link href="/account/accountSetup">Track Account</Link>
                    <Link href="/transactions">Transactions</Link>
                    <Link href="/createBudget">Create Budget</Link>
                    <Link href="/viewBudgets">View Budget Info</Link>
                    <button onClick={handleLogout} className={styles.logoutButton}>
                        Logout
                    </button>
                </>
            )}
        </nav>
    );
};

export default Navbar;

