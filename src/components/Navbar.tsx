import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'next/router';
import styles from '../styles/Navbar.module.css';
import AlertBell from './AlertBell';

const Navbar: React.FC = () => {
    const { sessionToken, setSessionToken } = useAuth();
    const isLoggedIn = !!sessionToken
    const router = useRouter();

    const handleLogout = () => {
        setSessionToken(null);
        localStorage.removeItem('sessionToken');
        router.push('/auth/login');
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
                    <AlertBell />
                    <button onClick={handleLogout} className={styles.logoutButton}>
                        Logout
                    </button>
                </>
            )}
        </nav>
    );
};

export default Navbar;

