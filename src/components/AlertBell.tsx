import Link from "next/link";
import { useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useAlertContext } from "@/context/AlertContext";
import styles from "@/styles/AlertBell.module.css";

const AlertBell: React.FC = () => {
  const { sessionToken } = useAuth();
  const { alertCount, refreshAlerts } = useAlertContext();

  useEffect(() => {
    if (!sessionToken) return;
      refreshAlerts();
  }, [sessionToken, refreshAlerts]);

  if (!sessionToken) return null;

  return (
    <Link href="/alerts" className={styles.alertButton}>
      🔔
      {alertCount > 0 && <span className={styles.badge}>{alertCount}</span>}
    </Link>
  );
};

export default AlertBell;
