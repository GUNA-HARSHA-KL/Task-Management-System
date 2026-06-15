import { useEffect, useState } from "react";
import { api, unwrapList } from "../api/client.js";
import { useAlert } from "../context/AlertContext.jsx";

export function AdminDashboard() {
  const { showError, showSuccess } = useAlert();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const [statsData, usersData] = await Promise.all([
        api.get("/admin/stats"),
        api.get("/users").then(unwrapList),
      ]);
      setStats(statsData);
      setUsers(usersData);
    } catch (err) {
      showError(err.message || "Failed to load admin data");
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteUser(id) {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await api.delete(`/users/${id}`);
      setUsers(users.filter((u) => u.id !== id));
      showSuccess("User deleted");
      loadData(); // Refresh stats
    } catch (err) {
      showError(err.message || "Failed to delete user");
    }
  }

  async function handleRoleChange(id, currentRole) {
    const newRole = currentRole === "ADMIN" ? "1" : "2"; // 1 = USER, 2 = ADMIN
    try {
      await api.put(`/users/${id}`, { role: newRole });
      showSuccess(`Role updated to ${newRole === "2" ? "ADMIN" : "USER"}`);
      loadData();
    } catch (err) {
      showError(err.message || "Failed to change role");
    }
  }

  if (loading) return <div>Loading...</div>;

  return (
    <div className="container mt-4">
      <h2 className="mb-4">Admin Dashboard</h2>
      <div className="row mb-5">
        <div className="col-md-3">
          <div className="card text-center bg-primary text-white">
            <div className="card-body">
              <h3>{stats?.totalUsers || 0}</h3>
              <p>Total Users</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-center bg-success text-white">
            <div className="card-body">
              <h3>{stats?.totalPosts || 0}</h3>
              <p>Total Posts</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-center bg-info text-white">
            <div className="card-body">
              <h3>{stats?.totalComments || 0}</h3>
              <p>Total Comments</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-center bg-warning text-dark">
            <div className="card-body">
              <h3>{stats?.totalLikes || 0}</h3>
              <p>Total Likes</p>
            </div>
          </div>
        </div>
      </div>

      <h4>User Management</h4>
      <table className="table table-bordered table-striped mt-3">
        <thead>
          <tr>
            <th>ID</th>
            <th>Username</th>
            <th>Email</th>
            <th>Role</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.id}</td>
              <td>{u.username}</td>
              <td>{u.email}</td>
              <td>
                <span className={`badge bg-${u.role === "ADMIN" ? "danger" : "secondary"}`}>
                  {u.role}
                </span>
              </td>
              <td>
                <button
                  className="btn btn-sm btn-outline-primary me-2"
                  onClick={() => handleRoleChange(u.id, u.role)}
                >
                  Toggle Role
                </button>
                <button
                  className="btn btn-sm btn-outline-danger"
                  onClick={() => handleDeleteUser(u.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
          {users.length === 0 && (
            <tr>
              <td colSpan="5" className="text-center">No users found.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
