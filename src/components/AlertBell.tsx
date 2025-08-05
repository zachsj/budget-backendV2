import Link from "next/link";
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import styles from "@/styles/AlertBell.module.css";

const AlertBell: React.FC = () => {
  const { sessionToken } = useAuth();
  const [alertCount, setAlertCount] = useState(0);

  useEffect(() => {
    if (!sessionToken) return;
    fetch(`http://localhost:8080/api/budgets/alerts?startDate=2025-06-01&endDate=2025-08-31`, {
      headers: { Authorization: `Bearer ${sessionToken}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.alerts)) {
          setAlertCount(data.alerts.length);
        }
      });
  }, [sessionToken]);

  if (!sessionToken) return null;

  return (
    <Link href="/alerts" className={styles.alertButton}>
      🔔
      {alertCount > 0 && <span className={styles.badge}>{alertCount}</span>}
    </Link>
  );
};

export default AlertBell;
