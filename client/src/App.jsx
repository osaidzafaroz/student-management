import { useEffect, useState, useCallback } from "react";
import { getStudents, getStats, addStudent, updateStudent, deleteStudent } from "./api";

const empty = { name: "", rollNo: "", email: "", phone: "", className: "", gpa: 0, status: "Active" };

export default function App() {
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0, avgGpa: "0.00" });
  const [query, setQuery] = useState("");
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [list, s] = await Promise.all([getStudents(query), getStats()]);
      setStudents(list);
      setStats(s);
      setError("");
    } catch (e) { setError(e.message); }
  }, [query]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const openAdd = () => { setForm(empty); setEditId(null); setError(""); setOpen(true); };
  const openEdit = (s) => { setForm(s); setEditId(s._id); setError(""); setOpen(true); };

  const submit = async (e) => {
    e.preventDefault();
    try {
      editId ? await updateStudent(editId, form) : await addStudent(form);
      setOpen(false);
      load();
    } catch (err) { setError(err.message); }
  };

  const remove = async (s) => {
    if (!window.confirm(`Delete ${s.name}?`)) return;
    try { await deleteStudent(s._id); load(); } catch (e) { setError(e.message); }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="page">
      <header className="top">
        <h1>Student Register</h1>
        <button className="btn primary" onClick={openAdd}>Add student</button>
      </header>

      <section className="stats">
        <div><b>{stats.total}</b><span>Total students</span></div>
        <div><b>{stats.active}</b><span>Active</span></div>
        <div><b>{stats.inactive}</b><span>Inactive</span></div>
        <div><b>{stats.avgGpa}</b><span>Average GPA</span></div>
      </section>

      <input className="search" placeholder="Search by name, roll number, email or class" value={query} onChange={(e) => setQuery(e.target.value)} />
      {error && !open && <p className="error">{error}</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Roll no.</th><th>Name</th><th>Class</th><th>Email</th><th>Phone</th><th>GPA</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s._id}>
                <td>{s.rollNo}</td>
                <td className="name">{s.name}</td>
                <td>{s.className}</td>
                <td>{s.email}</td>
                <td>{s.phone}</td>
                <td>{s.gpa}</td>
                <td><span className={`tag ${s.status}`}>{s.status}</span></td>
                <td className="actions">
                  <button className="btn small" onClick={() => openEdit(s)}>Edit</button>
                  <button className="btn small danger" onClick={() => remove(s)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {students.length === 0 && <p className="empty">No students found. Add your first student to get started.</p>}
      </div>

      {open && (
        <div className="overlay" onClick={() => setOpen(false)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
            <h2>{editId ? "Edit student" : "Add student"}</h2>
            <label>Full name<input required value={form.name} onChange={set("name")} /></label>
            <div className="row">
              <label>Roll number<input required value={form.rollNo} onChange={set("rollNo")} /></label>
              <label>Class<input required value={form.className} onChange={set("className")} /></label>
            </div>
            <label>Email<input type="email" required value={form.email} onChange={set("email")} /></label>
            <div className="row">
              <label>Phone<input value={form.phone || ""} onChange={set("phone")} /></label>
              <label>GPA (0–4)<input type="number" step="0.01" min="0" max="4" value={form.gpa} onChange={set("gpa")} /></label>
            </div>
            <label>Status
              <select value={form.status} onChange={set("status")}><option>Active</option><option>Inactive</option></select>
            </label>
            {error && <p className="error">{error}</p>}
            <div className="row end">
              <button type="button" className="btn" onClick={() => setOpen(false)}>Cancel</button>
              <button className="btn primary">{editId ? "Save changes" : "Add student"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
