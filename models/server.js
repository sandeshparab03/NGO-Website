//The admin login tools
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");

const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const rateLimit = require("express-rate-limit");



// Load .env from the project root (one folder above models/), wherever you start the server from
dotenv.config({ path: path.join(__dirname, "..", ".env") });

for (const key of ["ADMIN_USER", "ADMIN_PASSWORD_HASH", "JWT_SECRET"]) {
  if (!process.env[key]) {
    console.error(`Missing ${key} in .env`);
    process.exit(1);
  }
}

const db = require("./db");

const app = express();
const PORT = process.env.PORT || 5000;

// Max 5 submissions per IP address every 15 minutes, per form
const makeLimiter = (text) =>
  rateLimit({ windowMs: 15 * 60 * 1000, max: 5, message: { message: text } });
const contactLimiter = makeLimiter("Too many messages. Please try again later.");
const volunteerLimiter = makeLimiter("Too many submissions. Please try again later.");

// Middleware
app.use(express.static(path.join(__dirname, "..", "public"))); // the website (public/ is one folder up)
app.use(cors());
app.use(express.urlencoded({ extended: true, limit: "20kb" }));
app.use(express.json({ limit: "20kb" }));
app.use(cookieParser());

// Trim text and cut it to the column size, so oversized input can't break the insert
const clean = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

// Home page
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "index.html"));
});

// Contact form -> MySQL
app.post("/api/contact", contactLimiter, async (req, res) => {
  const b = {
    first: clean(req.body.Name, 60),
    last: clean(req.body.LastName, 60),
    email: clean(req.body.Sender, 120).toLowerCase(),
    number: clean(req.body.Number, 15),
    message: clean(req.body.Message, 5000),
  };

  if (!b.first || !b.last || !isEmail(b.email) || !b.number || b.message.length < 10) {
    return res.status(400).json({ message: "Please fill in all fields correctly." });
  }

  try {
    await db.execute(
      "INSERT INTO contacts (first_name, last_name, email, number, message) VALUES (?, ?, ?, ?, ?)",
      [b.first, b.last, b.email, b.number, b.message]
    );
    res.status(201).json({ message: "Thanks! Your message has been received." });
  } catch (err) {
    console.error("Error saving contact:", err.code, "|", err.sqlMessage || err.message);
    res.status(500).json({ message: "Something went wrong. Please try again later." });
  }
});

// Volunteer application -> MySQL
app.post("/api/volunteer", volunteerLimiter, async (req, res) => {
  const b = {
    name: clean(req.body.name, 80),
    email: clean(req.body.email, 120).toLowerCase(),
    number: clean(req.body.number, 15),
    address: clean(req.body.address, 200),
    about: clean(req.body.about, 5000),
    skills: clean(req.body.skills, 255),
    message: clean(req.body.message, 5000),
  };

  // Same rules as the form: every field is required
  if (!b.name || !isEmail(b.email) || !b.number || !b.address || !b.about || !b.skills || !b.message) {
    return res.status(400).json({ message: "Please fill in all fields correctly." });
  }

  try {
    // The ? marks are filled in by mysql2, which blocks SQL injection
    const [result] = await db.execute(
      "INSERT INTO volunteers (name, email, number, address, about, skills, message) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [b.name, b.email, b.number, b.address, b.about, b.skills, b.message]
    );
    res.status(201).json({ message: "Welcome aboard! We will contact you soon.", id: result.insertId });
  } catch (err) {
    console.error("Error saving volunteer:", err.code, "|", err.errno, "|", err.sqlMessage || err.message);
    if (err.code === "ER_DUP_ENTRY" || err.errno === 1062) {
      return res.status(409).json({ message: "This email has already applied. We will contact you soon." });
    }
    res.status(500).json({ message: "Something went wrong. Please try again later." });
  }
});

// ---------- Admin login ----------
const COOKIE = "psp_admin";
const cookieOpts = {
  httpOnly: true,                                   // JavaScript on the page can't read it
  sameSite: "strict",                               // not sent from other websites
  secure: process.env.NODE_ENV === "production",    // HTTPS only once deployed
  maxAge: 8 * 60 * 60 * 1000,                       // stays logged in for 8 hours
};

// Only 5 login attempts per IP address every 15 minutes
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { message: "Too many login attempts. Try again in 15 minutes." },
});

app.post("/api/admin/login", loginLimiter, async (req, res) => {
  const user = clean(req.body.username, 50);
  const pass = typeof req.body.password === "string" ? req.body.password.slice(0, 200) : "";

  // Always check the password, so a wrong username takes as long as a wrong password
  const passOk = await bcrypt.compare(pass, process.env.ADMIN_PASSWORD_HASH);
  if (user !== process.env.ADMIN_USER || !passOk) {
    return res.status(401).json({ message: "Wrong username or password." });
  }

  const token = jwt.sign({ role: "admin" }, process.env.JWT_SECRET, { expiresIn: "8h" });
  res.cookie(COOKIE, token, cookieOpts);
  res.json({ message: "Logged in." });
});

app.post("/api/admin/logout", (req, res) => {
  res.clearCookie(COOKIE);
  res.json({ message: "Logged out." });
});

// The "guard": put it in front of any route that only the admin may use
function requireAdmin(req, res, next) {
  try {
    jwt.verify(req.cookies[COOKIE], process.env.JWT_SECRET, { algorithms: ["HS256"] });
    next();
  } catch {
    res.status(401).json({ message: "Please log in." });
  }
}

// The admin page calls this on load to find out whether you are already logged in
app.get("/api/admin/me", requireAdmin, (req, res) => res.json({ ok: true }));

// ---------- Admin data (login required) ----------
app.get("/api/admin/volunteers", requireAdmin, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, name, email, number, address, about, skills, message, handled, created_at FROM volunteers ORDER BY created_at DESC LIMIT 500"
    );
    res.json(rows);
  } catch (err) {
    console.error("Admin volunteers error:", err.code, "|", err.sqlMessage || err.message);
    res.status(500).json({ message: "Could not load volunteers." });
  }
});

app.get("/api/admin/contacts", requireAdmin, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, first_name, last_name, email, number, message, handled, created_at FROM contacts ORDER BY created_at DESC LIMIT 500"
    );
    res.json(rows);
  } catch (err) {
    console.error("Admin contacts error:", err.code, "|", err.sqlMessage || err.message);
    res.status(500).json({ message: "Could not load messages." });
  }
});

// Delete one row. The table name comes from this fixed list, never from the request.
const ADMIN_TABLES = { volunteers: "volunteers", contacts: "contacts" };

app.delete("/api/admin/:table/:id", requireAdmin, async (req, res) => {
  const table = ADMIN_TABLES[req.params.table];
  const id = Number(req.params.id);
  if (!table || !Number.isInteger(id) || id < 1) {
    return res.status(400).json({ message: "Bad request." });
  }
  try {
    const [result] = await db.execute(`DELETE FROM ${table} WHERE id = ?`, [id]);
    if (!result.affectedRows) return res.status(404).json({ message: "Not found." });
    res.json({ message: "Deleted." });
  } catch (err) {
    console.error("Admin delete error:", err.code, "|", err.sqlMessage || err.message);
    res.status(500).json({ message: "Could not delete." });
  }
});

// Mark one row as handled (true) or not handled (false)
app.patch("/api/admin/:table/:id", requireAdmin, async (req, res) => {
  const table = ADMIN_TABLES[req.params.table];
  const id = Number(req.params.id);
  if (!table || !Number.isInteger(id) || id < 1 || typeof req.body.handled !== "boolean") {
    return res.status(400).json({ message: "Bad request." });
  }
  try {
    const [result] = await db.execute(`UPDATE ${table} SET handled = ? WHERE id = ?`, [req.body.handled ? 1 : 0, id]);
    if (!result.affectedRows) return res.status(404).json({ message: "Not found." });
    res.json({ message: "Updated." });
  } catch (err) {
    console.error("Admin update error:", err.code, "|", err.sqlMessage || err.message);
    res.status(500).json({ message: "Could not update." });
  }
});


// Start the server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});