// db/database.js
// Uses better-sqlite3 (synchronous SQLite — perfect for prototypes, no setup needed)

const Database = require("better-sqlite3");
const bcrypt = require("bcryptjs");
const path = require("path");

const DB_PATH = path.join(__dirname, "jikinge.db");

let db;

function getDb() {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL"); // Better concurrent read performance
    db.pragma("foreign_keys = ON");
  }
  return db;
}

function initDb() {
  const db = getDb();

  // ── USERS TABLE ──────────────────────────────────────────────────────────────
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL,
      email       TEXT UNIQUE NOT NULL,
      password    TEXT NOT NULL,
      role        TEXT NOT NULL DEFAULT 'user',
      mfa_secret  TEXT,
      mfa_enabled INTEGER NOT NULL DEFAULT 0,
      level       TEXT NOT NULL DEFAULT 'Beginner',
      points      INTEGER NOT NULL DEFAULT 0,
      created_at  TEXT NOT NULL DEFAULT (datetime('now')),
      last_login  TEXT
    );
  `);

  // ── MODULES TABLE ─────────────────────────────────────────────────────────────
  db.exec(`
    CREATE TABLE IF NOT EXISTS modules (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      title       TEXT NOT NULL,
      icon        TEXT NOT NULL,
      category    TEXT NOT NULL,
      duration    TEXT NOT NULL,
      difficulty  TEXT NOT NULL,
      xp          INTEGER NOT NULL DEFAULT 100,
      description TEXT NOT NULL,
      is_active   INTEGER NOT NULL DEFAULT 1,
      created_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // ── LESSONS TABLE ─────────────────────────────────────────────────────────────
  db.exec(`
    CREATE TABLE IF NOT EXISTS lessons (
      id          TEXT PRIMARY KEY,
      module_id   INTEGER NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
      title       TEXT NOT NULL,
      type        TEXT NOT NULL CHECK(type IN ('theory','lab')),
      duration    TEXT NOT NULL,
      content     TEXT NOT NULL,
      order_index INTEGER NOT NULL DEFAULT 0
    );
  `);

  // ── QUIZ QUESTIONS TABLE ──────────────────────────────────────────────────────
  db.exec(`
    CREATE TABLE IF NOT EXISTS quiz_questions (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      module_id   INTEGER NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
      question    TEXT NOT NULL,
      options     TEXT NOT NULL,
      answer      INTEGER NOT NULL,
      order_index INTEGER NOT NULL DEFAULT 0
    );
  `);

  // ── USER PROGRESS TABLE ───────────────────────────────────────────────────────
  db.exec(`
    CREATE TABLE IF NOT EXISTS user_progress (
      id                TEXT PRIMARY KEY,
      user_id           TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      module_id         INTEGER NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
      completed         INTEGER NOT NULL DEFAULT 0,
      quiz_score        INTEGER,
      xp_earned         INTEGER NOT NULL DEFAULT 0,
      completed_lessons TEXT NOT NULL DEFAULT '[]',
      started_at        TEXT NOT NULL DEFAULT (datetime('now')),
      completed_at      TEXT,
      UNIQUE(user_id, module_id)
    );
  `);

  // ── INCIDENT REPORTS TABLE ────────────────────────────────────────────────────
  db.exec(`
    CREATE TABLE IF NOT EXISTS incident_reports (
      id          TEXT PRIMARY KEY,
      reporter_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      type        TEXT NOT NULL,
      description TEXT NOT NULL,
      severity    TEXT NOT NULL CHECK(severity IN ('Low','Medium','High','Critical')),
      status      TEXT NOT NULL DEFAULT 'Pending' CHECK(status IN ('Pending','Under Review','Resolved')),
      location    TEXT NOT NULL DEFAULT 'Not specified',
      created_at  TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at  TEXT NOT NULL DEFAULT (datetime('now')),
      reviewed_by TEXT REFERENCES users(id)
    );
  `);

  // ── AUDIT LOG TABLE ───────────────────────────────────────────────────────────
  db.exec(`
    CREATE TABLE IF NOT EXISTS audit_log (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id    TEXT REFERENCES users(id),
      action     TEXT NOT NULL,
      detail     TEXT,
      ip_address TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // ─── SEED DATA ────────────────────────────────────────────────────────────────
  seedData(db);

  console.log("✅ Database initialised at:", DB_PATH);
  return db;
}

function seedData(db) {
  // Only seed if tables are empty
  const userCount = db.prepare("SELECT COUNT(*) as c FROM users").get().c;
  if (userCount > 0) return;

  console.log("🌱 Seeding database...");

  // ── SEED USERS ────────────────────────────────────────────────────────────────
  const hashedPassword = bcrypt.hashSync("Demo1234!", 10);
  const hashedAdmin    = bcrypt.hashSync("Admin1234!", 10);

  const insertUser = db.prepare(`
    INSERT INTO users (id, name, email, password, role, level, points)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  insertUser.run("user-001", "Neville Iregi",  "demo@alu.edu",             hashedPassword, "user",  "Intermediate", 340);
  insertUser.run("admin-001","Admin User",      "admin@jikinge.africa",     hashedAdmin,    "admin", "Admin",        0);
  insertUser.run("irt-001",  "Cyber Response",  "irt@jikinge.africa",       hashedAdmin,    "irt",   "Expert",       0);

  // ── SEED MODULES ─────────────────────────────────────────────────────────────
  const insertModule = db.prepare(`
    INSERT INTO modules (title, icon, category, duration, difficulty, xp, description)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const m1 = insertModule.run("Phishing Awareness",           "🎣", "Social Engineering", "25 min", "Beginner",     100, "Learn to identify and avoid phishing attacks — the #1 cyber threat in Africa.").lastInsertRowid;
  const m2 = insertModule.run("Password Security & MFA",      "🔐", "Authentication",      "20 min", "Beginner",      80, "Master strong password practices and multi-factor authentication.").lastInsertRowid;
  const m3 = insertModule.run("Malware & Ransomware",         "🦠", "Malware",             "30 min", "Intermediate", 120, "Understand how malware spreads and how to protect yourself.").lastInsertRowid;
  const m4 = insertModule.run("Safe Social Media & Online Scams","📱","Online Safety",     "22 min", "Beginner",      90, "Stay safe on social platforms and recognize online fraud.").lastInsertRowid;

  // ── SEED LESSONS ──────────────────────────────────────────────────────────────
  const insertLesson = db.prepare(`
    INSERT INTO lessons (id, module_id, title, type, duration, content, order_index)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  // Module 1 lessons
  insertLesson.run("1a", m1, "What is Phishing?", "theory", "8 min",
    `Phishing is a type of social engineering attack where attackers impersonate trusted entities to trick victims into revealing sensitive information such as passwords, credit card numbers, or personal data.\n\n**How it works:**\n- Attackers craft convincing emails, SMS, or social media messages\n- Messages appear to come from banks, government bodies, or known contacts\n- Victims are directed to fake websites that look legitimate\n- Credentials entered are captured by attackers\n\n**African Context:**\nIn Africa, phishing is the most reported cybercrime. Attackers often impersonate mobile money services like M-Pesa, local banks, or government agencies (like KRA in Kenya or SARS in South Africa).`, 0);

  insertLesson.run("1b", m1, "Types of Phishing", "theory", "10 min",
    `**Spear Phishing:** Targeted attacks tailored to a specific individual.\n\n**Smishing (SMS Phishing):** Phishing via SMS messages — extremely common in Africa due to high mobile usage.\n\n**Vishing (Voice Phishing):** Phone calls from attackers posing as bank representatives.\n\n**Clone Phishing:** Duplicating a legitimate email with malicious links.\n\n**Business Email Compromise (BEC):** Attackers impersonate executives to authorize fraudulent transfers.`, 1);

  insertLesson.run("1c", m1, "Spotting Phishing Emails", "lab", "7 min", "INTERACTIVE_LAB", 2);

  // Module 2 lessons
  insertLesson.run("2a", m2, "Why Passwords Fail", "theory", "6 min",
    `Passwords are still the primary authentication method, yet they are frequently compromised.\n\n**Weak Passwords:** Using names, birthdays, or simple sequences like "123456".\n\n**Password Reuse:** Using the same password across multiple accounts.\n\n**Credential Stuffing:** Attackers use breached password lists automatically.\n\n**Brute Force Attacks:** Automated tools trying millions of combinations per second.\n\n**Fact:** "123456" remains the most common password globally, used by over 23 million accounts.`, 0);

  insertLesson.run("2b", m2, "Building Strong Passwords", "theory", "7 min",
    `**The Formula for a Strong Password:**\n\n✅ At least 12 characters long\n✅ Mix of uppercase, lowercase, numbers, and symbols\n✅ No dictionary words or personal information\n✅ Unique for every account\n\n**Passphrases:** A string of random words is both memorable and secure.\n\n**Password Managers:** Tools like Bitwarden (free) store and generate unique strong passwords.`, 1);

  insertLesson.run("2c", m2, "Setting Up MFA", "lab", "7 min", "INTERACTIVE_LAB", 2);

  // Module 3 lessons
  insertLesson.run("3a", m3, "Types of Malware", "theory", "10 min",
    `**Malware** (malicious software) is any software designed to harm or compromise systems.\n\n🔴 **Ransomware:** Encrypts your files and demands payment.\n🔴 **Trojans:** Disguise themselves as legitimate software.\n🔴 **Spyware:** Silently collects sensitive data.\n🔴 **Adware:** Floods devices with unwanted ads.\n🔴 **Worms:** Self-replicating malware that spreads across networks.\n\n**African Impact:** Ransomware attacks on African healthcare and government systems have increased by 80% since 2022.`, 0);

  insertLesson.run("3b", m3, "Prevention & Response", "theory", "12 min",
    `**Preventing Malware Infections:**\n\n✅ Keep operating systems and software updated\n✅ Use reputable antivirus software\n✅ Only download software from official sources\n✅ Be cautious with email attachments\n✅ Regularly backup data\n✅ Avoid pirated software\n\n**If Infected:**\n1. Disconnect from the network immediately\n2. Do NOT pay ransoms\n3. Report to your IT team\n4. Restore from clean backups\n5. Document the incident`, 1);

  insertLesson.run("3c", m3, "Malware Scenario Lab", "lab", "8 min", "INTERACTIVE_LAB", 2);

  // Module 4 lessons
  insertLesson.run("4a", m4, "Social Media Risks", "theory", "8 min",
    `Social media platforms are goldmines for cybercriminals.\n\n**Social Engineering:** Attackers use profile details to craft convincing attacks.\n\n**Account Takeovers:** Weak passwords and no MFA leads to compromise.\n\n**Digital Sextortion:** A growing threat in Africa — manipulating victims using intimate images.\n\n**Romance Scams:** Fake profiles build relationships before requesting money.\n\n**Best Practices:**\n- Review privacy settings regularly\n- Be selective about what you share publicly\n- Verify identities before sending money online`, 0);

  insertLesson.run("4b", m4, "Recognizing Online Scams", "theory", "8 min",
    `**"Too Good to Be True" Scams:** Unrealistic job offers, lottery wins, or investment opportunities.\n\n**Advance Fee Fraud (419 Scams):** Victim is promised a large sum if they pay a small "processing fee" upfront.\n\n**Fake Online Shopping:** Counterfeit sites that take payment but never deliver.\n\n**Mobile Money Scams:** Fake M-Pesa or Airtel Money reversal requests.\n\n**Red Flags:**\n🚩 Requests for upfront payment\n🚩 Pressure to act quickly\n🚩 Deals that seem too profitable\n🚩 Requests for personal information`, 1);

  insertLesson.run("4c", m4, "Scam Identification Lab", "lab", "6 min", "INTERACTIVE_LAB", 2);

  // ── SEED QUIZ QUESTIONS ───────────────────────────────────────────────────────
  const insertQuiz = db.prepare(`
    INSERT INTO quiz_questions (module_id, question, options, answer, order_index)
    VALUES (?, ?, ?, ?, ?)
  `);

  // Module 1 quiz
  insertQuiz.run(m1, "Which of the following is a common sign of a phishing email?",       JSON.stringify(["Professional logo","Urgent language demanding immediate action","Clear sender name","Proper grammar"]), 1, 0);
  insertQuiz.run(m1, "What is 'Smishing'?",                                                  JSON.stringify(["Phishing via email","Phishing via SMS","Phishing via phone calls","Phishing via social media"]), 1, 1);
  insertQuiz.run(m1, "You receive an email from 'KRA-Tax@gmail.com' asking for your PIN. What should you do?", JSON.stringify(["Reply with your PIN","Click the link to verify","Report it as phishing and delete","Forward to colleagues"]), 2, 2);
  insertQuiz.run(m1, "Business Email Compromise (BEC) primarily targets:",                   JSON.stringify(["Home users","Children","Organizations' financial processes","Gaming accounts"]), 2, 3);

  // Module 2 quiz
  insertQuiz.run(m2, "Which password is the strongest?",              JSON.stringify(["Password123","neville1998","Tr0pic@l-Savanna-99!","qwerty"]), 2, 0);
  insertQuiz.run(m2, "What is credential stuffing?",                  JSON.stringify(["Creating new credentials","Using breached passwords on other sites","Stuffing credentials in a form","Encrypting passwords"]), 1, 1);
  insertQuiz.run(m2, "What does MFA stand for?",                      JSON.stringify(["Multiple Factor Access","Multi-Factor Authentication","Main File Access","Managed Feature Account"]), 1, 2);
  insertQuiz.run(m2, "A password manager helps by:",                  JSON.stringify(["Sharing passwords with friends","Storing and generating unique strong passwords","Making passwords shorter","Bypassing MFA"]), 1, 3);

  // Module 3 quiz
  insertQuiz.run(m3, "What does ransomware do?",                      JSON.stringify(["Speeds up your computer","Encrypts files and demands payment","Deletes your browser history","Blocks social media"]), 1, 0);
  insertQuiz.run(m3, "The safest source for downloading software is:", JSON.stringify(["Torrent sites","Random websites","Official developer/vendor websites","Email attachments"]), 2, 1);
  insertQuiz.run(m3, "If your device is infected with ransomware, you should first:", JSON.stringify(["Pay the ransom","Continue working normally","Disconnect from the network","Download more antivirus"]), 2, 2);
  insertQuiz.run(m3, "Which action BEST prevents malware infections?", JSON.stringify(["Disabling your firewall","Keeping software updated and backing up data","Using the same password everywhere","Ignoring software update notifications"]), 1, 3);

  // Module 4 quiz
  insertQuiz.run(m4, "Digital sextortion involves:",                  JSON.stringify(["Gaming cheats","Manipulating victims with intimate images for money","Sharing videos online","Hacking gaming accounts"]), 1, 0);
  insertQuiz.run(m4, "A stranger online offers $50,000 if you send $500 first. This is most likely:", JSON.stringify(["A legitimate business offer","Advance Fee Fraud scam","A government grant","A lottery win"]), 1, 1);
  insertQuiz.run(m4, "Which is a red flag for online scams?",          JSON.stringify(["Clear refund policy","Pressure to act immediately","Verified seller badge","Secure payment page"]), 1, 2);
  insertQuiz.run(m4, "Mobile money scams in East Africa often involve:", JSON.stringify(["Legitimate bank transfers","Fake reversal requests","Official government payments","Airtime top-ups"]), 1, 3);

  // ── SEED SAMPLE INCIDENTS ─────────────────────────────────────────────────────
  const insertReport = db.prepare(`
    INSERT INTO incident_reports (id, reporter_id, type, description, severity, status, location, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertReport.run("rpt-001","user-001","Phishing Email",       "Received email claiming to be from ALU IT department asking for login credentials. Sender: alu-it@gmail.com", "High",     "Under Review","Kigali, Rwanda",  "2026-01-22 08:00:00");
  insertReport.run("rpt-002","user-001","Mobile Money Scam",    "WhatsApp message claiming M-Pesa reversal needed. Asked to share OTP code.",                                   "Critical", "Resolved",   "Nairobi, Kenya",  "2026-01-20 14:30:00");
  insertReport.run("rpt-003","user-001","Suspicious Link",      "LinkedIn message with a link claiming to offer cybersecurity job. URL redirects to unknown domain.",           "Medium",   "Pending",    "Kigali, Rwanda",  "2026-01-25 10:15:00");

  console.log("✅ Seed data inserted.");
}

module.exports = { getDb, initDb };
