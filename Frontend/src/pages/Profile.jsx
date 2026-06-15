import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { formatDate, initials } from "../utils/format.js";

export function Profile() {
  const { user, fetchProfile } = useAuth();
  const [profile, setProfile] = useState(user);
  const [loading, setLoading] = useState(!user);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!profile) setLoading(true);
      try {
        const data = await fetchProfile();
        if (!cancelled) setProfile(data);
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Failed to load profile");
          setProfile(user);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchProfile]);

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status" />
      </div>
    );
  }

  const display = profile || user || {};
  const name = display.username || display.name || "User";

  return (
    <div className="container py-5">
      {error && <div className="alert alert-warning">{error}</div>}
      <div className="row justify-content-center">
        <div className="col-md-8">
          <div className="discussion-card text-center">
            <div className="profile-avatar mx-auto mb-3">{initials(name)}</div>
            <h3>{name}</h3>
            <p className="text-muted">{display.email || ""}</p>
            <hr />
            <div className="row text-start">
              <div className="col-sm-6 mb-3">
                <strong>Member since</strong>
                <br />
                <span className="text-muted">
                  {formatDate(display.createdAt) || "—"}
                </span>
              </div>
              <div className="col-sm-6 mb-3">
                <strong>Posts</strong>
                <br />
                <span className="text-muted">{display.postCount ?? 0}</span>
              </div>
            </div>
            <Link to="/create" className="btn btn-primary mt-2">
              Create a Discussion
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
