
import { useEffect, useState } from "react";
import {
  FileText,
  Users,
  TrendingUp,
  CalendarDays
} from "lucide-react";
import api from "../api";

function getLocalDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function Marks() {
  const [students, setStudents] = useState([]);
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    studentId: "",
    subject: "",
    assessmentType: "IA1",
    maxMarks: "20",
    marksObtained: "",
    examDate: getLocalDate(),
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);

      try {
        const [studentsResponse, marksResponse] = await Promise.all([
          api.get("/students"),
          api.get("/admin/marks")
        ]);

        setStudents(studentsResponse.data);
        setMarks(marksResponse.data);
      } catch (error) {
        console.error("Error loading marks page:", error);
        setMessage("Unable to load students or marks records.");
        setMessageType("error");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
  };

  const fetchMarks = async () => {
    try {
      const response = await api.get(
        "/admin/marks"
      );
      setMarks(response.data);
    } catch (error) {
      console.error("Error refreshing marks:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    const obtained = Number(form.marksObtained);
    const maximum = Number(form.maxMarks);

    if (obtained < 0 || maximum <= 0 || obtained > maximum) {
      setMessage("Please enter valid marks. Obtained marks cannot exceed maximum marks.");
      setMessageType("error");
      return;
    }

    setSaving(true);

    try {
      await api.post(
        "/admin/marks",
        {
          ...form,
          studentId: Number(form.studentId),
          maxMarks: maximum,
          marksObtained: obtained,
        }
      );

      setMessage("Marks saved successfully!");
      setMessageType("success");

      setForm((previous) => ({
        ...previous,
        marksObtained: "",
      }));

      await fetchMarks();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to save marks. Please try again."
      );
      setMessageType("error");
    } finally {
      setSaving(false);
    }
  };

  const averagePercentage =
    marks.length > 0
      ? (
          marks.reduce(
            (total, item) => total + Number(item.percentage || 0),
            0
          ) / marks.length
        ).toFixed(1)
      : "0.0";

  const formatAssessment = (type) => {
    const labels = {
      IA1: "IA 1",
      IA2: "IA 2",
      IA3: "IA 3",
      SEMESTER_EXAM: "Semester Exam",
    };

    return labels[type] || type;
  };

  return (
    <div className="page-container marks-page">

      {/* Page Heading */}
      <div className="marks-page-heading">
        <div>
          <h2>Marks Management</h2>
          <p>Add, manage and review student examination marks.</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="marks-summary">

        <div className="marks-summary-card">
          <div className="marks-summary-icon marks-purple">
            <FileText size={22} />
          </div>
          <div>
            <span>Total Records</span>
            <h3>{marks.length}</h3>
          </div>
        </div>

        <div className="marks-summary-card">
          <div className="marks-summary-icon marks-blue">
            <Users size={22} />
          </div>
          <div>
            <span>Students</span>
            <h3>{students.length}</h3>
          </div>
        </div>

        <div className="marks-summary-card">
          <div className="marks-summary-icon marks-green">
            <TrendingUp size={22} />
          </div>
          <div>
            <span>Average Percentage</span>
            <h3>{averagePercentage}%</h3>
          </div>
        </div>

      </div>

      {/* Add Marks Form */}
      <div className="marks-entry-card">
        <div className="marks-section-heading">
          <div>
            <h3>Add Student Marks</h3>
            <p>Enter the assessment details below.</p>
          </div>
          <FileText size={22} />
        </div>

        <form onSubmit={handleSubmit} className="marks-entry-form">

          <div className="marks-form-field">
            <label>Student</label>
            <select
              name="studentId"
              value={form.studentId}
              onChange={handleChange}
              required
            >
              <option value="">Select Student</option>
              {students.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.name} - {student.usn}
                </option>
              ))}
            </select>
          </div>

          <div className="marks-form-field">
            <label>Subject</label>
            <input
              type="text"
              name="subject"
              value={form.subject}
              onChange={handleChange}
              placeholder="Enter subject name"
              required
            />
          </div>

          <div className="marks-form-field">
            <label>Assessment Type</label>
            <select
              name="assessmentType"
              value={form.assessmentType}
              onChange={handleChange}
            >
              <option value="IA1">IA 1</option>
              <option value="IA2">IA 2</option>
              <option value="IA3">IA 3</option>
              <option value="SEMESTER_EXAM">Semester Exam</option>
            </select>
          </div>

          <div className="marks-form-field">
            <label>Maximum Marks</label>
            <input
              type="number"
              name="maxMarks"
              min="1"
              value={form.maxMarks}
              onChange={handleChange}
              required
            />
          </div>

          <div className="marks-form-field">
            <label>Marks Obtained</label>
            <input
              type="number"
              name="marksObtained"
              min="0"
              max={form.maxMarks}
              step="0.01"
              value={form.marksObtained}
              onChange={handleChange}
              placeholder="Enter obtained marks"
              required
            />
          </div>

          <div className="marks-form-field">
            <label>Exam Date</label>
            <div className="marks-date-input">
              <CalendarDays size={17} />
              <input
                type="date"
                name="examDate"
                value={form.examDate}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="marks-form-actions">
            <button
              type="submit"
              className="marks-submit-button"
              disabled={saving || students.length === 0}
            >
              {saving ? "Saving Marks..." : "Save Marks"}
            </button>
          </div>

        </form>

        {message && (
          <div className={`marks-message ${messageType}`}>
            {message}
          </div>
        )}
      </div>

      {/* Marks Records */}
      <div className="marks-records-card">

        <div className="marks-section-heading">
          <div>
            <h3>Student Marks Records</h3>
            <p>View all recorded student assessment marks.</p>
          </div>
          <FileText size={22} />
        </div>

        {loading ? (
          <div className="marks-empty">
            Loading marks records...
          </div>
        ) : marks.length === 0 ? (
          <div className="marks-empty">
            No marks records found.
          </div>
        ) : (
          <div className="table-wrapper marks-table-wrapper">
            <table className="marks-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>USN</th>
                  <th>Subject</th>
                  <th>Assessment</th>
                  <th>Obtained</th>
                  <th>Maximum</th>
                  <th>Percentage</th>
                </tr>
              </thead>

              <tbody>
                {marks.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.studentName}</strong>
                    </td>
                    <td>{item.usn}</td>
                    <td>{item.subject}</td>
                    <td>
                      <span className="assessment-badge">
                        {formatAssessment(item.assessmentType)}
                      </span>
                    </td>
                    <td>{item.marksObtained}</td>
                    <td>{item.maxMarks}</td>
                    <td>
                      <strong className="marks-percentage">
                        {Number(item.percentage || 0).toFixed(2)}%
                      </strong>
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

export default Marks;
