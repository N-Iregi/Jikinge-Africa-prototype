// routes/auth.js
const express  = require("express");
const bcrypt   = require("bcryptjs");
const jwt      = require("jsonwebtoken");
const speakeasy = require("speakeasy");
const { v4: uuidv4 } = require("uuid");
const { getDb } = require("../db/database");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

// ── POST /api/auth/register ───────────────────────────────────────────────────
router.post("/register", (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: "Name, email, and password are required." });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: "Password must be at least 8 characters." });
  }

  const db = getDb();
  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (existing) {
    return res.status(409).json({ error: "An account with this email already exists." });
  }

  const hashedPassword = bcrypt.hashSync(password, 12);
  const userId = uuidv4();
  const avatar = name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);

  // Generate a real TOTP MFA secret for this user
  const mfaSecret = speakeasy.generateSecret({ name: `JikingeAfrica (${email})` });

  db.prepare(`
    INSERT INTO users (id, name, email, password, mfa_secret)
    VALUES (?, ?, ?, ?, ?)
  `).run(userId, name, email, hashedPassword, mfaSecret.base32);

  // Log action
  db.prepare("INSERT INTO audit_log (user_id, action, detail, ip_address) VALUES (?,?,?,?)")
    .run(userId, "REGISTER", `New user registered: ${email}`, req.ip);

  return res.status(201).json({
    message: "Account created successfully. Please sign in.",
    mfaSecret: mfaSecret.base32,        // In production, show QR code only once
    mfaOtpauthUrl: mfaSecret.otpauth_url
  });
});

// ── POST /api/auth/login ──────────────────────────────────────────────────────
// Step 1: Verify email + password, return a short-lived pre-auth token
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const db = getDb();
  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);

  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  // Issue a short-lived pre-auth token (valid for 5 min, only for MFA step)
  const preAuthToken = jwt.sign(
    { userId: user.id, stage: "pre-mfa" },
    process.env.JWT_SECRET,
    { expiresIn: "5m" }
  );

  // Generate a current TOTP code to return (simulates authenticator app)
  const currentCode = speakeasy.totp({
    secret: user.mfa_secret,
    encoding: "base32"
  });

  return res.json({
    preAuthToken,
    simulatedMfaCode: currentCode, // In a real app, user gets this from their authenticator app
    message: "Password verified. Please complete MFA."
  });
});

// ── POST /api/auth/verify-mfa ─────────────────────────────────────────────────
// Step 2: Verify TOTP code, issue full JWT
router.post("/verify-mfa", (req, res) => {
  const { preAuthToken, mfaCode } = req.body;

  if (!preAuthToken || !mfaCode) {
    return res.status(400).json({ error: "Pre-auth token and MFA code are required." });
  }

  let decoded;
  try {
    decoded = jwt.verify(preAuthToken, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ error: "Pre-auth token is invalid or expired." });
  }

  if (decoded.stage !== "pre-mfa") {
    return res.status(401).json({ error: "Invalid token stage." });
  }

  const db = getDb();
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(decoded.userId);
  if (!user) return res.status(404).json({ error: "User not found." });

  // Verify TOTP code (30-second window, ±1 step tolerance)
  const verified = speakeasy.totp.verify({
    secret: user.mfa_secret,
    encoding: "base32",
    token: mfaCode,
    window: 1
  });

  if (!verified) {
    return res.status(401).json({ error: "Incorrect verification code. Please try again." });
  }

  // Update last login
  db.prepare("UPDATE users SET last_login = datetime('now') WHERE id = ?").run(user.id);

  // Log successful login
  db.prepare("INSERT INTO audit_log (user_id, action, detail, ip_address) VALUES (?,?,?,?)")
    .run(user.id, "LOGIN", `Successful login: ${user.email}`, req.ip);

  // Issue full access token
  const token = jwt.sign(
    { userId: user.id, email: user.email, role: user.role, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "14d" }
  );

  const avatar = user.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);

  return res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      level: user.level,
      points: user.points,
      avatar,
      joined: user.created_at.split(" ")[0]
    }
  });
});

// ── GET /api/auth/me ──────────────────────────────────────────────────────────
router.get("/me", authenticate, (req, res) => {
  const db = getDb();
  const user = db.prepare("SELECT id, name, email, role, level, points, created_at FROM users WHERE id = ?").get(req.user.userId);
  if (!user) return res.status(404).json({ error: "User not found." });

  const avatar = user.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
  res.json({ ...user, avatar, joined: user.created_at.split(" ")[0] });
});

module.exports = router;
