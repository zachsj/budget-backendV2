import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../../context/AuthContext';
import styles from '@/styles/Auth.module.css';

interface RegisterData {
    email: string;
    password: string;
    fullName: string;
    phoneNumber: string;
}

const Register = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const router = useRouter();
    const { setSessionToken } = useAuth();
    const [message, setMessage] = useState('');
    const [visible, setVisible] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const userData: RegisterData = { email, password, fullName, phoneNumber};

        try{
        const response = await fetch('http://localhost:8080/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData),
        });

        if (response.ok) {
            setMessage('Signup Successful!');
            setVisible(true);
            const data = await response.json();
            setSessionToken(data.sessionToken);
            setTimeout(() => {
                router.push('/auth/login');
            }, 800)
        } else {
            const errorData = await response.json();
            console.error('Signup error:', errorData);
            alert(`Failed to create account: ${errorData.message || 'Unknown error'}`);
        }
    } catch (error) {
        console.error('Error during fetch:', error);
        alert('An error occurred: Please check the console for details.');
    }
    };

    useEffect(() => {
        // Clear the input fields when the component mounts
        setEmail('');
        setPassword('');
        setFullName('');
        setPhoneNumber('');
    }, []);
 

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
        {visible && <div className={styles.notify}>{message}</div>}
        <form onSubmit={handleSubmit} autoComplete="off" className={styles.form}>
            {/* fake inputs to avoid autofill */}
            <input type="text" name="email" autoComplete="username" tabIndex={-1}
            style={{ position: 'absolute', top: '-9999px', left: '-9999px', height: '0', width: '0', border: 'none', padding: '0', margin: '0'
            }}
            />
            <input type="password" name="password" autoComplete="current-password" tabIndex={-1}
                style={{ position: 'absolute', top: '-9999px', left: '-9999px', height: '0', width: '0', border: 'none', padding: '0', margin: '0'
            }}
            />
            <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required className={styles.input} autoComplete="off" />
            <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required className={styles.input} autoComplete="off" />
            <input type="text" placeholder="Full Name" onChange={(e) => setFullName(e.target.value)} required className={styles.input} />
            <input type="text" placeholder="Phone Number" onChange={(e) => setPhoneNumber(e.target.value)} required className={styles.input} />
            <button type="submit" className={styles.button}>Sign Up</button>
        </form>
        </div>
    );
};

export default Register;

