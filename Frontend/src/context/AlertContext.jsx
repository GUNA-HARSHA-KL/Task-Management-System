import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

const AlertContext = createContext(null);

export function AlertProvider({ children }) {
  const [alert, setAlert] = useState(null);

  const showAlert = useCallback((message, type = "success") => {
    setAlert({ message, type });
    window.setTimeout(() => setAlert(null), 5000);
  }, []);

  const clearAlert = useCallback(() => setAlert(null), []);

  const value = useMemo(
    () => ({ alert, showAlert, clearAlert }),
    [alert, showAlert, clearAlert]
  );

  return (
    <AlertContext.Provider value={value}>{children}</AlertContext.Provider>
  );
}

export function useAlert() {
  const ctx = useContext(AlertContext);
  if (!ctx) throw new Error("useAlert must be used within AlertProvider");
  return ctx;
}
