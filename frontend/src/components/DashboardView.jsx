import { useState, useEffect } from "react";
import axios from "axios";
import {
  Users,
  Award,
  Hash,
  MapPin,
  Search,
  Plus,
  Trash2,
  Edit2,
  LogOut,
  X,
  Loader2,
  AlertCircle,
  Phone,
  BookOpen
} from "lucide-react";

function DashboardView({ token, user, onLogout, apiBase }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedCity, setSelectedCity] = useState("");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [modalForm, setModalForm] = useState({
    name: "",
    age: "",
    course: "",
    phno: "",
    city: "",
  });
  const [modalError, setModalError] = useState("");
  const [modalSubmitting, setModalSubmitting] = useState(false);

  // Setup Axios with Auth Header
  const getAuthHeader = () => ({
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const fetchStudents = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(`${apiBase}/api/students`, getAuthHeader());
      setStudents(res.data);
    } catch (err) {
      console.error(err);
      if (err.response?.status === 401) {
        onLogout();
      } else {
        setError("Failed to fetch students. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleOpenModal = (student = null) => {
    setModalError("");
    if (student) {
      setEditingStudent(student);
      setModalForm({
        name: student.name,
        age: student.age,
        course: student.course,
        phno: student.phno,
        city: student.city,
      });
    } else {
      setEditingStudent(null);
      setModalForm({
        name: "",
        age: "",
        course: "",
        phno: "",
        city: "",
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingStudent(null);
  };

  const handleModalInputChange = (e) => {
    const { name, value } = e.target;
    setModalForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    setModalError("");
    setModalSubmitting(true);

    const payload = {
      name: modalForm.name,
      age: Number(modalForm.age),
      course: modalForm.course,
      phno: Number(modalForm.phno),
      city: modalForm.city,
    };

    try {
      if (editingStudent) {
        // Update
        await axios.put(
          `${apiBase}/api/students/${editingStudent._id}`,
          payload,
          getAuthHeader()
        );
      } else {
        // Create
        await axios.post(`${apiBase}/api/students`, payload, getAuthHeader());
      }
      handleCloseModal();
      fetchStudents();
    } catch (err) {
      console.error(err);
      setModalError(
        err.response?.data?.message || "Operation failed. Ensure all fields are filled."
      );
    } finally {
      setModalSubmitting(false);
    }
  };

  const handleDeleteStudent = async (id) => {
    if (!window.confirm("Are you sure you want to delete this student?")) return;

    try {
      await axios.delete(`${apiBase}/api/students/${id}`, getAuthHeader());
      fetchStudents();
    } catch (err) {
      console.error(err);
      setError("Failed to delete student. Please try again.");
    }
  };

  // Metrics Calculations
  const totalStudents = students.length;
  const averageAge =
    totalStudents > 0
      ? Math.round(
          students.reduce((sum, s) => sum + (s.age || 0), 0) / totalStudents
        )
      : 0;
  
  // Unique courses & cities for filter dropdowns
  const uniqueCourses = [...new Set(students.map((s) => s.course))].filter(Boolean);
  const uniqueCities = [...new Set(students.map((s) => s.city))].filter(Boolean);

  // Filter students based on queries
  const filteredStudents = students.filter((student) => {
    const matchesSearch =
      student.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.course?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.city?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCourse = selectedCourse ? student.course === selectedCourse : true;
    const matchesCity = selectedCity ? student.city === selectedCity : true;

    return matchesSearch && matchesCourse && matchesCity;
  });

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8 relative">
      {/* Header section */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 bg-zinc-900/40 border border-white/5 rounded-3xl p-6 backdrop-blur-md">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-purple-400 via-pink-400 to-rose-400 bg-clip-text text-transparent">
            Student Management
          </h1>
          <p className="text-zinc-400 text-sm mt-1">
            Logged in as <span className="text-zinc-200 font-semibold">{user?.name || "Admin"}</span>
          </p>
        </div>
        <button
          onClick={onLogout}
          className="flex items-center gap-2 bg-white/5 border border-white/10 hover:bg-rose-500/10 hover:border-rose-500/20 hover:text-rose-300 rounded-2xl px-5 py-3 text-sm font-semibold transition-all duration-200 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </header>

      {/* Metrics Cards Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Card 1: Total Students */}
        <div className="bg-zinc-900/50 border border-white/10 rounded-2xl p-6 backdrop-blur-md hover:border-purple-500/30 transition-all group">
          <div className="flex items-center justify-between mb-4">
            <span className="text-zinc-400 text-sm font-semibold uppercase tracking-wider">Total Students</span>
            <div className="p-3 bg-purple-500/10 text-purple-400 rounded-xl group-hover:scale-110 transition-transform">
              <Users className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-3xl font-extrabold text-white">{totalStudents}</h3>
          <p className="text-xs text-zinc-500 mt-1">Enrolled in database</p>
        </div>

        {/* Card 2: Average Age */}
        <div className="bg-zinc-900/50 border border-white/10 rounded-2xl p-6 backdrop-blur-md hover:border-pink-500/30 transition-all group">
          <div className="flex items-center justify-between mb-4">
            <span className="text-zinc-400 text-sm font-semibold uppercase tracking-wider">Average Age</span>
            <div className="p-3 bg-pink-500/10 text-pink-400 rounded-xl group-hover:scale-110 transition-transform">
              <Hash className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-3xl font-extrabold text-white">{averageAge}</h3>
          <p className="text-xs text-zinc-500 mt-1">Years old</p>
        </div>

        {/* Card 3: Courses Count */}
        <div className="bg-zinc-900/50 border border-white/10 rounded-2xl p-6 backdrop-blur-md hover:border-rose-500/30 transition-all group">
          <div className="flex items-center justify-between mb-4">
            <span className="text-zinc-400 text-sm font-semibold uppercase tracking-wider">Total Courses</span>
            <div className="p-3 bg-rose-500/10 text-rose-400 rounded-xl group-hover:scale-110 transition-transform">
              <Award className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-3xl font-extrabold text-white">{uniqueCourses.length}</h3>
          <p className="text-xs text-zinc-500 mt-1">Distinct subjects taught</p>
        </div>

        {/* Card 4: Cities Count */}
        <div className="bg-zinc-900/50 border border-white/10 rounded-2xl p-6 backdrop-blur-md hover:border-teal-500/30 transition-all group">
          <div className="flex items-center justify-between mb-4">
            <span className="text-zinc-400 text-sm font-semibold uppercase tracking-wider">Cities Represented</span>
            <div className="p-3 bg-teal-500/10 text-teal-400 rounded-xl group-hover:scale-110 transition-transform">
              <MapPin className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-3xl font-extrabold text-white">{uniqueCities.length}</h3>
          <p className="text-xs text-zinc-500 mt-1">Different regional locations</p>
        </div>
      </section>

      {/* Control bar: Search, filters, add button */}
      <section className="flex flex-col md:flex-row gap-4 mb-6 items-center">
        {/* Search */}
        <div className="relative flex-1 w-full">
          <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-zinc-500">
            <Search className="w-5 h-5" />
          </span>
          <input
            type="text"
            placeholder="Search students by name, course, city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-900/40 border border-white/10 rounded-2xl pl-11 pr-4 py-3.5 text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/50 focus:ring-4 focus:ring-purple-500/15 transition-all text-sm"
          />
        </div>

        {/* Filter Course */}
        <select
          value={selectedCourse}
          onChange={(e) => setSelectedCourse(e.target.value)}
          className="bg-zinc-900/40 border border-white/10 text-zinc-300 rounded-2xl px-4 py-3.5 text-sm focus:outline-none focus:border-purple-500/50 focus:ring-4 focus:ring-purple-500/15 transition-all w-full md:w-48 cursor-pointer"
        >
          <option value="">All Courses</option>
          {uniqueCourses.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        {/* Filter City */}
        <select
          value={selectedCity}
          onChange={(e) => setSelectedCity(e.target.value)}
          className="bg-zinc-900/40 border border-white/10 text-zinc-300 rounded-2xl px-4 py-3.5 text-sm focus:outline-none focus:border-purple-500/50 focus:ring-4 focus:ring-purple-500/15 transition-all w-full md:w-48 cursor-pointer"
        >
          <option value="">All Cities</option>
          {uniqueCities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        {/* Add Student Button */}
        <button
          onClick={() => handleOpenModal()}
          className="bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600 hover:from-purple-500 hover:to-pink-500 hover:to-rose-500 text-white font-bold rounded-2xl px-6 py-3.5 shadow-lg shadow-purple-600/20 hover:shadow-purple-600/35 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer w-full md:w-auto active:scale-[0.98] shrink-0"
        >
          <Plus className="w-5 h-5" />
          <span>Add Student</span>
        </button>
      </section>

      {/* Main content display (Cards Grid) */}
      {error && (
        <div className="mb-6 flex items-center gap-3 bg-rose-500/10 border border-rose-500/20 text-rose-300 rounded-2xl p-4 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
          <Loader2 className="w-10 h-10 animate-spin text-purple-500 mb-4" />
          <p className="text-sm font-semibold tracking-wide">Loading student records...</p>
        </div>
      ) : filteredStudents.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStudents.map((student) => (
            <div
              key={student._id}
              className="bg-zinc-900/35 border border-white/5 hover:border-white/10 rounded-3xl p-6 backdrop-blur-md relative overflow-hidden transition-all duration-300 hover:translate-y-[-4px] shadow-lg flex flex-col justify-between glow-card"
            >
              <div>
                <div className="flex justify-between items-start mb-4">
                  <h4 className="text-xl font-bold text-white tracking-tight">{student.name}</h4>
                  <span className="text-xs bg-purple-500/10 text-purple-300 border border-purple-500/20 rounded-full px-3 py-1 font-semibold">
                    Age {student.age}
                  </span>
                </div>

                <div className="space-y-2.5 text-zinc-400 text-sm mb-6">
                  <div className="flex items-center gap-2.5">
                    <BookOpen className="w-4 h-4 text-pink-400 shrink-0" />
                    <span className="line-clamp-1">{student.course}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>{student.phno}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <MapPin className="w-4 h-4 text-teal-400 shrink-0" />
                    <span className="line-clamp-1">{student.city}</span>
                  </div>
                </div>
              </div>

              {/* Card Actions */}
              <div className="flex items-center justify-end gap-2 pt-4 border-t border-white/5">
                <button
                  onClick={() => handleOpenModal(student)}
                  className="bg-white/5 border border-white/5 hover:bg-purple-500/15 hover:border-purple-500/30 hover:text-purple-300 p-2.5 rounded-xl transition-all duration-200 cursor-pointer"
                  title="Edit Student"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDeleteStudent(student._id)}
                  className="bg-white/5 border border-white/5 hover:bg-rose-500/15 hover:border-rose-500/30 hover:text-rose-300 p-2.5 rounded-xl transition-all duration-200 cursor-pointer"
                  title="Delete Student"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 px-6 border border-dashed border-white/10 rounded-3xl bg-zinc-950/20">
          <p className="text-zinc-400 text-lg">No students found.</p>
          <p className="text-zinc-500 text-sm mt-1">Try resetting your search query or add a new student.</p>
        </div>
      )}

      {/* Add / Edit Student Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-lg bg-zinc-900 border border-white/10 rounded-3xl p-8 relative shadow-2xl">
            <button
              onClick={handleCloseModal}
              className="absolute top-6 right-6 p-2 text-zinc-400 hover:text-white rounded-xl hover:bg-white/5 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-2xl font-extrabold bg-gradient-to-r from-purple-400 via-pink-400 to-rose-400 bg-clip-text text-transparent mb-6">
              {editingStudent ? "Edit Student Profile" : "Enlist New Student"}
            </h3>

            {modalError && (
              <div className="mb-5 flex items-start gap-3 bg-rose-500/10 border border-rose-500/20 text-rose-300 rounded-2xl p-4 text-sm">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleModalSubmit} className="space-y-4">
              {/* Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Full Name</label>
                <input
                  type="text"
                  name="name"
                  required
                  value={modalForm.name}
                  onChange={handleModalInputChange}
                  placeholder="Nandish"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/50 focus:ring-4 focus:ring-purple-500/15 transition-all text-sm"
                />
              </div>

              {/* Age & Course row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Age</label>
                  <input
                    type="number"
                    name="age"
                    required
                    min="1"
                    max="150"
                    value={modalForm.age}
                    onChange={handleModalInputChange}
                    placeholder="22"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/50 focus:ring-4 focus:ring-purple-500/15 transition-all text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Course</label>
                  <input
                    type="text"
                    name="course"
                    required
                    value={modalForm.course}
                    onChange={handleModalInputChange}
                    placeholder="Computer Science"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/50 focus:ring-4 focus:ring-purple-500/15 transition-all text-sm"
                  />
                </div>
              </div>

              {/* Phone & City row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Phone Number</label>
                  <input
                    type="number"
                    name="phno"
                    required
                    value={modalForm.phno}
                    onChange={handleModalInputChange}
                    placeholder="9876543210"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/50 focus:ring-4 focus:ring-purple-500/15 transition-all text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">City</label>
                  <input
                    type="text"
                    name="city"
                    required
                    value={modalForm.city}
                    onChange={handleModalInputChange}
                    placeholder="Bengaluru"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/50 focus:ring-4 focus:ring-purple-500/15 transition-all text-sm"
                  />
                </div>
              </div>

              {/* Form Buttons */}
              <div className="flex gap-3 pt-4 border-t border-white/5 mt-6">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/15 text-zinc-300 font-semibold rounded-2xl py-3.5 transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalSubmitting}
                  className="flex-1 bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600 hover:from-purple-500 hover:to-pink-500 hover:to-rose-500 text-white font-bold rounded-2xl py-3.5 shadow-lg shadow-purple-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 disabled:pointer-events-none"
                >
                  {modalSubmitting ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <span>{editingStudent ? "Save Changes" : "Register Student"}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default DashboardView;
