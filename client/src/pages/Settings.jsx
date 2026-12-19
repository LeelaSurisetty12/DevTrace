
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserCircle, Mail, Shield, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";

const Settings = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(user);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch logged-in user's profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await API.get("/users/profile");
        setProfile(response.data.user);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // Logout
  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  if (loading) {
    return <p>Loading settings...</p>;
  }

  return (
    <div className="settings-page">

      <div className="page-heading">
        <div>
          <h1>Settings</h1>
          <p>Manage your account information.</p>
        </div>
      </div>

      {error && (
        <p className="dashboard-error">{error}</p>
      )}

      <div className="settings-card">

        <div className="settings-card-heading">
          <UserCircle size={24} />
          <div>
            <h2>Profile Information</h2>
            <p>Your DevTrace account details</p>
          </div>
        </div>

        <div className="profile-detail">
          <Mail size={19} />
          <div>
            <small>Name</small>
            <strong>{profile?.name || "Not available"}</strong>
          </div>
        </div>

        <div className="profile-detail">
          <Mail size={19} />
          <div>
            <small>Email</small>
            <strong>{profile?.email || "Not available"}</strong>
          </div>
        </div>

        <div className="profile-detail">
          <Shield size={19} />
          <div>
            <small>Account Role</small>
            <strong>{profile?.role || "Developer"}</strong>
          </div>
        </div>

      </div>

      <div className="settings-card logout-card">
        <div>
          <h2>Sign Out</h2>
          <p>Log out of your DevTrace account.</p>
        </div>

        <button
          type="button"
          className="logout-button"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>

    </div>
  );
};

export default Settings;
