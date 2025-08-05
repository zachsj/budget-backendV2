import { createContext, useContext, useEffect, useState } from 'react';

interface AuthContextType {
  sessionToken: string | null;
  setSessionToken: (token: string | null) => void;
}

//createContext used to manage state across components w/o passing props(prop drilling).
const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [sessionToken, setSessionTokenState] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
  
    useEffect(() => {
      const storedToken = localStorage.getItem('sessionToken');
      if (storedToken) setSessionTokenState(storedToken);
      setLoading(false);
    }, []);
  
    const setSessionToken = (token: string | null) => {
      setSessionTokenState(token);
      if (token) localStorage.setItem('sessionToken', token);
      else localStorage.removeItem('sessionToken');
    };
  
    if (loading) return <div>Loading...</div>;
  
    return (
      <AuthContext.Provider value={{ sessionToken, setSessionToken }}>
        {children}
      </AuthContext.Provider>
    );
  };
  
  
  

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};


