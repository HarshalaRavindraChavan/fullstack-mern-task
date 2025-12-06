import React, { useEffect, useState } from "react";
import axios from "axios";

export default function App() {
  const API = "http://localhost:5000"; // backend base

  // form state
  const [fullname, setFullname] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // list state
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [limit] = useState(6);
  const [total, setTotal] = useState(0);
  const [editing, setEditing] = useState(null);

    const [show, setShow] = useState(false);

  // Fetch users
  const fetchUsers = async () => {
    try {
      const res = await axios.get(`${API}/users?page=${page}&limit=${limit}`);

      console.log("API Response:", res.data);

      setUsers(res.data.data || []);
      setTotal(res.data.total || 0);
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [page]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function validate() {
    const e = {};
    if (!fullname || fullname.trim().length < 3)
      e.fullname = "Fullname min 3 chars";
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) e.email = "Invalid email";
    if (!mobile || !/^\d{7,15}$/.test(mobile)) e.mobile = "Mobile 7-15 digits";
    if (!password || password.length < 6) e.password = "Password min 6 chars";
    return e;
  }

 async function submitHandler(e) {
  e.preventDefault();

  const v = validate();
  setErrors(v);
  if (Object.keys(v).length) return;

  const fd = new FormData();
  fd.append("fullname", fullname);
  fd.append("email", email);
  fd.append("mobile", mobile);
  fd.append("password", password);
  if (file) fd.append("file", file);

  setLoading(true);

  try {
    if (editing) {
      // update user
      await axios.put(`${API}/users/${editing.id}`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      alert("User updated!");

    } else {
      // add user
      await axios.post(`${API}/users`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      alert("User added!");
    }

    // 🔥 Refresh list immediately from backend
    fetchUsers();   // <= FIX HERE

    resetForm();
  } catch (err) {
    console.error(err);
    alert("Error saving user");
  } finally {
    setLoading(false);
  }
}

  function onFileChange(e) {
    const f = e.target.files[0];
    setFile(f || null);
    if (f) {
      const url = URL.createObjectURL(f);
      setPreview(url);
    } else setPreview(null);
  }

  function resetForm() {
    setFullname("");
    setEmail("");
    setMobile("");
    setPassword("");
    setFile(null);
    setPreview(null);
    setErrors({});
    setEditing(null);
  }
  async function loadUsers(p = 1) {
    try {
      const res = await axios.get(`${API}/users?page=${p}&limit=${limit}`);

      setUsers(res.data.users || []); // ✅ must be array
      setTotal(res.data.total || 0);
      setPage(res.data.page || 1);
    } catch (err) {
      console.error(err);
      alert("Could not load users");
    }
  }

  function onEdit(user) {
    setEditing(user);
    setFullname(user.fullname || "");
    setEmail(user.email || "");
    setMobile(user.mobile || "");
    setPassword(user.password || "");
    if (user.file) setPreview(`${API}/uploads/${user.file}`);
    else setPreview(null);
    setFile(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function onDelete(id) {
    if (!window.confirm("Delete this user?")) return;

    try {
      await axios.delete(`${API}/users/${id}`);
      alert("Deleted");

      loadUsers(page);
    } catch (err) {
      console.error(err);
      alert("Delete failed");
    }
  }

  return (
   
    <div className="app-root"style={{backgroundColor:"white"}}>
      <h1 style={{ textAlign: "center" }}>Users Management</h1>
      <div className="container">
        <div className="grid">
          <div className="card">
            <form onSubmit={submitHandler}>
              <h2>{editing ? "Edit User" : "Create User"}</h2>

              {/* <label>Fullname</label> */}
              <div className="input-group">
                <input
                  type="text"
                  required
                  value={fullname}
                  placeholder="Enter Your Name"
                  onChange={(e) => setFullname(e.target.value)}
                />
                {/* <label>Full Name</label> */}
              </div>

              {errors.fullname && <div className="err">{errors.fullname}</div>}

              <div className="input-group">
                <input
                  type="text"
                  required
                  value={email}
                  placeholder="Enter Your Email"
                  onChange={(e) => setEmail(e.target.value)}
                />
                {/* <label>Email</label> */}
              </div>
              {errors.email && <div className="err">{errors.email}</div>}

              {/* <label>Mobile</label> */}
              <div className="input-group">
                <input
                  type="text"
                  value={mobile}
                  placeholder="Enter Your Mobile Number"
                  maxLength="10"
                  onChange={(e) => {
                    const value = e.target.value;

                    // Allow only numbers
                    if (/^\d*$/.test(value)) {
                      setMobile(value);
                    }
                  }}
                  onBlur={() => {
                    if (mobile.length !== 10) {
                      alert("Mobile number must be exactly 10 digits!");
                    }
                  }}
                  required
                />
              </div>

              {errors.mobile && <div className="err">{errors.mobile}</div>}

              <div className="input-group" style={{ position: "relative" }}>
                <input
                  type={show ? "text" : "password"}
                  required
                  value={password}
                  placeholder="Enter Your Password"
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ paddingRight: "40px" }}
                />

                {/* Eye Button */}
                <span
                  onClick={() => setShow(!show)}
                  style={{
                    position: "absolute",
                    right: "10px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    cursor: "pointer",
                    fontSize: "18px",
                    color: "#555",
                  }}
                >
                  {show ? "👁️" : "👁️‍🗨️"}
                </span>
              </div>

              {errors.password && <div className="err">{errors.password}</div>}

              {/* <label>Photo </label> */}
              <div className="input-group">
                <input type="file" accept="image/*" onChange={onFileChange} />
                {/* <label>Image</label> */}
              </div>

              {preview && (
                <div className="preview">
                  <img src={preview} alt="preview" />
                </div>
              )}

              <div
                style={{
                  display: "flex",
                  gap: 8,
                  marginLeft: 130,
                  marginTop: 12,
                }}
              >
                <button className="btn" type="submit" disabled={loading}>
                  {loading ? "Saving..." : editing ? "Update" : "Submit"}
                </button>
              </div>
            </form>
          </div>

          <div className="card">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <h2 style={{ margin: 0 }}>Users List</h2>
              <div style={{ fontSize: 13, color: "#94a3b8" }}>
                Total: {total}
              </div>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Photo</th>
                    <th>Fullname</th>
                    <th>Email</th>
                    <th>Mobile</th>
                    <th style={{ width: 180 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        style={{ textAlign: "center", padding: 20 }}
                      >
                        No users yet
                      </td>
                    </tr>
                  )}
                  {users.length > 0 ? (
                    users.map((u) => (
                      <tr key={u.id}>
                        <td>
                          {u.file ? (
                            <img
                              src={`${API}/uploads/${u.file}`}
                              alt="avatar"
                              width={80}
                              height={80}
                            />
                          ) : (
                            "N/A"
                          )}
                        </td>
                        <td>{u.fullname}</td>
                        <td>{u.email}</td>
                        <td>{u.mobile}</td>

                        <td style={{ display: "flex", gap: 10, marginTop: 30 }}>
                          {/* Edit Button */}
                          <button
                            style={{
                              background: "#3b82f6",
                              color: "white",
                              border: "none",
                              padding: "5px 10px",
                              borderRadius: 5,
                              cursor: "pointer",
                            }}
                            onClick={() => onEdit(u)} 
                          >
                            ✏️
                          </button>

                          {/* Delete Button */}
                          <button
                            style={{
                              background: "#ef4444",
                              color: "white",
                              border: "none",
                              padding: "5px 10px",
                              borderRadius: 5,
                              cursor: "pointer",
                            }}
                            onClick={() => onDelete(u.id)}
                          >
                            🗑️
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4">No users found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="pagination">
              <div className="page-indicator">
                Page {page} • {Math.max(1, Math.ceil(total / limit))}
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                <button style={{backgroundColor:"white",color:"black",width:80}} disabled={page === 1} onClick={() => setPage(page - 1)}>
                  Prev
                </button>
                <span style={{ margin: "10px" }}>
                  Page {page} of {Math.ceil(total / limit)}
                </span>

                <button style={{backgroundColor:"white",color:"black",width:80}}
                  disabled={page >= Math.ceil(total / limit)}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
   
  );
}
