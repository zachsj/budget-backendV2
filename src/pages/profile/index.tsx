import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../../context/AuthContext';
import styles from '@/styles/Auth.module.css';

interface User {
    email: string;
    fullName: string;
    phoneNumber: string;
}

const Profile = () => {
    const [user, setUser] = useState<User>({ email: '', fullName: '', phoneNumber: '' });
    const [password, setPassword] = useState('');
    const router = useRouter();
    const { sessionToken, setSessionToken } = useAuth();
    const [message, setMessage] = useState('');
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const storedToken = localStorage.getItem('sessionToken')
        if (!storedToken) {
            router.push('/auth/login');
        } else {
            if (sessionToken != storedToken) {
                setSessionToken(storedToken);
            }
            fetchUserProfile(storedToken);
        }
    }, [router, sessionToken, setSessionToken]);

    const fetchUserProfile = async (token: string) => {
        const response = await fetch('http://localhost:8080/api/auth/profile', {
            method: 'GET',
            headers: { Authorization: `Bearer ${token}` },
        });

        if (response.ok) {
            const data = await response.json();
            setUser(data);
        }
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        const response = await fetch('http://localhost:8080/api/auth/update', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${sessionToken}`,
            },
            body: JSON.stringify(user),
        });

        if (response.ok) {
            setMessage('Profile updated successfully!');
            setVisible(true);
            setPassword('');
        } else {
            console.error('Update failed');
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

    const handleLogout = () => {
        setSessionToken(null);
        localStorage.removeItem('sessionToken');
        //alert("You are now logged out")
        router.push('/auth/login');
    };

    return (
        <div className={styles.container}>
        <form onSubmit={handleUpdate} className={styles.form}>
            <input type="email" placeholder="Email" value={user.email} onChange={(e) => setUser({ ...user, email: e.target.value })} required className={styles.input}  />
            <input type="text" placeholder="New Password" value={password} onChange={(e) => setPassword(e.target.value )} required className={styles.input}  />
            <input type="text" placeholder="Full Name" value={user.fullName} onChange={(e) => setUser({ ...user, fullName: e.target.value })} required className={styles.input}  />
            <input type="text" placeholder="Phone" value={user.phoneNumber} onChange={(e) => setUser({ ...user, phoneNumber: e.target.value })} required className={styles.input}  />
            <button type="submit" className={styles.button}>Update Profile</button>
            {visible && <div className={styles.notify}>{message}</div>}
        </form>
        </div>
        
    );
};

export default Profile;

