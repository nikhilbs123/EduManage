
import { useEffect, useMemo, useState } from "react";
import { Plus, Search, Pencil, Trash2, X } from "lucide-react";
import API from "../api";

function Students() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");
  const [semester, setSemester] = useState("All");
  const [sortBy, setSortBy] = useState("id");
  const [currentPage, setCurrentPage] = useState(1);

  const studentsPerPage = 5;

  const emptyForm = {
    name: "",
    email: "",
    usn: "",
    department: "",
    semester: "",
    password: ""
  };

  const [formData, setFormData] = useState(emptyForm);

  const fetchStudents = async () => {
    try {
      const response = await API.get("/students");
      setStudents(response.data);
    } catch (error) {
      console.error(error);
      alert("Could not load students.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const studentData = {
      ...formData,
      semester: Number(formData.semester)
    };

    try {
      if (editingId) {
        await API.put(`/students/${editingId}`, studentData);
        alert("Student updated successfully!");
      } else {
        await API.post("/admin/students", studentData);
        alert("Student added successfully!");
      }

      setFormData(emptyForm);
      setEditingId(null);
      setShowForm(false);
      await fetchStudents();
      setCurrentPage(1);
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Operation failed. Check the details and USN.");
    }
  };

  const handleEdit = (student) => {
    setEditingId(student.id);
    setFormData({
      name: student.name,
      email: student.email,
      usn: student.usn,
      department: student.department,
      semester: String(student.semester),
      password: ""
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Permanently delete this student, login account, attendance and marks?")) {
      return;
    }

    try {
      await API.delete(`/students/${id}`);
      alert("Student deleted successfully!");
      await fetchStudents();
      setCurrentPage(1);
    } catch (error) {
      console.error(error);
      alert("Could not delete student.");
    }
  };

  const handleCancel = () => {
    setFormData(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const filteredStudents = useMemo(() => {
    let result = students.filter((student) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        student.name.toLowerCase().includes(searchText) ||
        student.email.toLowerCase().includes(searchText) ||
        student.usn.toLowerCase().includes(searchText);

      const matchesDepartment =
        department === "All" || student.department === department;

      const matchesSemester =
        semester === "All" ||
        String(student.semester) === semester;

      return matchesSearch && matchesDepartment && matchesSemester;
    });

    result.sort((a, b) => {
      if (sortBy === "name") {
        return a.name.localeCompare(b.name);
      }
      return a.id - b.id;
    });

    return result;
  }, [students, search, department, semester, sortBy]);

  const totalPages = Math.max(1, Math.ceil(
    filteredStudents.length / studentsPerPage
  ));

  const startIndex = (Math.min(currentPage, totalPages) - 1) * studentsPerPage;

  const displayedStudents = filteredStudents.slice(
    startIndex,
    startIndex + studentsPerPage
  );

  const departments = [
    "All",
    ...new Set(students.map((student) => student.department))
  ];

  const changeFilter = (setter, value) => {
    setter(value);
    setCurrentPage(1);
  };

  return (
    <div className="content-area">
      <div className="page-toolbar">
        <div>
          <h1>Student Records</h1>
          <p>Manage all registered students here.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => {
            setEditingId(null);
            setFormData(emptyForm);
            setShowForm(true);
          }}
        >
          <Plus size={18} />
          Add Student
        </button>
      </div>

      {showForm && (
        <div className="form-card">
          <div className="form-card-heading">
            <h3>{editingId ? "Edit Student" : "Add New Student"}</h3>
            <button className="close-button" onClick={handleCancel}>
              <X size={20} />
            </button>
          </div>

          <form className="student-form" onSubmit={handleSubmit}>
            <input
              name="name"
              placeholder="Student Name"
              value={formData.name}
              onChange={handleChange}
              required
            />

            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <input
              name="usn"
              placeholder="USN"
              value={formData.usn}
              onChange={handleChange}
              required
            />

            <input
              name="department"
              placeholder="Department"
              value={formData.department}
              onChange={handleChange}
              required
            />

            <input
              type="number"
              name="semester"
              placeholder="Semester (1-8)"
              min="1"
              max="8"
              value={formData.semester}
              onChange={handleChange}
              required
            />

            <input
              type="password"
              name="password"
              placeholder={editingId ? "Set/reset login password (optional)" : "Initial login password (8+ characters)"}
              autoComplete="new-password"
              minLength={8}
              maxLength={72}
              value={formData.password}
              onChange={handleChange}
              required={!editingId}
            />
            <div className="form-actions">
              <button className="primary-button" type="submit">
                {editingId ? "Update Student" : "Save Student"}
              </button>
              <button
                className="secondary-button"
                type="button"
                onClick={handleCancel}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="student-table-card">
        <div className="table-card-heading">
          <div>
            <h3>All Students</h3>
            <p>{filteredStudents.length} student records found</p>
          </div>
        </div>

        <div className="filter-bar">
          <div className="search-box">
            <Search size={18} />
            <input
              placeholder="Search name, email or USN..."
              value={search}
              onChange={(e) => changeFilter(setSearch, e.target.value)}
            />
          </div>

          <select
            value={department}
            onChange={(e) =>
              changeFilter(setDepartment, e.target.value)
            }
          >
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept === "All" ? "All Departments" : dept}
              </option>
            ))}
          </select>

          <select
            value={semester}
            onChange={(e) =>
              changeFilter(setSemester, e.target.value)
            }
          >
            <option value="All">All Semesters</option>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
              <option key={sem} value={String(sem)}>
                Semester {sem}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => changeFilter(setSortBy, e.target.value)}
          >
            <option value="id">Sort by ID</option>
            <option value="name">Sort by Name</option>
          </select>
        </div>

        {loading ? (
          <p className="empty-chart">Loading students...</p>
        ) : filteredStudents.length === 0 ? (
          <p className="empty-chart">No matching students found.</p>
        ) : (
          <>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>USN</th>
                    <th>Department</th>
                    <th>Semester</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {displayedStudents.map((student) => (
                    <tr key={student.id}>
                      <td>{student.id}</td>
                      <td>{student.name}</td>
                      <td>{student.email}</td>
                      <td>{student.usn}</td>
                      <td>{student.department}</td>
                      <td>{student.semester}</td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="table-edit"
                            onClick={() => handleEdit(student)}
                            aria-label="Edit student"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className="table-delete"
                            onClick={() => handleDelete(student.id)}
                            aria-label="Delete student"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pagination">
              <span>
                Showing {startIndex + 1}–
                {Math.min(startIndex + studentsPerPage, filteredStudents.length)}
                {" "}of {filteredStudents.length}
              </span>

              <div>
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((page) => page - 1)}
                >
                  Previous
                </button>

                <span>{currentPage} / {totalPages}</span>

                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((page) => page + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Students;
