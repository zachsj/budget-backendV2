import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../../context/AuthContext';
import styles from '@/styles/Auth.module.css';

interface LoginData {
    email: string;
    password: string;
}

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const router = useRouter();
    const { setSessionToken } = useAuth();
    const [message, setMessage] = useState('');
    const [visible, setVisible] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const loginData: LoginData = {email, password};

        const response = await fetch('http://localhost:8080/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(loginData),
        });

        if (response.ok) {
            const user = await response.json();
            setSessionToken(user.sessionToken);
            localStorage.setItem('sessionToken', user.sessionToken)
            setMessage('Login Successful!');
            setVisible(true);
            setTimeout(() => {
                router.push('/profile');
            }, 2000)
        } else {
            alert('Login failed, please register');
            console.error('Login failed');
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
        <form onSubmit={handleSubmit} className={styles.form}>
            <input type="email" placeholder="Email" onChange={(e) => setEmail(e.target.value)} required className={styles.input} />
            <input type="password" placeholder="Password" onChange={(e) => setPassword(e.target.value)} required className={styles.input} />
            <button type="submit" className={styles.button}>Login</button>
            {visible && <div className={styles.notify}>{message}</div>}
        </form>
        </div>
    );
};

export default Login;

