
import { useEffect, useState } from "react";
import {
  Users,
  Building2,
  GraduationCap,
  BookOpen,
  CalendarCheck,
  FileText,
  ClipboardList
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

import API from "../api";
import StatCard from "../components/StatCard";

function Dashboard() {
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(true);

  const today = (() => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  })();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const results = await Promise.allSettled([
          API.get("/students"),
          API.get(`/admin/attendance?date=${today}`),
          API.get("/admin/marks")
        ]);

        if (results[0].status === "fulfilled") {
          setStudents(results[0].value.data);
        }

        if (results[1].status === "fulfilled") {
          setAttendance(results[1].value.data);
        }

        if (results[2].status === "fulfilled") {
          setMarks(results[2].value.data);
        }

        results.forEach((result, index) => {
          if (result.status === "rejected") {
            console.error(`Dashboard API ${index + 1} error:`, result.reason);
          }
        });
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const departments = Object.entries(
    students.reduce((acc, student) => {
      const department = student.department || "Other";
      acc[department] = (acc[department] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, total]) => ({ name, total }));

  const semesters = Object.entries(
    students.reduce((acc, student) => {
      const semester = student.semester || "Other";
      acc[semester] = (acc[semester] || 0) + 1;
      return acc;
    }, {})
  )
    .map(([semester, total]) => ({
      semester: semester === "Other" ? semester : `Sem ${semester}`,
      total
    }))
    .sort(
      (a, b) =>
        Number(a.semester.replace("Sem ", "")) -
        Number(b.semester.replace("Sem ", ""))
    );

  const presentCount = attendance.filter(
    (item) => item.status === "PRESENT"
  ).length;

  const absentCount = attendance.filter(
    (item) => item.status === "ABSENT"
  ).length;

  const attendancePercentage =
    attendance.length > 0
      ? ((presentCount / attendance.length) * 100).toFixed(1)
      : "0.0";

  const latestStudents = [...students]
    .sort((a, b) => Number(b.id) - Number(a.id))
    .slice(0, 5);

  const chartColors = [
    "#4f46e5",
    "#06b6d4",
    "#f59e0b",
    "#10b981",
    "#ec4899",
    "#8b5cf6"
  ];

  if (loading) {
    return <div className="content-area">Loading dashboard...</div>;
  }

  return (
    <div className="content-area">

      {/* Welcome Section */}
      <div className="welcome-section">
        <div>
          <h1>Dashboard Overview</h1>
          <p>Here's what's happening in your institution.</p>
        </div>
      </div>

      {/* Main Statistics */}
      <div className="stats-grid">
        <StatCard
          title="Total Students"
          value={students.length}
          subtitle="Registered students"
          icon={Users}
          color="purple"
        />

        <StatCard
          title="Departments"
          value={departments.length}
          subtitle="Active departments"
          icon={Building2}
          color="blue"
        />

        <StatCard
          title="Semesters"
          value={new Set(students.map((s) => s.semester)).size}
          subtitle="Semesters represented"
          icon={GraduationCap}
          color="orange"
        />

        <StatCard
          title="Student Records"
          value={students.length}
          subtitle="Available records"
          icon={BookOpen}
          color="green"
        />
      </div>

      {/* Academic Statistics */}
      <div className="stats-grid">
        <StatCard
          title="Present Today"
          value={presentCount}
          subtitle={`Attendance for ${today}`}
          icon={CalendarCheck}
          color="green"
        />

        <StatCard
          title="Absent Today"
          value={absentCount}
          subtitle="Today's absent students"
          icon={Users}
          color="orange"
        />

        <StatCard
          title="Attendance Rate"
          value={`${attendancePercentage}%`}
          subtitle="Based on today's marked records"
          icon={GraduationCap}
          color="blue"
        />

        <StatCard
          title="Marks Records"
          value={marks.length}
          subtitle="Total assessment records"
          icon={FileText}
          color="purple"
        />
      </div>

      {/* Charts */}
      <div className="charts-grid">

        <div className="chart-card">
          <div className="chart-heading">
            <h3>Students by Department</h3>
            <p>Department-wise student distribution</p>
          </div>

          {departments.length === 0 ? (
            <p className="empty-chart">No student data available.</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={departments}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar
                  dataKey="total"
                  fill="#4f46e5"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="chart-card">
          <div className="chart-heading">
            <h3>Semester Distribution</h3>
            <p>Students by semester</p>
          </div>

          {semesters.length === 0 ? (
            <p className="empty-chart">No student data available.</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={semesters}
                  dataKey="total"
                  nameKey="semester"
                  cx="50%"
                  cy="45%"
                  outerRadius={95}
                  label
                >
                  {semesters.map((entry, index) => (
                    <Cell
                      key={entry.semester}
                      fill={chartColors[index % chartColors.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

      </div>

      {/* Dashboard Bottom Sections */}
      <div className="dashboard-bottom-grid">

        {/* Recently Added Students */}
        <div className="recent-card dashboard-bottom-card">
          <div className="dashboard-section-heading">
            <div>
              <h3>Recently Added Students</h3>
              <p>Latest student registrations</p>
            </div>
            <Users size={21} />
          </div>

          {latestStudents.length === 0 ? (
            <p className="dashboard-empty">No students registered yet.</p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>USN</th>
                    <th>Department</th>
                    <th>Semester</th>
                  </tr>
                </thead>

                <tbody>
                  {latestStudents.map((student) => (
                    <tr key={student.id}>
                      <td>{student.name}</td>
                      <td>{student.usn}</td>
                      <td>{student.department}</td>
                      <td>{student.semester}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Today's Attendance */}
        <div className="recent-card dashboard-bottom-card">
          <div className="dashboard-section-heading">
            <div>
              <h3>Today's Attendance</h3>
              <p>Student attendance overview</p>
            </div>
            <ClipboardList size={21} />
          </div>

          {attendance.length === 0 ? (
            <p className="dashboard-empty">
              No attendance records marked today.
            </p>
          ) : (
            <div className="attendance-activity-list">
              {attendance.slice(0, 6).map((item, index) => (
                <div
                  className="attendance-activity-item"
                  key={item.id || index}
                >
                  <div className="activity-student">
                    <div className="activity-avatar">
                      {(item.student?.name || "S").charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <strong>
                        {item.student?.name || "Student"}
                      </strong>
                      <small>
                        {item.student?.usn || "Attendance record"}
                      </small>
                    </div>
                  </div>

                  <span
                    className={`attendance-status ${
                      item.status === "PRESENT" ? "status-present" : "status-absent"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Marks Summary */}
      <div className="recent-card dashboard-marks-summary">
        <div className="dashboard-section-heading">
          <div>
            <h3>Recent Assessment Records</h3>
            <p>Latest marks entered by the administrator</p>
          </div>
          <FileText size={21} />
        </div>

        {marks.length === 0 ? (
          <p className="dashboard-empty">No assessment records available.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Assessment</th>
                  <th>Marks Obtained</th>
                  <th>Maximum Marks</th>
                  <th>Exam Date</th>
                </tr>
              </thead>

              <tbody>
                {marks.slice(0, 5).map((mark, index) => (
                  <tr key={mark.id || index}>
                    <td>{mark.subject}</td>
                    <td>{mark.assessmentType}</td>
                    <td>{mark.marksObtained}</td>
                    <td>{mark.maxMarks}</td>
                    <td>{mark.examDate || "-"}</td>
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

export default Dashboard;
