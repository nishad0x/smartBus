import { useState, useEffect, useCallback } from "react";

const DATA_SAVER_KEY = "smartbus_data_saver";

function getConnectionInfo() {
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (!conn) return { effectiveType: "4g", saveData: false };
  return {
    effectiveType: conn.effectiveType || "4g",
    saveData: Boolean(conn.saveData),
  };
}

export default function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [connInfo, setConnInfo] = useState(() =>
    typeof navigator !== "undefined" ? getConnectionInfo() : { effectiveType: "4g", saveData: false }
  );
  const [manualDataSaver, setManualDataSaver] = useState(() => {
    try {
      return localStorage.getItem(DATA_SAVER_KEY) === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    const onConnChange = () => setConnInfo(getConnectionInfo());

    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (conn && conn.addEventListener) {
      conn.addEventListener("change", onConnChange);
    }

    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      if (conn && conn.removeEventListener) {
        conn.removeEventListener("change", onConnChange);
      }
    };
  }, []);

  const toggleDataSaver = useCallback(() => {
    setManualDataSaver((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(DATA_SAVER_KEY, String(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }, []);

  const isSlowConnection =
    connInfo.effectiveType === "slow-2g" ||
    connInfo.effectiveType === "2g" ||
    connInfo.effectiveType === "3g";

  const dataSaver = manualDataSaver || connInfo.saveData || !isOnline;

  return {
    isOnline,
    effectiveType: connInfo.effectiveType,
    isSlowConnection,
    dataSaver,
    manualDataSaver,
    toggleDataSaver,
  };
}
