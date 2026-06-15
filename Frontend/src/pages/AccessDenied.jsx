import { Link } from "react-router-dom";

export function AccessDenied() {
  return (
    <div className="container mt-5 text-center">
      <h2 className="text-danger">403 - Access Denied</h2>
      <p>You do not have permission to view this page.</p>
      <Link to="/" className="btn btn-primary mt-3">Go Home</Link>
    </div>
  );
}
