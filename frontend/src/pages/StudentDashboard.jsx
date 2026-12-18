
import { useEffect, useState } from "react";
import API from "../api";
import { useNavigate, Link } from "react-router-dom";
import {
  GraduationCap,
  LayoutDashboard,
  User,
  Mail,
  BookOpen,
  Building2,
  LogOut,
  FileText,
  Megaphone,
  CalendarCheck,
  TrendingUp
} from "lucide-react";

import "./StudentDashboard.css";


function StudentDashboard() {
  const [student, setStudent] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [marks, setMarks] = useState([]);
  const [notices, setNotices] = useState([]);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const results = await Promise.allSettled([
          API.get("/student/me"),
          API.get("/student/attendance"),
          API.get("/student/marks"),
          API.get("/student/notices")
        ]);

        if (results[0].status === "fulfilled") {
          setStudent(results[0].value.data);
        } else {
          throw new Error("Unable to load student profile.");
        }

        if (results[1].status === "fulfilled") {
          setAttendance(results[1].value.data);
        }

        if (results[2].status === "fulfilled") {
          setMarks(results[2].value.data);
        }

        if (results[3].status === "fulfilled") {
          setNotices(results[3].value.data);
        }

      } catch (err) {
        console.error("Dashboard error:", err);
        setError("Unable to load student dashboard.");
      }
    };

    fetchDashboardData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("email");
    navigate("/login");
  };

  // Attendance calculations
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

  // Marks calculations
  const totalObtained = marks.reduce(
    (sum, item) => sum + Number(item.marksObtained || 0),
    0
  );

  const totalMaximum = marks.reduce(
    (sum, item) => sum + Number(item.maxMarks || 0),
    0
  );

  const overallPercentage =
    totalMaximum > 0
      ? ((totalObtained / totalMaximum) * 100).toFixed(2)
      : "0.00";

  if (error) {
    return <div className="student-error">{error}</div>;
  }

  if (!student) {
    return <div className="student-loading">Loading dashboard...</div>;
  }

  return (
    <div className="student-app">

      {/* Sidebar */}
      <aside className="student-sidebar">

        <div className="student-brand">
          <GraduationCap size={30} />
          <h2>Student Portal</h2>
        </div>

        <div className="student-menu">
          <p className="menu-heading">MENU</p>

          <Link to="/student" className="student-menu-item active">
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </Link>

          <Link to="/student/results" className="student-menu-item">
            <FileText size={19} />
            <span>Results</span>
          </Link>

          <Link to="/student/notices" className="student-menu-item">
            <Megaphone size={19} />
            <span>Notice Board</span>
          </Link>
        </div>

        <button className="student-logout" onClick={handleLogout}>
          <LogOut size={19} />
          Logout
        </button>

      </aside>

      {/* Main Content */}
      <main className="student-main">

        <header className="student-navbar">
          <div>
            <h2>Dashboard</h2>
            <p>Welcome to your student portal</p>
          </div>

          <div className="student-user">
            <div className="student-avatar">
              {student.name.charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{student.name}</strong>
              <span>Student</span>
            </div>
          </div>
        </header>

        <section className="student-content">

          {/* Welcome */}
          <div className="student-welcome">
            <div>
              <h1>Hello, {student.name}!</h1>
              <p>Here is an overview of your academic performance.</p>
            </div>

            <GraduationCap size={65} />
          </div>

          {/* Academic Details */}
          <h2 className="section-title">My Academic Details</h2>

          <div className="student-stats">

            <div className="student-card">
              <div className="student-card-icon blue">
                <User />
              </div>
              <p>USN</p>
              <h3>{student.usn}</h3>
            </div>

            <div className="student-card">
              <div className="student-card-icon purple">
                <Building2 />
              </div>
              <p>Department</p>
              <h3>{student.department}</h3>
            </div>

            <div className="student-card">
              <div className="student-card-icon orange">
                <BookOpen />
              </div>
              <p>Current Semester</p>
              <h3>{student.semester}</h3>
            </div>

          </div>

          {/* Performance Summary */}
          <h2 className="section-title">Academic Performance</h2>

          <div className="student-stats">

            <div className="student-card">
              <div className="student-card-icon blue">
                <CalendarCheck />
              </div>
              <p>Attendance</p>
              <h3>{attendancePercentage}%</h3>
              <small>
                {presentCount} Present / {absentCount} Absent
              </small>
            </div>

            <div className="student-card">
              <div className="student-card-icon purple">
                <FileText />
              </div>
              <p>Total Marks</p>
              <h3>{totalObtained} / {totalMaximum}</h3>
              <small>{marks.length} Assessment Records</small>
            </div>

            <div className="student-card">
              <div className="student-card-icon orange">
                <TrendingUp />
              </div>
              <p>Overall Percentage</p>
              <h3>{overallPercentage}%</h3>
              <small>Across recorded assessments</small>
            </div>

          </div>

          {/* Recent Notices */}
          <div className="student-profile-card">
            <div className="student-section-heading">
              <h2>Latest Announcements</h2>
              <Link to="/student/notices">View All</Link>
            </div>

            {notices.length === 0 ? (
              <p>No announcements available.</p>
            ) : (
              notices.slice(0, 3).map((notice) => (
                <div className="student-notice-item" key={notice.id}>
                  <div>
                    <Megaphone size={20} />
                  </div>

                  <section>
                    <strong>{notice.title}</strong>
                    <p>{notice.description}</p>
                    <small>{notice.noticeDate || "-"}</small>
                  </section>
                </div>
              ))
            )}
          </div>

          {/* Personal Information */}
          <div className="student-profile-card">
            <h2>Personal Information</h2>

            <div className="student-profile-grid">

              <div className="profile-detail">
                <User />
                <div>
                  <span>Full Name</span>
                  <strong>{student.name}</strong>
                </div>
              </div>

              <div className="profile-detail">
                <Mail />
                <div>
                  <span>Email Address</span>
                  <strong>{student.email}</strong>
                </div>
              </div>

              <div className="profile-detail">
                <GraduationCap />
                <div>
                  <span>University Seat Number</span>
                  <strong>{student.usn}</strong>
                </div>
              </div>

              <div className="profile-detail">
                <Building2 />
                <div>
                  <span>Department</span>
                  <strong>{student.department}</strong>
                </div>
              </div>

            </div>
          </div>

        </section>
      </main>
    </div>
  );
}

export default StudentDashboard;
