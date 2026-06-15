import { useAlert } from "../context/AlertContext.jsx";

export function AlertToast() {
  const { alert, clearAlert } = useAlert();
  if (!alert) return null;

  return (
    <div
      className={`alert alert-${alert.type} alert-dismissible fade show alert-floating`}
      role="alert"
    >
      {alert.message}
      <button
        type="button"
        className="btn-close"
        aria-label="Close"
        onClick={clearAlert}
      />
    </div>
  );
}
