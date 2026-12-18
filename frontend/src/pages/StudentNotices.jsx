
import { useEffect, useState } from "react";
import api from "../api";

function StudentNotices() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchNotices();
  }, []);

  const fetchNotices = async () => {
    try {
      const response = await api.get(
        "/student/notices"
      );

      setNotices(response.data);
    } catch (err) {
      setError("Unable to load notices.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p>Loading notices...</p>;

  if (error) return <p>{error}</p>;

  return (
    <div className="student-notices">
      <h2>Notice Board</h2>
      <p>Latest college announcements and updates.</p>

      <div className="student-notices-list">
        {notices.map((notice) => (
          <div className="student-notice-card" key={notice.id}>
            <h3>{notice.title}</h3>

            <p>{notice.description}</p>

            <small>
              Published: {notice.noticeDate || "-"}
            </small>
          </div>
        ))}

        {notices.length === 0 && (
          <p>No announcements available.</p>
        )}
      </div>
    </div>
  );
}

export default StudentNotices;
