import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api";

export default function Departments() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    API.get("/students")
      .then(({ data }) => setStudents(data))
      .catch(() => setError("Could not load departments."))
      .finally(() => setLoading(false));
  }, []);
  const departments = new Map();
  students.forEach(student => {
    const name = student.department;
    if (!departments.has(name)) departments.set(name, { count: 0, semesters: new Set() });
    const entry = departments.get(name);
    entry.count++;
    entry.semesters.add(student.semester);
  });
  return (
    <div className="content-area">
      <div className="page-toolbar">
        <div><h1>Departments</h1><p>Department overview based on registered students.</p></div>
        <Link className="primary-button" to="/students">Manage Students</Link>
      </div>
      <div className="student-table-card">
        <div className="table-card-heading"><h3>Department Summary</h3><p>{departments.size} departments · {students.length} students</p></div>
        {loading ? <p>Loading departments...</p> : error ? <p role="alert">{error}</p> :
          departments.size === 0 ? <p>No departments yet. Add a student to get started.</p> :
          <div className="table-wrapper"><table>
            <thead><tr><th>Department</th><th>Students</th><th>Active Semesters</th></tr></thead>
            <tbody>{[...departments.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([name, entry]) =>
              <tr key={name}><td>{name}</td><td>{entry.count}</td><td>{[...entry.semesters].sort((a,b) => a-b).join(", ")}</td></tr>
            )}</tbody>
          </table></div>}
      </div>
    </div>
  );
}
