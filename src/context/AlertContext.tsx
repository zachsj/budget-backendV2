
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';

interface AlertContextType {
    alertCount: number;
    //React.Dispatch is a type that signifies this is a function that can be called to update the state
    //React.SetStateAction another type that represents the action of updateing the state.
    setAlertCount: React.Dispatch<React.SetStateAction<number>>;
    refreshAlerts: () => Promise<void>; //will eventually resolve but no value returned when completed.
}

const AlertContext = createContext<AlertContextType | undefined>(undefined);

export const AlertProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { sessionToken } = useAuth();
    const [alertCount, setAlertCount] = useState(0);

    //useCallback memoizes the function, only recreate(brand new function in memory) if it's dependencies 
    //change(in this case sessionToken), w/o useCallback it sees it as a brand new spot in memory and 
    //will rerun effects that depend on it after each re-render.
    const refreshAlerts = useCallback(async () => {
        if (!sessionToken) return;

        const response = await fetch(`http://localhost:8080/api/budgets/alerts?startDate=2025-06-01&endDate=2025-08-31`, {
            headers: { Authorization: `Bearer ${sessionToken}` },
        });

        if (response.ok) {
            const data = await response.json();
            if (Array.isArray(data.alerts)) {
                setAlertCount(data.alerts.length);
            }
        } else {
            console.error('Failed to fetch alerts', response.status);
        }
    }, [sessionToken]);

    //useEffect won't rerun on re-render bcse refreshAlerts didn't create a new place in memory due to
    //useCallback, so no change in function then no run.  Unless ofcourse if sessionToken changes.
    //This below just runs once when user logs in so app starts with up to date alerts.
    useEffect(() => {
        refreshAlerts(); // Fetch alerts on mount
    }, [refreshAlerts]);

    return (
        <AlertContext.Provider value={{ alertCount, setAlertCount, refreshAlerts }}>
            {children}
        </AlertContext.Provider>
    );
};

export const useAlertContext = () => {
    const context = useContext(AlertContext);
    if (context === undefined) {
        throw new Error('useAlertContext must be used within an AlertProvider');
    }
    return context;
};

