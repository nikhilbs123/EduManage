
import { useEffect, useState } from "react";
import api from "../api";

function StudentResults() {
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchMyMarks();
  }, []);

  const fetchMyMarks = async () => {
    try {
      const response = await api.get(
        "/student/marks"
      );
      setMarks(response.data);
    } catch (err) {
      setError("Unable to load your results.");
    } finally {
      setLoading(false);
    }
  };

  const totalObtained = marks.reduce(
    (sum, item) => sum + item.marksObtained,
    0
  );

  const totalMaximum = marks.reduce(
    (sum, item) => sum + item.maxMarks,
    0
  );

  const overallPercentage =
    totalMaximum > 0
      ? (totalObtained / totalMaximum) * 100
      : 0;

  if (loading) return <p>Loading results...</p>;

  if (error) return <p>{error}</p>;

  return (
    <div className="student-results">
      <h2>My Results</h2>
      <p>View your examination performance.</p>

      <div className="result-summary">
        <div>
          <h3>{marks.length}</h3>
          <p>Total Assessments</p>
        </div>

        <div>
          <h3>{totalObtained} / {totalMaximum}</h3>
          <p>Total Marks</p>
        </div>

        <div>
          <h3>{overallPercentage.toFixed(2)}%</h3>
          <p>Overall Percentage</p>
        </div>
      </div>

      <h3>Subject-wise Results</h3>

      <table>
        <thead>
          <tr>
            <th>Subject</th>
            <th>Assessment</th>
            <th>Obtained</th>
            <th>Maximum</th>
            <th>Percentage</th>
            <th>Exam Date</th>
          </tr>
        </thead>

        <tbody>
          {marks.map((item) => (
            <tr key={item.id}>
              <td>{item.subject}</td>
              <td>{item.assessmentType}</td>
              <td>{item.marksObtained}</td>
              <td>{item.maxMarks}</td>
              <td>{item.percentage.toFixed(2)}%</td>
              <td>{item.examDate || "-"}</td>
            </tr>
          ))}

          {marks.length === 0 && (
            <tr>
              <td colSpan="6">No results available yet.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default StudentResults;
