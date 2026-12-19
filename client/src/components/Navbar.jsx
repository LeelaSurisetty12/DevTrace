
import { useEffect, useState } from "react";
import {
  Bell,
  Search,
  UserCircle,
  CheckCheck
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import "./Navbar.css";

const Navbar = () => {
  const { user } = useAuth();

  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [loading, setLoading] = useState(false);

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await api.get("/notifications");
      setNotifications(response.data.notifications || []);
    } catch (error) {
      console.error(
        "Failed to fetch notifications:",
        error.response?.data?.message || error.message
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      return;
    }

    fetchNotifications();

    const interval = setInterval(fetchNotifications, 30000);

    return () => clearInterval(interval);
  }, [user?._id]);

  const handleMarkAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);

      setNotifications((previous) =>
        previous.map((notification) =>
          notification._id === id
            ? { ...notification, isRead: true }
            : notification
        )
      );
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await api.put("/notifications/read-all");

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          isRead: true
        }))
      );
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
    }
  };

  return (
    <header className="navbar">
      <div>
        <h3>Workspace</h3>
        <p>Manage your development workflow</p>
      </div>

      <div className="navbar-actions">
        <button className="icon-button" aria-label="Search">
          <Search size={19} />
        </button>

        <div className="notification-wrapper">
          <button
            className="icon-button notification-button"
            aria-label="Notifications"
            onClick={() => {
              setShowNotifications(!showNotifications);

              if (!showNotifications) {
                fetchNotifications();
              }
            }}
          >
            <Bell size={19} />

            {unreadCount > 0 && (
              <span className="notification-badge">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="notification-dropdown">
              <div className="notification-header">
                <h3>Notifications</h3>

                {unreadCount > 0 && (
                  <button
                    className="mark-all-button"
                    onClick={handleMarkAllAsRead}
                  >
                    <CheckCheck size={15} />
                    Mark all read
                  </button>
                )}
              </div>

              <div className="notification-list">
                {loading ? (
                  <p className="notification-empty">
                    Loading notifications...
                  </p>
                ) : notifications.length === 0 ? (
                  <p className="notification-empty">
                    No notifications yet.
                  </p>
                ) : (
                  notifications.map((notification) => (
                    <div
                      key={notification._id}
                      className={`notification-item ${
                        !notification.isRead ? "unread" : ""
                      }`}
                      onClick={() =>
                        !notification.isRead &&
                        handleMarkAsRead(notification._id)
                      }
                    >
                      <div className="notification-content">
                        <p>{notification.message}</p>

                        <span>
                          {notification.sender?.name || "DevTrace"} ·{" "}
                          {new Date(
                            notification.createdAt
                          ).toLocaleString()}
                        </span>
                      </div>

                      {!notification.isRead && (
                        <span className="unread-dot"></span>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="user-profile">
          <UserCircle size={27} />
          <span>{user?.name || "User"}</span>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
