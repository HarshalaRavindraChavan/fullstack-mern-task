import express from "express";

import cors from "cors";
import multer from "multer";
import { Low } from "lowdb";
import { JSONFile } from "lowdb/node";
import path from "path";
import { fileURLToPath } from "url";

// Fix dirname for ES module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());


const db = new Low(new JSONFile("db.json"), { users: [] });
await db.read();


const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage });

// Serve uploaded files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// CREATE USER
app.post("/users", upload.single("file"), async (req, res) => {
  const { fullname, email, mobile, password } = req.body;

  const newUser = {
    id: Date.now(),
    fullname,
    email,
    mobile,
    password,
    file: req.file ? req.file.filename : null
  };

  db.data.users.push(newUser);
  await db.write();

  res.json({ message: "User added", user: newUser });
});

// LIST USERS with pagination
app.get("/users", async (req, res) => {
  const { page = 1, limit = 5 } = req.query;

  const start = (page - 1) * limit;
  const end = start + Number(limit);

  const paginated = db.data.users.slice(start, end);

  res.json({
    total: db.data.users.length,
    page: Number(page),
    limit: Number(limit),
    data: paginated
  });
});

// EDIT USER
app.put("/users/:id", upload.single("file"), async (req, res) => {
  const id = Number(req.params.id);
  const userIndex = db.data.users.findIndex(u => u.id === id);

  if (userIndex === -1) return res.status(404).json({ message: "User not found" });

  const { fullname, email, mobile, password } = req.body;

  const updatedUser = {
    ...db.data.users[userIndex],
    fullname,
    email,
    mobile,
    password,
    file: req.file ? req.file.filename : db.data.users[userIndex].file
  };

  db.data.users[userIndex] = updatedUser;
  await db.write();

  res.json({ message: "User updated", user: updatedUser });
});

// DELETE USER
app.delete("/users/:id", async (req, res) => {
  const id = Number(req.params.id);
  db.data.users = db.data.users.filter(user => user.id !== id);
  await db.write();

  res.json({ message: "User deleted" });
});

app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});
