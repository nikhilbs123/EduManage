
import { useEffect, useState } from "react";
import {
  Megaphone,
  CalendarDays,
  FileText,
  Trash2,
  PlusCircle
} from "lucide-react";
import api from "../api";

function getLocalDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function Notices() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    noticeDate: getLocalDate(),
  });

  useEffect(() => {
    fetchNotices();
  }, []);

  const fetchNotices = async () => {
    try {
      const response = await api.get(
        "/admin/notices"
      );
      setNotices(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error fetching notices:", error);
      setMessage("Failed to load notices.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setPublishing(true);

    try {
      await api.post(
        "/admin/notices",
        form
      );

      setMessage("Notice published successfully!");
      setMessageType("success");

      setForm({
        title: "",
        description: "",
        noticeDate: getLocalDate(),
      });

      await fetchNotices();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to publish notice."
      );
      setMessageType("error");
    } finally {
      setPublishing(false);
    }
  };

  const deleteNotice = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this notice?"
    );

    if (!confirmDelete) return;

    setDeletingId(id);
    setMessage("");

    try {
      await api.delete(
        `/admin/notices/${id}`
      );

      setNotices((previous) =>
        previous.filter((notice) => notice.id !== id)
      );

      setMessage("Notice deleted successfully!");
      setMessageType("success");
    } catch (error) {
      console.error("Error deleting notice:", error);
      setMessage("Failed to delete notice.");
      setMessageType("error");
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="page-container notice-management-page">

      {/* Page Heading */}
      <div className="notice-page-heading">
        <div>
          <h2>Notice Board Management</h2>
          <p>Create and manage college announcements.</p>
        </div>
      </div>

      {/* Summary */}
      <div className="notice-summary">
        <div className="notice-summary-icon">
          <Megaphone size={23} />
        </div>
        <div>
          <span>Published Notices</span>
          <h3>{notices.length}</h3>
        </div>
      </div>

      {/* Create Notice */}
      <div className="notice-entry-card">
        <div className="notice-section-heading">
          <div>
            <h3>
              <PlusCircle size={20} />
              Create New Notice
            </h3>
            <p>Share important announcements with students.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="notice-entry-form">

          <div className="notice-form-field">
            <label>Notice Title</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Enter notice title"
              maxLength={150}
              required
            />
          </div>

          <div className="notice-form-field">
            <label>Notice Date</label>
            <div className="notice-date-input">
              <CalendarDays size={17} />
              <input
                type="date"
                name="noticeDate"
                value={form.noticeDate}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="notice-form-field notice-description-field">
            <label>Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Enter complete notice details..."
              rows="5"
              required
            />
          </div>

          <div className="notice-form-actions">
            <button
              type="submit"
              className="notice-publish-button"
              disabled={publishing}
            >
              <Megaphone size={17} />
              {publishing ? "Publishing..." : "Publish Notice"}
            </button>
          </div>

        </form>

        {message && (
          <div className={`notice-message ${messageType}`}>
            {message}
          </div>
        )}
      </div>

      {/* Published Notices */}
      <div className="notice-published-section">

        <div className="notice-section-heading">
          <div>
            <h3>
              <FileText size={20} />
              Published Notices
            </h3>
            <p>All announcements published by the administrator.</p>
          </div>

          <span className="notice-count">
            {notices.length} Notices
          </span>
        </div>

        {loading ? (
          <div className="notice-empty">
            Loading published notices...
          </div>
        ) : notices.length === 0 ? (
          <div className="notice-empty">
            <Megaphone size={35} />
            <h3>No notices published yet</h3>
            <p>Create your first notice using the form above.</p>
          </div>
        ) : (
          <div className="notice-management-list">
            {[...notices]
              .sort((a, b) => {
                return new Date(b.noticeDate) - new Date(a.noticeDate);
              })
              .map((notice) => (
                <div
                  className="managed-notice-card"
                  key={notice.id}
                >
                  <div className="managed-notice-icon">
                    <Megaphone size={21} />
                  </div>

                  <div className="managed-notice-content">
                    <div className="managed-notice-title-row">
                      <h3>{notice.title}</h3>
                      <span className="notice-published-label">
                        Published
                      </span>
                    </div>

                    <p>{notice.description}</p>

                    <small>
                      <CalendarDays size={14} />
                      {formatDate(notice.noticeDate)}
                    </small>
                  </div>

                  <button
                    type="button"
                    className="notice-delete-button"
                    onClick={() => deleteNotice(notice.id)}
                    disabled={deletingId === notice.id}
                    title="Delete notice"
                  >
                    <Trash2 size={17} />
                    {deletingId === notice.id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              ))}
          </div>
        )}
      </div>

    </div>
  );
}

export default Notices;
