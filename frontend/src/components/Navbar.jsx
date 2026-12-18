
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Bell, LogOut, X, CalendarDays } from "lucide-react";
import API from "../api";

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);

  const pageTitles = {
    "/": "Dashboard",
    "/students": "Student Management",
    "/attendance": "Attendance",
    "/departments": "Departments",
    "/marks": "Marks & Results",
    "/notices": "Notice Board",
    "/settings": "Settings",
  };

  const pageTitle = pageTitles[location.pathname] || "Dashboard";

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("email");
    navigate("/login");
  };

  useEffect(() => {
    

    const fetchNotifications = async () => {
      setLoadingNotifications(true);

      try {
        const response = await API.get(
          "/admin/notices"
        );

        setNotifications(
          Array.isArray(response.data) ? response.data : []
        );
      } catch (error) {
        console.error("Failed to load notifications:", error);
        setNotifications([]);
      } finally {
        setLoadingNotifications(false);
      }
    };

    fetchNotifications();
  }, [showNotifications]);

  const formatDate = (date) => {
    if (!date) return "";
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <header className="navbar">
      <div>
        <h2>{pageTitle}</h2>
        <p>Welcome to your student management portal</p>
      </div>

      <div className="navbar-right">
        <div className="notification-wrapper">
          <button
            className={`icon-button ${showNotifications ? "active" : ""}`}
            aria-label="Notifications"
            aria-expanded={showNotifications}
            onClick={() => setShowNotifications(!showNotifications)}
          >
            <Bell size={20} />
            {notifications.length > 0 && (
              <span className="notification-dot"></span>
            )}
          </button>

          {showNotifications && (
            <div className="notification-dropdown">
              <div className="notification-header">
                <div>
                  <strong>Notifications</strong>
                  <small>Latest announcements</small>
                </div>

                <button
                  className="notification-close"
                  onClick={() => setShowNotifications(false)}
                  aria-label="Close notifications"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="notification-list">
                {loadingNotifications ? (
                  <p className="notification-empty">
                    Loading notifications...
                  </p>
                ) : notifications.length === 0 ? (
                  <p className="notification-empty">
                    No notifications available.
                  </p>
                ) : (
                  notifications.slice(0, 5).map((notice) => (
                    <div className="notification-item" key={notice.id}>
                      <div className="notification-icon">
                        <Bell size={17} />
                      </div>

                      <div className="notification-content">
                        <strong>{notice.title}</strong>
                        <p>{notice.description}</p>
                        <small>
                          <CalendarDays size={13} />
                          {formatDate(notice.noticeDate)}
                        </small>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <button
                className="view-all-notifications"
                onClick={() => {
                  setShowNotifications(false);
                  navigate("/notices");
                }}
              >
                View all notices
              </button>
            </div>
          )}
        </div>

        <div className="profile">
          <div className="avatar">A</div>
          <div>
            <strong>Admin</strong>
            <small>{localStorage.getItem("email")}</small>
          </div>
        </div>

        <button
          className="logout-button"
          onClick={logout}
          title="Logout"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </header>
  );
}

export default Navbar;
