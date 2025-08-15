import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { useAuth } from "../context/AuthContext";
import { useAlertContext } from "@/context/AlertContext";
import styles from "@/styles/AlertsPage.module.css";

const AlertsPage: React.FC = () => {
  const { sessionToken } = useAuth();
  const router = useRouter();
  const [alerts, setAlerts] = useState<string[]>([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const { alertCount } = useAlertContext();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!sessionToken) {
      router.push("/auth/login");
    }
  }, [sessionToken, router]);

  // Set default date range to last 30 days
  useEffect(() => {
    const today = new Date();
    const end = today.toISOString().split("T")[0];
    const start = new Date(today);
    start.setMonth(today.getMonth() - 3);
    setStartDate(start.toISOString().split("T")[0]);
    setEndDate(end);
  }, []);

  // Fetch alerts when sessionToken or dates change
  useEffect(() => {
    if (!sessionToken || !startDate || !endDate) return;

    fetch(`http://localhost:8080/api/budgets/alerts?startDate=${startDate}&endDate=${endDate}`, {
      headers: { Authorization: `Bearer ${sessionToken}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.alerts)) {
          setAlerts(data.alerts);
        } else {
          setAlerts([]);
        }
      })
      .catch((err) => console.error("Failed to fetch alerts", err));
  }, [sessionToken, startDate, endDate]); 
  

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Alerts ({alertCount})</h1>

      <div className={styles.dateRange}>
        <label>
          Start:
          <input
            className={styles.dateInput}
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </label>
        <label>
          End:
          <input
            className={styles.dateInput}
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </label>
      </div>

      {alerts.length > 0 ? (
        <ul className={styles.alertList}>
          {alerts.map((alert, idx) => (
            <li key={idx} className={styles.alertItem}>
              {alert}
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.noAlerts}>No alerts found for this date range.</p>
      )}
    </div>
  );
};

export default AlertsPage;


