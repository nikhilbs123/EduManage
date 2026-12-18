
import { useEffect, useState } from "react";
import { CalendarDays, ClipboardCheck, Users } from "lucide-react";
import api from "../api";

function getLocalDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function Attendance() {
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [date, setDate] = useState(getLocalDate());
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);

  // Fetch students once
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await api.get("/students");
        setStudents(response.data);
      } catch (error) {
        console.error("Error fetching students:", error);
      }
    };

    fetchStudents();
  }, []);

  // Fetch attendance whenever the selected date changes
  useEffect(() => {
    const fetchAttendance = async () => {
      setLoading(true);
      setMessage("");

      try {
        const response = await api.get(
          `/admin/attendance?date=${date}`
        );

        const records = {};

        response.data.forEach((item) => {
          if (item.student?.id) {
            records[item.student.id] = item.status;
          }
        });

        setAttendance(records);
      } catch (error) {
        console.error("Error fetching attendance:", error);
        setAttendance({});
        setMessage("Unable to load attendance records.");
        setMessageType("error");
      } finally {
        setLoading(false);
      }
    };

    fetchAttendance();
  }, [date]);

  const handleStatusChange = (studentId, status) => {
    setAttendance((previous) => ({
      ...previous,
      [studentId]: status,
    }));

    setMessage("");
  };

  const saveAttendance = async (studentId) => {
    if (!attendance[studentId]) return;

    setSavingId(studentId);
    setMessage("");

    try {
      await api.post("/admin/attendance", {
        studentId,
        attendanceDate: date,
        status: attendance[studentId],
      });

      setMessage("Attendance saved successfully!");
      setMessageType("success");
    } catch (error) {
      console.error("Error saving attendance:", error);
      setMessage("Failed to save attendance. Please try again.");
      setMessageType("error");
    } finally {
      setSavingId(null);
    }
  };

  const presentCount = Object.values(attendance).filter(
    (status) => status === "PRESENT"
  ).length;

  const absentCount = Object.values(attendance).filter(
    (status) => status === "ABSENT"
  ).length;

  return (
    <div className="page-container attendance-page">

      {/* Page Heading */}
      <div className="attendance-page-heading">
        <div>
          <h2>Attendance Management</h2>
          <p>Manage and track student attendance records.</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="attendance-summary">

        <div className="attendance-summary-card">
          <div className="attendance-summary-icon total-icon">
            <Users size={22} />
          </div>
          <div>
            <span>Total Students</span>
            <h3>{students.length}</h3>
          </div>
        </div>

        <div className="attendance-summary-card">
          <div className="attendance-summary-icon present-icon">
            <ClipboardCheck size={22} />
          </div>
          <div>
            <span>Present</span>
            <h3>{presentCount}</h3>
          </div>
        </div>

        <div className="attendance-summary-card">
          <div className="attendance-summary-icon absent-icon">
            <Users size={22} />
          </div>
          <div>
            <span>Absent</span>
            <h3>{absentCount}</h3>
          </div>
        </div>

      </div>

      {/* Attendance Table Card */}
      <div className="attendance-table-card">

        <div className="attendance-toolbar">
          <div>
            <h3>Student Attendance</h3>
            <p>Select attendance status for each student.</p>
          </div>

          <div className="attendance-date-field">
            <CalendarDays size={18} />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
        </div>

        {/* Message */}
        {message && (
          <div className={`attendance-message ${messageType}`}>
            {message}
          </div>
        )}

        {loading ? (
          <div className="attendance-loading">
            Loading attendance records...
          </div>
        ) : students.length === 0 ? (
          <div className="attendance-loading">
            No students registered yet.
          </div>
        ) : (
          <div className="table-wrapper attendance-table-wrapper">
            <table className="attendance-table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>USN</th>
                  <th>Attendance Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {students.map((student) => (
                  <tr key={student.id}>
                    <td>
                      <div className="attendance-student-name">
                        <div className="attendance-student-avatar">
                          {student.name?.charAt(0).toUpperCase()}
                        </div>
                        <strong>{student.name}</strong>
                      </div>
                    </td>

                    <td>{student.usn}</td>

                    <td>
                      <select
                        className={`attendance-select ${
                          attendance[student.id] === "PRESENT"
                            ? "selected-present"
                            : attendance[student.id] === "ABSENT"
                            ? "selected-absent"
                            : ""
                        }`}
                        value={attendance[student.id] || ""}
                        onChange={(e) =>
                          handleStatusChange(student.id, e.target.value)
                        }
                      >
                        <option value="">Select Status</option>
                        <option value="PRESENT">Present</option>
                        <option value="ABSENT">Absent</option>
                      </select>
                    </td>

                    <td>
                      <button
                        className="attendance-save-button"
                        onClick={() => saveAttendance(student.id)}
                        disabled={
                          !attendance[student.id] ||
                          savingId === student.id
                        }
                      >
                        {savingId === student.id ? "Saving..." : "Save"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  );
}

export default Attendance;
