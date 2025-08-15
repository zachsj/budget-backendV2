import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'next/router';
import styles from '../styles/Navbar.module.css';
import AlertBell from './AlertBell';

const Navbar: React.FC = () => {
    const { sessionToken, setSessionToken } = useAuth();
    const isLoggedIn = !!sessionToken //toggle, if sessionToken true or false, logged in or not
    const router = useRouter();
    const fullName = typeof window !== 'undefined' ? localStorage.getItem('fullName') : '';

    const handleLogout = () => {
        setSessionToken(null);
        localStorage.removeItem('sessionToken');
        localStorage.removeItem('fullName');
        router.push('/auth/login');
    }

    return (
        <nav className={styles.nav}>
            {isLoggedIn && (
            <div className={styles.welcome}>
                        Welcome, <strong>{fullName}! </strong>
                    </div>
            )}

            <div className={styles.links}>      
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
            </div> 
        </nav>
    );
};

export default Navbar;

