import { useState, useEffect, useCallback } from "react";

const USERS_DB = [
  { id: 1, email: "demo@alu.edu", password: "Demo1234!", name: "Neville Iregi", role: "user", initials: "NI", joined: "2026-01-10", points: 340, level: "Intermediate" },
  { id: 2, email: "admin@jikinge.africa", password: "Admin1234!", name: "Admin User", role: "admin", initials: "AU", joined: "2025-12-01", points: 0, level: "Admin" },
];

const MODULES = [
  {
    id: 1, title: "Phishing Awareness", tag: "SOCIAL ENGINEERING",
    duration: "25 min", difficulty: "Beginner", xp: 100,
    description: "Identify and neutralise phishing attacks — the leading cyber threat vector across Africa.",
    lessons: [
      { id: "1a", title: "What is Phishing?", type: "theory", duration: "8 min", content: `Phishing is a social engineering attack where adversaries impersonate trusted entities to extract sensitive credentials, financial information, or system access.\n\n**Attack Mechanics**\nAdversaries craft convincing communications that appear to originate from legitimate institutions. Victims are directed to spoofed interfaces where credentials are harvested silently.\n\n**African Threat Landscape**\nPhishing accounts for the majority of reported cybercrimes across East and West Africa. Common impersonation targets include M-Pesa, Equity Bank, KRA (Kenya), SARS (South Africa), and government e-services portals.\n\n**Indicators of Compromise**\n- Sender domain mismatch (e.g. kra-refund@gmail.com vs official @kra.go.ke)\n- Urgency framing designed to suppress critical thinking\n- Requests for credentials, PINs, or OTP codes\n- Redirect URLs that do not match the purported organisation` },
      { id: "1b", title: "Phishing Variants", type: "theory", duration: "10 min", content: `**Spear Phishing**\nHighly targeted attacks built around OSINT gathered from social media and public records. Personalised details increase victim compliance rates significantly.\n\n**Smishing**\nSMS-based phishing. Prevalence is elevated across Africa due to high mobile penetration.\n\n**Vishing**\nVoice phishing via phone calls. Attackers impersonate bank fraud departments, government agencies, or IT support.\n\n**Business Email Compromise (BEC)**\nAdversaries compromise or spoof executive email accounts to authorise fraudulent wire transfers.\n\n**Clone Phishing**\nLegitimate emails are duplicated with malicious links substituted for authentic ones.` },
      { id: "1c", title: "Detection Lab", type: "lab", duration: "7 min", content: "INTERACTIVE_LAB" },
    ],
    quiz: [
      { q: "Which characteristic most reliably identifies a phishing email?", options: ["The email contains a company logo", "The sender domain does not match the claimed organisation", "The email was marked as important", "The email arrived outside business hours"], answer: 1 },
      { q: "Smishing refers to phishing conducted via:", options: ["Email", "SMS messages", "Voice calls", "Social media direct messages"], answer: 1 },
      { q: "You receive an email from 'KRA-Tax@gmail.com' demanding you claim a refund. Correct response:", options: ["Click the link to verify eligibility", "Reply requesting more information", "Report as phishing and delete without clicking", "Forward to colleagues to warn them"], answer: 2 },
      { q: "Business Email Compromise primarily targets:", options: ["Personal social media accounts", "Gaming platforms", "Organisational financial processes and wire transfers", "Consumer banking portals"], answer: 2 },
    ],
  },
  {
    id: 2, title: "Authentication & Passwords", tag: "ACCESS CONTROL",
    duration: "20 min", difficulty: "Beginner", xp: 80,
    description: "Design robust authentication practices and implement multi-factor verification.",
    lessons: [
      { id: "2a", title: "Why Passwords Fail", type: "theory", duration: "6 min", content: `Passwords remain the primary authentication mechanism yet represent the weakest link in most security architectures.\n\n**Systemic Vulnerabilities**\n\nWeak credential selection persists because users optimise for memorability over entropy. Dictionary words, birth years, and sequential patterns remain dominant.\n\nCredential reuse across services means a single breach propagates access across an entire digital identity.\n\nBrute force attacks against poorly rate-limited systems can exhaustively test millions of combinations per second.\n\n**Statistical Reality**\n"123456" remains the most frequently used password globally, present in hundreds of millions of breach records.` },
      { id: "2b", title: "Strong Credential Design", type: "theory", duration: "7 min", content: `**Minimum Viable Strength**\nA secure password requires a minimum of 12 characters combining uppercase, lowercase, numerals, and symbols. No dictionary words. No personal identifiers.\n\n**Passphrases**\nA sequence of random unrelated words provides both high entropy and memorability. "Copper-Baobab-Rainfall-47" is computationally stronger than "P@ssw0rd1".\n\n**Password Managers**\nBitwarden (open source, free) and similar tools generate and store unique high-entropy credentials per service.\n\n**Operational Rules**\n- Never disclose credentials to any party, including IT support\n- Rotate credentials immediately upon any suspected compromise\n- Never use the same credential across two services` },
      { id: "2c", title: "MFA Configuration Lab", type: "lab", duration: "7 min", content: "INTERACTIVE_LAB" },
    ],
    quiz: [
      { q: "Which credential demonstrates the highest entropy?", options: ["Password123", "neville1998", "Tr0pic@l-Savanna-99!", "qwerty"], answer: 2 },
      { q: "Credential stuffing attacks function by:", options: ["Generating random passwords algorithmically", "Testing breached credentials from one service against other services", "Intercepting credentials in transit", "Social engineering help desk staff"], answer: 1 },
      { q: "Multi-factor authentication requires:", options: ["Two different passwords", "A password and at least one additional verification factor", "Biometric data only", "A hardware security key only"], answer: 1 },
      { q: "A password manager mitigates risk by:", options: ["Encrypting your email communications", "Eliminating credential reuse through unique generated passwords per service", "Blocking phishing websites automatically", "Bypassing MFA requirements"], answer: 1 },
    ],
  },
  {
    id: 3, title: "Malware & Ransomware", tag: "MALICIOUS SOFTWARE",
    duration: "30 min", difficulty: "Intermediate", xp: 120,
    description: "Understand malware propagation vectors and implement effective defensive postures.",
    lessons: [
      { id: "3a", title: "Malware Taxonomy", type: "theory", duration: "10 min", content: `Malware encompasses all software designed to compromise, damage, or gain unauthorised access to systems.\n\n**Ransomware**\nEncrypts victim files and demands payment for decryption keys. African healthcare systems have seen an 80% increase in ransomware incidents since 2022.\n\n**Trojans**\nMasquerade as legitimate software to establish persistent access. Often delivered via pirated software.\n\n**Spyware**\nOperates silently, exfiltrating keystrokes, screenshots, and stored credentials.\n\n**Worms**\nSelf-replicating code that propagates across networks without user interaction.\n\n**Adware**\nFrequently bundled with free software; often serves as a delivery mechanism for more destructive payloads.` },
      { id: "3b", title: "Prevention & Response", type: "theory", duration: "12 min", content: `**Preventive Controls**\n\nKeep all operating systems and software patched. Unpatched vulnerabilities are the primary initial access vector for the majority of malware campaigns.\n\nMaintain current antivirus and endpoint detection software.\n\nSource software exclusively from verified publishers. Pirated software is the leading malware delivery mechanism in Africa.\n\nImplement a 3-2-1 backup strategy: three copies of data, two different media types, one stored offline.\n\n**Incident Response Protocol**\n\n1. Isolate — disconnect the affected system from all networks immediately\n2. Contain — prevent lateral movement to other systems\n3. Do not pay ransoms — payment does not guarantee recovery\n4. Notify — report to your security team and relevant authorities\n5. Recover — restore from clean, verified backups\n6. Document — record the full incident timeline` },
      { id: "3c", title: "Incident Response Drill", type: "lab", duration: "8 min", content: "INTERACTIVE_LAB" },
    ],
    quiz: [
      { q: "Ransomware's primary impact on victim systems is:", options: ["Accelerating system performance", "Encrypting files and demanding payment for decryption", "Displaying unwanted advertisements", "Blocking social media access"], answer: 1 },
      { q: "The safest source for software installation is:", options: ["Torrent indexing sites", "Third-party download aggregators", "The official developer or vendor website", "Email attachments from colleagues"], answer: 2 },
      { q: "Upon discovering a ransomware infection, the immediate priority is:", options: ["Pay the ransom to restore operations quickly", "Continue working to complete critical tasks first", "Disconnect the affected system from all networks", "Install additional antivirus software"], answer: 2 },
      { q: "Which practice most effectively reduces ransomware recovery time?", options: ["Maintaining up-to-date offline backups", "Keeping the ransom payment ready", "Using the same password across fewer accounts", "Disabling automatic updates"], answer: 0 },
    ],
  },
  {
    id: 4, title: "Online Fraud & Social Engineering", tag: "FRAUD AWARENESS",
    duration: "22 min", difficulty: "Beginner", xp: 90,
    description: "Recognise advance fee fraud, mobile money scams, and digital sextortion tactics.",
    lessons: [
      { id: "4a", title: "Social Media Attack Surface", type: "theory", duration: "8 min", content: `Social media profiles constitute a rich intelligence source for adversaries conducting targeted social engineering attacks.\n\n**Reconnaissance Value**\nPublicly available information — employer, location, family names, travel patterns — provides raw material for personalised attacks.\n\n**Account Compromise**\nWeak authentication combined with credential reuse makes social media account takeover trivial.\n\n**Digital Sextortion**\nA rapidly escalating threat across East Africa. Adversaries obtain intimate imagery through deception and coerce victims financially. Interpol classifies this among the fastest-growing cybercrime categories on the continent.\n\n**Romance Fraud**\nLong-duration social engineering operations where adversaries cultivate trust over weeks before introducing financial requests.` },
      { id: "4b", title: "Fraud Pattern Recognition", type: "theory", duration: "8 min", content: `**Advance Fee Fraud (419)**\nVictims are promised substantial returns contingent on an initial "processing" payment. The promised sum never materialises.\n\n**Mobile Money Fraud**\nHighly prevalent across East Africa. Common variants include:\n- Fake M-Pesa reversal requests soliciting OTP codes\n- Impersonation of Safaricom or Airtel customer service\n- Fraudulent "wrong transfer" scenarios requiring the victim to send funds\n\n**Fraudulent E-Commerce**\nCounterfeit storefronts accepting payment without fulfilling orders.\n\n**Universal Warning Indicators**\n- Any request for upfront payment in exchange for a promised benefit\n- Artificial time pressure designed to prevent deliberation\n- Disproportionate return relative to any investment or effort\n- Requests for OTP codes, PINs, or login credentials` },
      { id: "4c", title: "Fraud Recognition Lab", type: "lab", duration: "6 min", content: "INTERACTIVE_LAB" },
    ],
    quiz: [
      { q: "Digital sextortion involves:", options: ["Hacking gaming accounts for virtual currency", "Coercing victims financially using intimate imagery as leverage", "Distributing pirated video content", "Intercepting video calls"], answer: 1 },
      { q: "An unsolicited message promising $50,000 if you first send $500 is classified as:", options: ["A legitimate investment opportunity", "Advance fee fraud", "A government grant programme", "A bank promotional offer"], answer: 1 },
      { q: "Which characteristic most reliably indicates a fraudulent proposition?", options: ["A clearly stated refund policy", "Demand for immediate action before the offer expires", "A verified seller badge from the platform", "Payment processed through a secure checkout"], answer: 1 },
      { q: "Mobile money fraud in East Africa most commonly involves:", options: ["Legitimate interbank transfer errors", "Fabricated reversal requests designed to obtain OTP codes", "Official government disbursements", "Standard airtime purchase confirmations"], answer: 1 },
    ],
  },
];

const INCIDENT_REPORTS = [
  { id: 1, reporter: "N. Iregi", type: "Phishing Email", description: "Email purportedly from ALU IT requesting login credential verification. Sender domain: alu-it@gmail.com (non-institutional)", severity: "High", status: "Under Review", date: "2026-01-22", location: "Kigali, Rwanda" },
  { id: 2, reporter: "SME Owner", type: "Mobile Money Fraud", description: "WhatsApp message claiming M-Pesa reversal required. Victim solicited for OTP disclosure.", severity: "Critical", status: "Resolved", date: "2026-01-20", location: "Nairobi, Kenya" },
  { id: 3, reporter: "N. Iregi", type: "Suspicious Redirect", description: "LinkedIn message containing link purporting to offer cybersecurity employment. URL resolves to unregistered domain.", severity: "Medium", status: "Pending", date: "2026-01-25", location: "Kigali, Rwanda" },
];

const css = `
@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:ital,wght@0,300;0,400;0,500;0,600;1,300&family=Instrument+Serif:ital@0;1&family=IBM+Plex+Sans:wght@300;400;500;600&display=swap');
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
:root {
  --bg:#0a0b0d; --bg1:#0f1114; --bg2:#141720; --bg3:#1a1e2a; --bg4:#1f2435;
  --line:rgba(255,255,255,0.06); --line2:rgba(255,255,255,0.1); --line3:rgba(255,255,255,0.18);
  --text:#c8cdd8; --text2:#8892a4; --text3:#505a6e; --text-inv:#0a0b0d;
  --green:#00ff88; --green-dim:rgba(0,255,136,0.08); --green-mid:rgba(0,255,136,0.15); --green-glow:rgba(0,255,136,0.25);
  --red:#ff3b5c; --red-dim:rgba(255,59,92,0.08); --amber:#ffb020; --amber-dim:rgba(255,176,32,0.08);
  --blue:#4d9eff; --blue-dim:rgba(77,158,255,0.08);
  --mono:'IBM Plex Mono',monospace; --serif:'Instrument Serif',serif; --sans:'IBM Plex Sans',sans-serif;
  --r:4px; --r2:6px;
}
html,body{background:var(--bg);color:var(--text);font-family:var(--sans);height:100%;overflow-x:hidden;font-size:14px;line-height:1.6;}
::-webkit-scrollbar{width:4px;} ::-webkit-scrollbar-track{background:transparent;} ::-webkit-scrollbar-thumb{background:var(--bg4);border-radius:2px;}
.app{display:flex;height:100vh;overflow:hidden;}
.sidebar{width:220px;min-width:220px;background:var(--bg1);border-right:1px solid var(--line);display:flex;flex-direction:column;position:relative;overflow:hidden;}
.sidebar::before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(255,255,255,0.012) 2px,rgba(255,255,255,0.012) 4px);pointer-events:none;}
.sidebar-top{padding:28px 20px 24px;border-bottom:1px solid var(--line);position:relative;}
.logo-wordmark{font-family:var(--mono);font-size:15px;font-weight:600;letter-spacing:0.08em;color:var(--green);}
.logo-sub{font-family:var(--mono);font-size:9px;font-weight:400;letter-spacing:0.2em;color:var(--text3);text-transform:uppercase;margin-top:2px;}
.nav{padding:16px 12px;flex:1;}
.nav-group-label{font-family:var(--mono);font-size:9px;letter-spacing:0.18em;color:var(--text3);text-transform:uppercase;padding:0 8px 8px;margin-top:4px;}
.nav-item{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:var(--r);cursor:pointer;font-size:13px;font-weight:400;color:var(--text2);transition:all 0.12s;margin-bottom:1px;position:relative;font-family:var(--sans);letter-spacing:0.01em;}
.nav-item:hover{background:var(--bg3);color:var(--text);}
.nav-item.active{background:var(--green-dim);color:var(--green);}
.nav-item.active::before{content:'';position:absolute;left:0;top:4px;bottom:4px;width:2px;background:var(--green);border-radius:0 1px 1px 0;}
.nav-icon{width:16px;height:16px;flex-shrink:0;display:flex;align-items:center;justify-content:center;}
.nav-badge{margin-left:auto;background:var(--red);color:white;font-family:var(--mono);font-size:9px;font-weight:600;padding:1px 5px;border-radius:10px;min-width:16px;text-align:center;}
.sidebar-bottom{padding:14px 12px;border-top:1px solid var(--line);}
.user-row{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:var(--r);cursor:pointer;transition:background 0.12s;}
.user-row:hover{background:var(--bg3);}
.initials{width:30px;height:30px;border-radius:50%;border:1px solid var(--green);display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:11px;font-weight:600;color:var(--green);flex-shrink:0;background:var(--green-dim);}
.user-meta{flex:1;min-width:0;}
.user-name-sm{font-size:12px;font-weight:500;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.user-role-sm{font-family:var(--mono);font-size:9px;color:var(--text3);letter-spacing:0.1em;}
.sign-out-btn{width:100%;margin-top:8px;padding:7px 10px;background:transparent;border:1px solid var(--line2);border-radius:var(--r);cursor:pointer;font-family:var(--mono);font-size:10px;letter-spacing:0.08em;color:var(--text3);transition:all 0.12s;text-align:center;}
.sign-out-btn:hover{border-color:var(--line3);color:var(--text2);background:var(--bg3);}
.main{flex:1;overflow-y:auto;display:flex;flex-direction:column;}
.topbar{background:var(--bg1);border-bottom:1px solid var(--line);padding:0 32px;height:52px;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:10;flex-shrink:0;}
.topbar-breadcrumb{font-family:var(--mono);font-size:10px;letter-spacing:0.12em;color:var(--text3);text-transform:uppercase;}
.topbar-sep{color:var(--text3);font-family:var(--mono);font-size:10px;margin:0 6px;}
.topbar-page{font-family:var(--mono);font-size:11px;letter-spacing:0.1em;color:var(--text2);text-transform:uppercase;}
.topbar-right{display:flex;align-items:center;gap:8px;}
.topbar-btn{width:32px;height:32px;border-radius:var(--r);background:transparent;border:1px solid var(--line);display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all 0.12s;color:var(--text3);}
.topbar-btn:hover{background:var(--bg3);border-color:var(--line2);color:var(--text2);}
.status-dot{width:6px;height:6px;border-radius:50%;background:var(--green);box-shadow:0 0 6px var(--green);animation:pulse-dot 2.5s ease-in-out infinite;}
@keyframes pulse-dot{0%,100%{opacity:1;}50%{opacity:0.4;}}
.page{padding:32px;max-width:1080px;flex:1;}
.page-header{margin-bottom:32px;}
.page-eyebrow{font-family:var(--mono);font-size:9px;letter-spacing:0.2em;color:var(--green);text-transform:uppercase;margin-bottom:6px;}
.page-title{font-family:var(--serif);font-size:28px;font-weight:400;color:var(--text);line-height:1.2;margin-bottom:6px;}
.page-subtitle{font-size:13px;color:var(--text2);}
.section-hd{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:16px;padding-bottom:12px;border-bottom:1px solid var(--line);}
.section-title{font-family:var(--mono);font-size:10px;letter-spacing:0.15em;color:var(--text2);text-transform:uppercase;}
.section-count{font-family:var(--mono);font-size:10px;color:var(--text3);}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:16px;}
.g3{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;}
.g4{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;}
.card{background:var(--bg1);border:1px solid var(--line);border-radius:var(--r2);padding:20px;}
.card-sm{padding:14px;} .card-flush{padding:0;overflow:hidden;}
.stat-card{background:var(--bg1);border:1px solid var(--line);border-radius:var(--r2);padding:18px 20px;position:relative;overflow:hidden;}
.stat-card::after{content:'';position:absolute;top:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,var(--green-mid),transparent);}
.stat-val{font-family:var(--mono);font-size:26px;font-weight:600;line-height:1;margin-bottom:4px;color:var(--text);}
.stat-val.green{color:var(--green);} .stat-val.amber{color:var(--amber);} .stat-val.blue{color:var(--blue);} .stat-val.red{color:var(--red);}
.stat-lbl{font-family:var(--mono);font-size:9px;letter-spacing:0.12em;color:var(--text3);text-transform:uppercase;}
.module-card{background:var(--bg1);border:1px solid var(--line);border-radius:var(--r2);padding:22px;cursor:pointer;transition:all 0.15s;position:relative;}
.module-card:hover{border-color:var(--line3);background:var(--bg2);}
.module-card.done{border-left:2px solid var(--green);}
.module-tag{font-family:var(--mono);font-size:9px;letter-spacing:0.15em;color:var(--text3);text-transform:uppercase;margin-bottom:10px;display:flex;align-items:center;gap:6px;}
.module-tag::before{content:'';display:block;width:4px;height:4px;background:var(--green);border-radius:50%;flex-shrink:0;}
.module-title{font-family:var(--serif);font-size:18px;font-weight:400;color:var(--text);margin-bottom:8px;line-height:1.3;}
.module-desc{font-size:12px;color:var(--text2);line-height:1.5;margin-bottom:16px;}
.module-meta{display:flex;gap:10px;flex-wrap:wrap;}
.module-chip{font-family:var(--mono);font-size:9px;letter-spacing:0.08em;color:var(--text3);padding:3px 7px;border:1px solid var(--line2);border-radius:2px;text-transform:uppercase;}
.module-chip.g{color:var(--green);border-color:rgba(0,255,136,0.2);}
.module-chip.a{color:var(--amber);border-color:rgba(255,176,32,0.2);}
.module-status{position:absolute;top:16px;right:16px;}
.pbar{height:2px;background:var(--bg4);border-radius:1px;margin-top:14px;}
.pbar-fill{height:100%;background:var(--green);border-radius:1px;transition:width 0.4s ease;}
.pbar-label{display:flex;justify-content:space-between;font-family:var(--mono);font-size:9px;color:var(--text3);margin-top:4px;}
.tag{display:inline-flex;align-items:center;padding:2px 7px;border-radius:2px;font-family:var(--mono);font-size:9px;font-weight:500;letter-spacing:0.08em;text-transform:uppercase;}
.tag-green{background:var(--green-dim);color:var(--green);border:1px solid rgba(0,255,136,0.2);}
.tag-amber{background:var(--amber-dim);color:var(--amber);border:1px solid rgba(255,176,32,0.2);}
.tag-red{background:var(--red-dim);color:var(--red);border:1px solid rgba(255,59,92,0.2);}
.tag-blue{background:var(--blue-dim);color:var(--blue);border:1px solid rgba(77,158,255,0.2);}
.tag-muted{background:var(--bg3);color:var(--text3);border:1px solid var(--line2);}
.btn{display:inline-flex;align-items:center;gap:6px;padding:8px 16px;border-radius:var(--r);font-family:var(--mono);font-size:11px;font-weight:500;letter-spacing:0.06em;cursor:pointer;transition:all 0.12s;border:none;outline:none;text-transform:uppercase;}
.btn:disabled{opacity:0.4;cursor:not-allowed;}
.btn-primary{background:var(--green);color:var(--text-inv);}
.btn-primary:hover:not(:disabled){box-shadow:0 0 16px var(--green-glow);}
.btn-ghost{background:transparent;color:var(--text2);border:1px solid var(--line2);}
.btn-ghost:hover:not(:disabled){background:var(--bg3);border-color:var(--line3);color:var(--text);}
.btn-danger-ghost{background:transparent;color:var(--red);border:1px solid rgba(255,59,92,0.2);}
.btn-danger-ghost:hover:not(:disabled){background:var(--red-dim);}
.btn-sm{padding:5px 11px;font-size:9px;}
.form-field{margin-bottom:16px;}
.form-label{display:block;font-family:var(--mono);font-size:9px;letter-spacing:0.12em;color:var(--text3);text-transform:uppercase;margin-bottom:6px;}
.form-input{width:100%;padding:9px 12px;background:var(--bg2);border:1px solid var(--line2);border-radius:var(--r);color:var(--text);font-family:var(--sans);font-size:13px;outline:none;transition:border-color 0.12s;}
.form-input:focus{border-color:var(--green);}
.form-input::placeholder{color:var(--text3);}
.form-textarea{width:100%;padding:9px 12px;background:var(--bg2);border:1px solid var(--line2);border-radius:var(--r);color:var(--text);font-family:var(--sans);font-size:13px;outline:none;resize:vertical;min-height:90px;transition:border-color 0.12s;}
.form-textarea:focus{border-color:var(--green);}
.form-select{width:100%;padding:9px 12px;background:var(--bg2);border:1px solid var(--line2);border-radius:var(--r);color:var(--text);font-family:var(--sans);font-size:13px;outline:none;cursor:pointer;appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' fill='none'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%23505a6e' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 12px center;transition:border-color 0.12s;}
.form-select:focus{border-color:var(--green);}
.form-error{font-family:var(--mono);font-size:10px;color:var(--red);margin-top:4px;letter-spacing:0.05em;}
.tabs{display:flex;gap:0;border-bottom:1px solid var(--line);margin-bottom:24px;}
.tab{padding:10px 18px;cursor:pointer;font-family:var(--mono);font-size:10px;letter-spacing:0.1em;color:var(--text3);text-transform:uppercase;border-bottom:2px solid transparent;margin-bottom:-1px;transition:all 0.12s;}
.tab:hover{color:var(--text2);}
.tab.active{color:var(--green);border-bottom-color:var(--green);}
.tbl{width:100%;border-collapse:collapse;}
.tbl th{text-align:left;padding:10px 16px;font-family:var(--mono);font-size:9px;letter-spacing:0.12em;color:var(--text3);text-transform:uppercase;border-bottom:1px solid var(--line);font-weight:500;}
.tbl td{padding:12px 16px;border-bottom:1px solid var(--line);font-size:13px;vertical-align:middle;}
.tbl tr:last-child td{border-bottom:none;}
.tbl tbody tr:hover td{background:var(--bg2);}
.overlay{position:fixed;inset:0;background:rgba(0,0,0,0.8);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;z-index:100;}
.modal{background:var(--bg1);border:1px solid var(--line2);border-radius:var(--r2);width:760px;max-width:95vw;max-height:90vh;overflow-y:auto;padding:32px;position:relative;}
.modal-close{position:absolute;top:18px;right:18px;width:28px;height:28px;border-radius:var(--r);background:var(--bg3);border:1px solid var(--line);display:flex;align-items:center;justify-content:center;cursor:pointer;font-family:var(--mono);font-size:12px;color:var(--text3);transition:all 0.12s;}
.modal-close:hover{background:var(--bg4);color:var(--text);}
.auth-wrap{min-height:100vh;background:var(--bg);display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;}
.auth-grid-bg{position:absolute;inset:0;background-image:linear-gradient(rgba(0,255,136,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(0,255,136,0.03) 1px,transparent 1px);background-size:48px 48px;}
.auth-card{width:400px;background:var(--bg1);border:1px solid var(--line2);border-radius:var(--r2);padding:40px;position:relative;z-index:1;}
.auth-header{margin-bottom:32px;}
.auth-wordmark{font-family:var(--mono);font-size:16px;font-weight:600;color:var(--green);letter-spacing:0.1em;margin-bottom:2px;}
.auth-tagline{font-size:12px;color:var(--text3);font-family:var(--mono);letter-spacing:0.05em;}
.auth-divider{height:1px;background:var(--line);margin:24px 0;}
.mfa-code-display{background:var(--bg);border:1px solid var(--line2);border-radius:var(--r);padding:20px;text-align:center;margin-bottom:20px;}
.mfa-code{font-family:var(--mono);font-size:32px;font-weight:600;letter-spacing:12px;color:var(--green);margin:8px 0;}
.mfa-note{font-family:var(--mono);font-size:9px;color:var(--text3);letter-spacing:0.08em;}
.xp-track{background:var(--bg3);height:3px;border-radius:1px;}
.xp-fill{height:100%;background:var(--green);border-radius:1px;transition:width 0.5s;}
.q-opt{padding:12px 16px;border-radius:var(--r);border:1px solid var(--line2);cursor:pointer;font-size:13px;transition:all 0.12s;margin-bottom:8px;background:var(--bg2);}
.q-opt:hover{border-color:var(--line3);background:var(--bg3);}
.q-opt.sel{border-color:var(--blue);background:var(--blue-dim);}
.q-opt.right{border-color:var(--green);background:var(--green-dim);cursor:default;}
.q-opt.wrong{border-color:var(--red);background:var(--red-dim);cursor:default;}
.lab-msg{background:var(--bg2);border:1px solid var(--line2);border-radius:var(--r);padding:18px;margin-bottom:14px;font-size:13px;line-height:1.6;}
.lab-msg-header{border-bottom:1px solid var(--line);padding-bottom:10px;margin-bottom:10px;}
.lab-field{display:flex;gap:8px;margin-bottom:3px;font-size:12px;}
.lab-field-lbl{color:var(--text3);font-family:var(--mono);font-size:10px;min-width:56px;}
.lab-suspect{border-color:rgba(255,59,92,0.3);background:rgba(255,59,92,0.04);}
.toast-wrap{position:fixed;top:18px;right:18px;z-index:9999;display:flex;flex-direction:column;gap:8px;}
.toast{background:var(--bg2);border:1px solid var(--line2);border-radius:var(--r);padding:12px 16px;min-width:280px;max-width:360px;display:flex;align-items:flex-start;gap:10px;cursor:pointer;animation:toast-in 0.2s ease;}
.toast.ok{border-left:2px solid var(--green);} .toast.err{border-left:2px solid var(--red);} .toast.inf{border-left:2px solid var(--blue);}
@keyframes toast-in{from{transform:translateX(20px);opacity:0;}to{transform:none;opacity:1;}}
.toast-dot{width:6px;height:6px;border-radius:50%;flex-shrink:0;margin-top:4px;}
.toast-dot.ok{background:var(--green);} .toast-dot.err{background:var(--red);} .toast-dot.inf{background:var(--blue);}
.toast-title{font-size:12px;font-weight:500;margin-bottom:1px;}
.toast-msg{font-size:11px;color:var(--text2);}
.lesson-body{font-size:13px;line-height:1.75;color:var(--text2);}
.lesson-body strong{color:var(--text);font-weight:500;}
.divider{height:1px;background:var(--line);margin:20px 0;}
.spinner{width:32px;height:32px;border:2px solid var(--bg4);border-top-color:var(--green);border-radius:50%;animation:spin 0.7s linear infinite;}
@keyframes spin{to{transform:rotate(360deg);}}
.empty{text-align:center;padding:40px 20px;color:var(--text3);font-size:12px;font-family:var(--mono);}
@media(max-width:768px){.g2,.g3,.g4{grid-template-columns:1fr;}.page{padding:16px;}.sidebar{display:none;}}
`;

const Icon = ({ d, size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const I = {
  home:   "M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z M9 22V12h6v10",
  learn:  "M4 19.5A2.5 2.5 0 016.5 17H20 M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z",
  report: "M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z M12 9v4 M12 17h.01",
  profile:"M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2 M12 11a4 4 0 100-8 4 4 0 000 8z",
  admin:  "M12 15a3 3 0 100-6 3 3 0 000 6z M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z",
  bell:   "M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9 M13.73 21a2 2 0 01-3.46 0",
  check:  "M20 6L9 17l-5-5",
  shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
};

function Toast({ toasts, remove }) {
  return (
    <div className="toast-wrap">
      {toasts.map(t => (
        <div key={t.id} className={`toast ${t.type}`} onClick={() => remove(t.id)}>
          <div className={`toast-dot ${t.type}`}></div>
          <div><div className="toast-title">{t.title}</div>{t.msg && <div className="toast-msg">{t.msg}</div>}</div>
        </div>
      ))}
    </div>
  );
}

function AuthScreen({ onLogin }) {
  const [tab, setTab] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [mfa, setMfa] = useState(false);
  const [code, setCode] = useState("");
  const [genCode] = useState(() => String(Math.floor(100000 + Math.random() * 900000)));
  const [error, setError] = useState("");

  const doLogin = () => {
    const u = USERS_DB.find(u => u.email === email && u.password === password);
    if (!u) { setError("Invalid credentials."); return; }
    setError(""); setMfa(true);
  };
  const doMfa = () => {
    if (code !== genCode) { setError("Incorrect verification code."); return; }
    onLogin(USERS_DB.find(u => u.email === email));
  };
  const doRegister = () => {
    if (!name || !email || !password) { setError("All fields required."); return; }
    if (password.length < 8) { setError("Password must be at least 8 characters."); return; }
    USERS_DB.push({ id: Date.now(), email, password, name, role: "user", initials: name.split(" ").map(x=>x[0]).join("").toUpperCase().slice(0,2), joined: new Date().toISOString().split("T")[0], points: 0, level: "Beginner" });
    setTab("signin"); setName(""); setPassword(""); setError("");
  };

  return (
    <div className="auth-wrap">
      <div className="auth-grid-bg"></div>
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-wordmark">JIKINGE AFRICA</div>
          <div className="auth-tagline">// cybersecurity awareness platform v1.0</div>
        </div>
        {!mfa ? (
          <>
            <div className="tabs" style={{marginBottom:20}}>
              <div className={`tab ${tab==="signin"?"active":""}`} onClick={()=>{setTab("signin");setError("");}}>Sign In</div>
              <div className={`tab ${tab==="register"?"active":""}`} onClick={()=>{setTab("register");setError("");}}>Register</div>
            </div>
            {tab==="register" && <div className="form-field"><label className="form-label">Full Name</label><input className="form-input" placeholder="Your full name" value={name} onChange={e=>setName(e.target.value)} /></div>}
            <div className="form-field"><label className="form-label">Email</label><input className="form-input" type="email" placeholder="user@example.com" value={email} onChange={e=>setEmail(e.target.value)} onKeyDown={e=>e.key==="Enter"&&(tab==="signin"?doLogin():doRegister())} /></div>
            <div className="form-field"><label className="form-label">Password</label><input className="form-input" type="password" placeholder={tab==="register"?"Min 8 characters":"••••••••"} value={password} onChange={e=>setPassword(e.target.value)} onKeyDown={e=>e.key==="Enter"&&(tab==="signin"?doLogin():doRegister())} /></div>
            {error && <div className="form-error" style={{marginBottom:12}}>{error}</div>}
            <button className="btn btn-primary" style={{width:"100%",justifyContent:"center",padding:"10px"}} onClick={tab==="signin"?doLogin:doRegister}>{tab==="signin"?"Authenticate":"Create Account"}</button>
            {tab==="signin" && <div style={{marginTop:16,padding:"10px 12px",background:"var(--bg)",border:"1px solid var(--line)",borderRadius:"var(--r)"}}><div style={{fontFamily:"var(--mono)",fontSize:9,color:"var(--text3)",letterSpacing:"0.1em",marginBottom:6}}>DEMO CREDENTIALS</div><div style={{fontFamily:"var(--mono)",fontSize:10,color:"var(--text2)"}}>demo@alu.edu / Demo1234!</div><div style={{fontFamily:"var(--mono)",fontSize:10,color:"var(--text2)"}}>admin@jikinge.africa / Admin1234!</div></div>}
          </>
        ) : (
          <>
            <div style={{fontFamily:"var(--mono)",fontSize:9,letterSpacing:"0.15em",color:"var(--text3)",textTransform:"uppercase",marginBottom:12}}>MFA Verification Required</div>
            <div className="mfa-code-display"><div className="mfa-note" style={{marginBottom:4}}>AUTHENTICATOR CODE</div><div className="mfa-code">{genCode}</div><div className="mfa-note">Prototype simulation only</div></div>
            <div className="form-field"><label className="form-label">Enter Code</label><input className="form-input" placeholder="000000" value={code} onChange={e=>setCode(e.target.value)} maxLength={6} style={{fontFamily:"var(--mono)",fontSize:20,letterSpacing:8,textAlign:"center"}} onKeyDown={e=>e.key==="Enter"&&doMfa()} /></div>
            {error && <div className="form-error" style={{marginBottom:12}}>{error}</div>}
            <button className="btn btn-primary" style={{width:"100%",justifyContent:"center",padding:"10px"}} onClick={doMfa}>Verify Identity</button>
            <button className="btn btn-ghost" style={{width:"100%",justifyContent:"center",marginTop:8}} onClick={()=>{setMfa(false);setError("");}}>Back</button>
          </>
        )}
      </div>
    </div>
  );
}

function PhishingLab({ onComplete }) {
  const cases = [
    { from:"KRA-Revenue@gmail.com", subject:"URGENT: Tax Refund — Action Required Within 24hrs", body:"Dear Taxpayer,\n\nA refund of KES 45,000 is pending against your account. To process the disbursement you must verify your identity within 24 hours by providing your KRA PIN at the link below.\n\n  kra-refund-verify.suspicious-domain.co\n\nFailure to act will result in permanent forfeiture.\n\n— Kenya Revenue Authority", phish:true, notes:["Sender domain is gmail.com, not kra.go.ke","Artificial urgency — prevents deliberate decision-making","Third-party domain unaffiliated with KRA","KRA never solicits PIN via email"] },
    { from:"noreply@github.com", subject:"New sign-in to your account from Nairobi, Kenya", body:"Hi,\n\nWe detected a sign-in to your GitHub account from a new location:\n\n  Location: Nairobi, Kenya\n  Time: Today, 14:32 EAT\n\nIf this was you, no action is required. If not, secure your account at github.com/settings/security.\n\n— GitHub Security", phish:false, notes:["Sender domain matches github.com exactly","No credential request","Directs to official primary domain only","No artificial urgency"] },
    { from:"alu-it-support@alu-systems.online", subject:"Your ALU Account — Suspension Notice", body:"Dear Student,\n\nYour ALU student account is scheduled for suspension in 48 hours due to a policy violation. To prevent this, verify your account credentials at:\n\n  alu-verify.account-restore.online/login\n\nYou will need to provide your student ID, institutional email, and current password.\n\n— ALU IT Support", phish:true, notes:["Domain alu-systems.online is not an ALU institution domain","Third-party redirect domain","ALU IT never solicits passwords","Suspension threat is coercive framing to override caution"] },
  ];
  const [ans, setAns] = useState({});
  const [done, setDone] = useState(false);
  const score = Object.entries(ans).filter(([i,v])=>v===String(cases[i].phish)).length;
  if (done) return (
    <div style={{textAlign:"center",padding:"40px 20px"}}>
      <div style={{fontFamily:"var(--mono)",fontSize:28,color:"var(--green)",marginBottom:8}}>{score}/3</div>
      <div style={{fontFamily:"var(--serif)",fontSize:18,color:"var(--text)",marginBottom:8}}>{score===3?"All threats correctly identified.":score===2?"Two of three identified correctly.":"Review detection indicators and retry."}</div>
      <div style={{color:"var(--text2)",fontSize:12,marginBottom:24}}>Sender domain verification is the most reliable indicator of phishing.</div>
      <button className="btn btn-primary" onClick={onComplete}>Complete Lab</button>
    </div>
  );
  return (
    <div>
      <div style={{fontFamily:"var(--mono)",fontSize:9,letterSpacing:"0.15em",color:"var(--text3)",textTransform:"uppercase",marginBottom:16}}>Lab — Phishing Detection // Classify each message</div>
      {cases.map((c,i)=>(
        <div key={i} className={`lab-msg ${ans[i]!==undefined&&c.phish?"lab-suspect":""}`}>
          <div className="lab-msg-header">
            <div className="lab-field"><span className="lab-field-lbl">FROM</span><span style={{color:"var(--text)"}}>{c.from}</span></div>
            <div className="lab-field"><span className="lab-field-lbl">SUBJECT</span><span>{c.subject}</span></div>
          </div>
          <pre style={{whiteSpace:"pre-wrap",fontFamily:"var(--sans)",fontSize:12,color:"var(--text2)",lineHeight:1.7,marginBottom:12}}>{c.body}</pre>
          {ans[i]===undefined ? (
            <div style={{display:"flex",gap:8}}>
              <button className="btn btn-danger-ghost btn-sm" onClick={()=>setAns(p=>({...p,[i]:"true"}))}>Mark as Phishing</button>
              <button className="btn btn-ghost btn-sm" onClick={()=>setAns(p=>({...p,[i]:"false"}))}>Mark as Legitimate</button>
            </div>
          ) : (
            <div style={{fontSize:11}}>
              <span style={{color:ans[i]===String(c.phish)?"var(--green)":"var(--red)",fontFamily:"var(--mono)",fontWeight:600}}>{ans[i]===String(c.phish)?"CORRECT":"INCORRECT"}</span>
              <span style={{color:"var(--text2)",marginLeft:8}}>{c.phish?"Phishing.":"Legitimate."} Key indicators: {c.notes.join(" / ")}</span>
            </div>
          )}
        </div>
      ))}
      {Object.keys(ans).length===cases.length && <button className="btn btn-primary" style={{marginTop:8}} onClick={()=>setDone(true)}>View Results</button>}
    </div>
  );
}

function MFALab({ onComplete }) {
  const [step, setStep] = useState(0);
  const [sel, setSel] = useState(null);
  const [done, setDone] = useState(false);
  const apps = [{name:"Google Authenticator",note:"Free. No cloud backup. Offline-only.",rec:false},{name:"Authy",note:"Free. Encrypted multi-device backup. Recommended.",rec:true},{name:"Microsoft Authenticator",note:"Free. Push approval. Microsoft ecosystem.",rec:false}];
  const steps = [
    {title:"Why MFA Matters",body:"A stolen password alone is insufficient to access MFA-protected accounts. Even with full credential compromise, an adversary requires the second factor — a time-based code generated on your device — to authenticate. This eliminates the majority of automated account takeover attacks."},
    {title:"Select Your Authenticator Application",body:null},
    {title:"Enrolment Process",body:"During MFA setup, the service presents a QR code encoding a shared secret. Your authenticator app scans this code once and derives time-based codes every 30 seconds using the TOTP algorithm (RFC 6238). No network connection is required after initial setup."},
    {title:"Recovery Code Storage",body:"Upon MFA activation, the service generates single-use recovery codes. Store them offline — printed and secured, or in an encrypted password manager. Never store recovery codes in email or cloud storage accessible through the same account."},
  ];
  if (done) return (<div style={{textAlign:"center",padding:"40px 20px"}}><div style={{fontFamily:"var(--serif)",fontSize:18,color:"var(--text)",marginBottom:8}}>Lab complete.</div><div style={{color:"var(--text2)",fontSize:12,marginBottom:24}}>Enable MFA on your institutional and personal accounts today.</div><button className="btn btn-primary" onClick={onComplete}>Complete Lab</button></div>);
  return (
    <div>
      <div style={{fontFamily:"var(--mono)",fontSize:9,letterSpacing:"0.15em",color:"var(--text3)",textTransform:"uppercase",marginBottom:16}}>Lab — MFA Configuration // Step {step+1} of {steps.length}</div>
      <div style={{display:"flex",gap:4,marginBottom:20}}>{steps.map((_,i)=><div key={i} style={{flex:1,height:2,borderRadius:1,background:i<=step?"var(--green)":"var(--bg4)",transition:"background 0.3s"}}></div>)}</div>
      <div style={{fontFamily:"var(--serif)",fontSize:18,color:"var(--text)",marginBottom:12}}>{steps[step].title}</div>
      {step===1 ? apps.map((a,i)=>(
        <div key={i} onClick={()=>setSel(i)} style={{padding:"12px 14px",border:`1px solid ${sel===i?"var(--green)":"var(--line2)"}`,borderRadius:"var(--r)",marginBottom:8,cursor:"pointer",background:sel===i?"var(--green-dim)":"var(--bg2)",transition:"all 0.12s"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div style={{fontSize:13,fontWeight:500,color:"var(--text)"}}>{a.name}{a.rec&&<span style={{fontFamily:"var(--mono)",fontSize:9,color:"var(--green)",marginLeft:8,letterSpacing:"0.08em"}}>RECOMMENDED</span>}</div>
          </div>
          <div style={{fontSize:11,color:"var(--text3)",marginTop:2}}>{a.note}</div>
        </div>
      )) : <div className="lesson-body" style={{marginBottom:16}}>{steps[step].body}</div>}
      <div style={{display:"flex",gap:8}}>
        {step>0&&<button className="btn btn-ghost" onClick={()=>setStep(s=>s-1)}>Back</button>}
        <button className="btn btn-primary" style={{marginLeft:"auto"}} disabled={step===1&&sel===null} onClick={()=>step===steps.length-1?setDone(true):setStep(s=>s+1)}>{step===steps.length-1?"Finish":"Continue"}</button>
      </div>
    </div>
  );
}

function MalwareLab({ onComplete }) {
  const [choice, setChoice] = useState(null);
  const [done, setDone] = useState(false);
  const opts = [
    {text:"Pay the ransom immediately to restore patient services",correct:false,fb:"Incorrect. Ransom payment funds criminal operations and does not guarantee decryption. Approximately 35% of organisations that paid did not recover their data."},
    {text:"Isolate affected systems from the network, notify the security team and management, then restore from verified offline backups",correct:true,fb:"Correct. Network isolation prevents lateral spread. Management notification enables coordinated response. Clean backup restoration is the only reliable recovery path."},
    {text:"Restart affected systems and attempt manual file recovery",correct:false,fb:"Incorrect. Restarting may interfere with forensic evidence. AES-256 encrypted files cannot be recovered without the decryption key."},
    {text:"Continue critical operations while negotiating a reduced ransom payment",correct:false,fb:"Incorrect. Continued use facilitates further infection spread. Negotiation legitimises the attack."},
  ];
  const note = "YOUR FILES HAVE BEEN ENCRYPTED\n\nAll patient records, appointment data, and billing systems have been encrypted using AES-256.\n\nTransfer 0.5 BTC to the address below within 48 hours to obtain the decryption key.\n\nAddress: 1A2b3C4d5E6f...\n\nDo not contact law enforcement. Doing so will result in permanent key deletion.";
  if (done) return (<div style={{textAlign:"center",padding:"40px 20px"}}><div style={{fontFamily:"var(--serif)",fontSize:18,color:"var(--text)",marginBottom:8}}>{choice===1?"Correct response protocol.":"Suboptimal response selected."}</div><div style={{color:"var(--text2)",fontSize:12,marginBottom:24}}>{opts[choice].fb}</div><div style={{fontFamily:"var(--mono)",fontSize:10,color:"var(--text3)",marginBottom:24}}>Offline backups are the only reliable defence against ransomware data loss.</div><button className="btn btn-primary" onClick={onComplete}>Complete Lab</button></div>);
  return (
    <div>
      <div style={{fontFamily:"var(--mono)",fontSize:9,letterSpacing:"0.15em",color:"var(--text3)",textTransform:"uppercase",marginBottom:12}}>Lab — Ransomware Response // Scenario: Nairobi Medical Clinic</div>
      <div style={{fontSize:12,color:"var(--text2)",marginBottom:14}}>Three workstations at a Nairobi medical clinic display the following message on Monday morning:</div>
      <div style={{background:"var(--bg)",border:"1px solid rgba(255,59,92,0.2)",borderRadius:"var(--r)",padding:18,fontFamily:"var(--mono)",fontSize:12,lineHeight:1.8,color:"rgba(255,100,100,0.8)",marginBottom:18,whiteSpace:"pre-wrap"}}>{note}</div>
      <div style={{fontFamily:"var(--mono)",fontSize:9,letterSpacing:"0.12em",color:"var(--text3)",textTransform:"uppercase",marginBottom:10}}>Select the correct immediate response:</div>
      {opts.map((o,i)=><div key={i} className={`q-opt ${choice===i?(o.correct?"right":"wrong"):""}`} onClick={()=>choice===null&&setChoice(i)}>{o.text}</div>)}
      {choice!==null&&<div style={{marginTop:12}}><div style={{fontSize:12,color:"var(--text2)",padding:"10px 12px",background:"var(--bg2)",borderRadius:"var(--r)",marginBottom:12}}>{opts[choice].fb}</div><button className="btn btn-primary" onClick={()=>setDone(true)}>View Results</button></div>}
    </div>
  );
}

function ScamLab({ onComplete }) {
  const msgs = [
    {msg:"CONGRATULATIONS — You have been selected to receive KES 100,000 from the Safaricom Customer Loyalty Programme. To claim, send KES 500 as a processing fee to Paybill 123456. Offer expires in 2 hours.",scam:true,note:"No legitimate reward requires upfront payment. Artificial expiry suppresses deliberation. Classic advance fee fraud."},
    {msg:"Your Safaricom bill of KES 1,200 is due on 15th January 2026. Pay via M-Pesa Paybill 200300 or the Safaricom app. Assistance: safaricom.co.ke or call 100.",scam:false,note:"Legitimate. Official paybill number, no urgency framing, no credential request, official channels only."},
    {msg:"Hi, I am Dr. Emmanuel Osei, a petroleum engineer in Lagos. I have USD 4.5 million I need to transfer to a safe account due to political instability. I will give you 30% for assistance. Please WhatsApp me urgently.",scam:true,note:"Advance fee fraud (419 variant). Unsolicited contact, disproportionate promised return, manufactured urgency. The funds do not exist."},
    {msg:"This is your bank's fraud department. We detected a suspicious transaction of KES 25,000 on your account. To cancel this transaction, confirm your card number, expiry, and PIN by replying to this message.",scam:true,note:"Financial institutions never request PIN via SMS. This impersonates a fraud department to harvest payment credentials."},
  ];
  const [ans, setAns] = useState({});
  const [done, setDone] = useState(false);
  const score = Object.entries(ans).filter(([i,v])=>v===String(msgs[i].scam)).length;
  return (
    <div>
      <div style={{fontFamily:"var(--mono)",fontSize:9,letterSpacing:"0.15em",color:"var(--text3)",textTransform:"uppercase",marginBottom:16}}>Lab — Fraud Recognition // Classify each message</div>
      {msgs.map((m,i)=>(
        <div key={i} className="lab-msg" style={{marginBottom:12}}>
          <div style={{fontSize:12,color:"var(--text2)",fontStyle:"italic",padding:"10px 12px",background:"var(--bg)",borderRadius:"var(--r)",marginBottom:10,lineHeight:1.6}}>"{m.msg}"</div>
          {!ans[i] ? (
            <div style={{display:"flex",gap:8}}>
              <button className="btn btn-danger-ghost btn-sm" onClick={()=>setAns(p=>({...p,[i]:"true"}))}>Fraudulent</button>
              <button className="btn btn-ghost btn-sm" onClick={()=>setAns(p=>({...p,[i]:"false"}))}>Legitimate</button>
            </div>
          ) : <div style={{fontSize:11}}><span style={{color:ans[i]===String(m.scam)?"var(--green)":"var(--red)",fontFamily:"var(--mono)",fontWeight:600}}>{ans[i]===String(m.scam)?"CORRECT":"INCORRECT"}</span><span style={{color:"var(--text2)",marginLeft:8}}>{m.note}</span></div>}
        </div>
      ))}
      {Object.keys(ans).length===msgs.length&&!done&&<button className="btn btn-primary" style={{marginTop:8}} onClick={()=>{setDone(true);onComplete();}}>Complete Lab — {score}/{msgs.length} correct</button>}
    </div>
  );
}

const LABS = {"1c":PhishingLab,"2c":MFALab,"3c":MalwareLab,"4c":ScamLab};

function ModuleViewer({ mod, prog, onSave, onClose }) {
  const [li, setLi] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [done, setDone] = useState(new Set(prog?.completedLessons || []));
  const lesson = mod.lessons[li];
  const Lab = LABS[lesson?.id];
  const score = () => Math.round(mod.quiz.filter((q,i)=>answers[i]===q.answer).length/mod.quiz.length*100);
  const submit = () => { setSubmitted(true); const s=score(); onSave(mod.id,{completed:true,quizScore:s,xp:mod.xp+done.size*25+(s>=70?50:0),completedLessons:[...done]}); };
  const markDone = (id) => setDone(p=>{const n=new Set(p);n.add(id);return n;});

  return (
    <div className="overlay" onClick={e=>e.target.className==="overlay"&&onClose()}>
      <div className="modal">
        <div className="modal-close" onClick={onClose}>✕</div>
        <div style={{marginBottom:4}}>
          <div style={{fontFamily:"var(--mono)",fontSize:9,letterSpacing:"0.15em",color:"var(--green)",textTransform:"uppercase",marginBottom:6}}>{mod.tag}</div>
          <div style={{fontFamily:"var(--serif)",fontSize:22,color:"var(--text)"}}>{mod.title}</div>
          <div style={{fontFamily:"var(--mono)",fontSize:10,color:"var(--text3)",marginTop:2}}>{mod.duration} · {mod.xp} XP · {mod.difficulty}</div>
        </div>
        <div className="divider"></div>
        <div style={{display:"flex",gap:6,marginBottom:20,flexWrap:"wrap"}}>
          {mod.lessons.map((l,i)=>(
            <button key={l.id} className={`btn btn-sm ${li===i&&!showQuiz?"btn-primary":"btn-ghost"}`} onClick={()=>{setLi(i);setShowQuiz(false);}}>
              {done.has(l.id)&&<Icon d={I.check} size={10} />}{l.type==="lab"?"LAB":"THEORY"} {String(i+1).padStart(2,"0")}
            </button>
          ))}
          <button className={`btn btn-sm ${showQuiz?"btn-primary":"btn-ghost"}`} onClick={()=>setShowQuiz(true)}>{prog?.completed&&<Icon d={I.check} size={10} />}QUIZ</button>
        </div>
        {!showQuiz ? (
          <>
            <div style={{marginBottom:16}}>
              <div style={{fontFamily:"var(--serif)",fontSize:17,color:"var(--text)",marginBottom:2}}>{lesson.title}</div>
              <div style={{fontFamily:"var(--mono)",fontSize:9,color:"var(--text3)",letterSpacing:"0.1em",textTransform:"uppercase"}}>{lesson.duration} · {lesson.type==="lab"?"Practical Lab":"Theory"}</div>
            </div>
            {lesson.content==="INTERACTIVE_LAB" ? (
              Lab ? <Lab onComplete={()=>markDone(lesson.id)} /> :
              <div style={{padding:40,textAlign:"center"}}><div style={{fontFamily:"var(--serif)",fontSize:16,color:"var(--text2)",marginBottom:12}}>Interactive Lab</div><button className="btn btn-primary" onClick={()=>markDone(lesson.id)}>Complete Lab</button></div>
            ) : (
              <>
                <div className="lesson-body">{lesson.content.split("\n").map((l,i)=><p key={i} style={{marginBottom:l.trim()?4:10}} dangerouslySetInnerHTML={{__html:l.replace(/\*\*(.*?)\*\*/g,"<strong>$1</strong>")||"&nbsp;"}} />)}</div>
                <div style={{marginTop:20}}>{!done.has(lesson.id)?<button className="btn btn-primary btn-sm" onClick={()=>markDone(lesson.id)}>Mark Complete</button>:<span className="tag tag-green"><Icon d={I.check} size={9} /> Completed</span>}</div>
              </>
            )}
          </>
        ) : (
          <>
            <div style={{fontFamily:"var(--serif)",fontSize:18,color:"var(--text)",marginBottom:4}}>Knowledge Assessment</div>
            <div style={{fontFamily:"var(--mono)",fontSize:9,color:"var(--text3)",letterSpacing:"0.1em",marginBottom:20}}>{mod.quiz.length} QUESTIONS · PASS THRESHOLD 70%</div>
            {!submitted ? (
              <>
                {mod.quiz.map((q,qi)=>(
                  <div key={qi} style={{marginBottom:20}}>
                    <div style={{fontWeight:500,fontSize:13,marginBottom:10,color:"var(--text)"}}>{qi+1}. {q.q}</div>
                    {q.options.map((opt,oi)=>(
                      <div key={oi} className={`q-opt ${answers[qi]===oi?"sel":""}`} onClick={()=>setAnswers(p=>({...p,[qi]:oi}))}>
                        <span style={{fontFamily:"var(--mono)",fontSize:10,color:"var(--text3)",marginRight:8}}>{["A","B","C","D"][oi]}</span>{opt}
                      </div>
                    ))}
                  </div>
                ))}
                <button className="btn btn-primary" disabled={Object.keys(answers).length<mod.quiz.length} onClick={submit}>Submit Assessment</button>
              </>
            ) : (
              <>
                <div style={{padding:"20px",textAlign:"center",background:"var(--bg2)",border:`1px solid ${score()>=70?"rgba(0,255,136,0.2)":"rgba(255,59,92,0.2)"}`,borderRadius:"var(--r)",marginBottom:20}}>
                  <div style={{fontFamily:"var(--mono)",fontSize:36,fontWeight:600,color:score()>=70?"var(--green)":"var(--red)"}}>{score()}%</div>
                  <div style={{fontFamily:"var(--mono)",fontSize:9,letterSpacing:"0.12em",color:"var(--text3)",marginTop:4}}>{score()>=70?"ASSESSMENT PASSED":"BELOW PASS THRESHOLD"} · +{mod.xp+done.size*25+(score()>=70?50:0)} XP</div>
                </div>
                {mod.quiz.map((q,qi)=>(
                  <div key={qi} style={{marginBottom:14}}>
                    <div style={{fontSize:12,fontWeight:500,marginBottom:8,color:"var(--text)"}}>{qi+1}. {q.q}</div>
                    {q.options.map((opt,oi)=><div key={oi} className={`q-opt ${oi===q.answer?"right":answers[qi]===oi&&oi!==q.answer?"wrong":""}`} style={{cursor:"default",fontSize:12}}><span style={{fontFamily:"var(--mono)",fontSize:9,color:"var(--text3)",marginRight:8}}>{["A","B","C","D"][oi]}</span>{opt}</div>)}
                  </div>
                ))}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function Dashboard({ user, progress, reports, modules, onNav }) {
  const done  = modules.filter(m=>progress[m.id]?.completed).length;
  const xp    = Object.values(progress).reduce((s,p)=>s+(p.xp||0),0);
  const inProg = modules.filter(m=>progress[m.id]&&!progress[m.id]?.completed).slice(0,2);
  const next  = modules.filter(m=>!progress[m.id]).slice(0,2);
  const show  = inProg.length?inProg:next;

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-eyebrow">Overview</div>
        <div className="page-title">Welcome back, {user.name.split(" ")[0]}.</div>
        <div className="page-subtitle">Your security posture at a glance.</div>
      </div>
      <div className="card" style={{marginBottom:20,padding:"16px 20px"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
          <div style={{fontFamily:"var(--mono)",fontSize:10,color:"var(--text2)",letterSpacing:"0.1em"}}>{user.level.toUpperCase()} · {xp} XP</div>
          <div style={{fontFamily:"var(--mono)",fontSize:9,color:"var(--text3)"}}>{Math.max(0,500-xp)} XP to next level</div>
        </div>
        <div className="xp-track"><div className="xp-fill" style={{width:`${Math.min(100,(xp/500)*100)}%`}}></div></div>
      </div>
      <div className="g4" style={{marginBottom:20}}>
        {[{label:"Modules Complete",val:`${done}/${modules.length}`,cls:"green"},{label:"XP Earned",val:xp,cls:""},{label:"Incidents Filed",val:reports.filter(r=>r.reporter===user.name).length,cls:"amber"},{label:"Avg Score",val:Object.values(progress).filter(p=>p.quizScore!=null).length?`${Math.round(Object.values(progress).reduce((s,p)=>s+(p.quizScore||0),0)/Object.values(progress).filter(p=>p.quizScore!=null).length)}%`:"—",cls:"blue"}].map(s=>(
          <div key={s.label} className="stat-card"><div className={`stat-val ${s.cls}`}>{s.val}</div><div className="stat-lbl">{s.label}</div></div>
        ))}
      </div>
      <div className="g2" style={{marginBottom:20}}>
        <div className="card">
          <div className="section-hd"><div className="section-title">Training Queue</div><button className="btn btn-ghost btn-sm" onClick={()=>onNav("learn")}>View All</button></div>
          {show.map(m=>(
            <div key={m.id} onClick={()=>onNav("learn")} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 12px",background:"var(--bg2)",borderRadius:"var(--r)",marginBottom:8,cursor:"pointer",border:"1px solid var(--line)",transition:"border-color 0.12s"}} onMouseEnter={e=>e.currentTarget.style.borderColor="var(--line3)"} onMouseLeave={e=>e.currentTarget.style.borderColor="var(--line)"}>
              <div style={{flex:1}}><div style={{fontSize:13,fontWeight:500,color:"var(--text)"}}>{m.title}</div><div style={{fontFamily:"var(--mono)",fontSize:9,color:"var(--text3)",letterSpacing:"0.08em",marginTop:2}}>{m.tag} · {m.duration}</div></div>
              <span className={`tag ${progress[m.id]?"tag-amber":"tag-muted"}`}>{progress[m.id]?"IN PROGRESS":"QUEUED"}</span>
            </div>
          ))}
          {show.length===0&&<div className="empty">All modules complete.</div>}
        </div>
        <div className="card">
          <div className="section-hd"><div className="section-title">Recent Incidents</div><span className="tag tag-red">{reports.filter(r=>r.status==="Pending").length} pending</span></div>
          {reports.slice(0,3).map(r=>(
            <div key={r.id} style={{display:"flex",gap:10,padding:"10px 0",borderBottom:"1px solid var(--line)"}}>
              <div style={{width:8,height:8,borderRadius:"50%",background:r.severity==="Critical"?"var(--red)":r.severity==="High"?"var(--amber)":"var(--text3)",marginTop:4,flexShrink:0}}></div>
              <div style={{flex:1}}>
                <div style={{fontSize:12,fontWeight:500,color:"var(--text)"}}>{r.type}</div>
                <div style={{fontSize:11,color:"var(--text2)",marginTop:1,lineHeight:1.4}}>{r.description.slice(0,72)}...</div>
                <div style={{fontFamily:"var(--mono)",fontSize:9,color:"var(--text3)",marginTop:3}}>{r.location} · {r.date}</div>
              </div>
              <span className={`tag ${r.status==="Resolved"?"tag-green":r.status==="Under Review"?"tag-amber":"tag-blue"}`}>{r.status==="Under Review"?"REVIEW":r.status.toUpperCase()}</span>
            </div>
          ))}
          <button className="btn btn-ghost btn-sm" style={{width:"100%",justifyContent:"center",marginTop:12}} onClick={()=>onNav("report")}>File Incident Report</button>
        </div>
      </div>
      <div className="card" style={{borderLeft:"2px solid var(--green)",padding:"16px 20px"}}>
        <div style={{fontFamily:"var(--mono)",fontSize:9,letterSpacing:"0.15em",color:"var(--green)",textTransform:"uppercase",marginBottom:6}}>Security Advisory</div>
        <div style={{fontSize:13,color:"var(--text2)",lineHeight:1.6}}>Enable multi-factor authentication across all institutional and personal accounts. A compromised password alone is insufficient to breach an MFA-protected account — this single control eliminates the majority of automated credential attacks targeting students and staff.</div>
      </div>
    </div>
  );
}

function LearnPage({ progress, onProgress }) {
  const [active, setActive] = useState(null);
  const [filter, setFilter] = useState("All");
  const cats = ["All",...new Set(MODULES.map(m=>m.tag.split(" ")[0]))];
  const filtered = filter==="All"?MODULES:MODULES.filter(m=>m.tag.startsWith(filter));
  return (
    <div className="page">
      <div className="page-header">
        <div className="page-eyebrow">Curriculum</div>
        <div className="page-title">Learning Modules</div>
        <div className="page-subtitle">{MODULES.filter(m=>progress[m.id]?.completed).length} of {MODULES.length} modules completed</div>
      </div>
      <div style={{display:"flex",gap:6,marginBottom:24,flexWrap:"wrap"}}>
        {cats.map(c=><button key={c} className={`btn btn-sm ${filter===c?"btn-primary":"btn-ghost"}`} onClick={()=>setFilter(c)}>{c}</button>)}
      </div>
      <div className="g2">
        {filtered.map(m=>{
          const p=progress[m.id]; const cl=p?.completedLessons?.length||0; const pct=p?.completed?100:Math.round((cl/m.lessons.length)*100);
          return (
            <div key={m.id} className={`module-card ${p?.completed?"done":""}`} onClick={()=>setActive(m)}>
              <div className="module-tag">{m.tag}</div>
              <div className="module-title">{m.title}</div>
              <div className="module-desc">{m.description}</div>
              <div className="module-meta"><span className="module-chip">{m.duration}</span><span className={`module-chip ${m.difficulty==="Beginner"?"g":"a"}`}>{m.difficulty}</span><span className="module-chip">{m.xp} XP</span></div>
              <div className="module-status">{p?.completed?<span className="tag tag-green"><Icon d={I.check} size={9}/> COMPLETE</span>:pct>0?<span className="tag tag-amber">IN PROGRESS</span>:<span className="tag tag-muted">NOT STARTED</span>}</div>
              {pct>0&&<><div className="pbar"><div className="pbar-fill" style={{width:`${pct}%`}}></div></div><div className="pbar-label"><span>Progress</span><span>{pct}%</span></div></>}
            </div>
          );
        })}
      </div>
      {active&&<ModuleViewer mod={active} prog={progress[active.id]} onSave={onProgress} onClose={()=>setActive(null)} />}
    </div>
  );
}

function ReportPage({ user, reports, onAdd }) {
  const [tab,setTab] = useState("file");
  const [form,setForm] = useState({type:"",desc:"",severity:"Medium",location:""});
  const [done,setDone] = useState(false);
  const [loading,setLoading] = useState(false);
  const types = ["Phishing Email","Mobile Money Fraud","Ransomware","Online Fraud","Data Breach","Social Engineering","Malware Infection","Business Email Compromise","Digital Sextortion","Other"];
  const submit = () => {
    if(!form.type||!form.desc)return;
    setLoading(true);
    setTimeout(()=>{
      onAdd({id:Date.now(),reporter:user.name,type:form.type,description:form.desc,severity:form.severity,status:"Pending",date:new Date().toISOString().split("T")[0],location:form.location||"Not specified"});
      setDone(true);setLoading(false);
      setTimeout(()=>{setDone(false);setForm({type:"",desc:"",severity:"Medium",location:""});},3500);
    },600);
  };
  return (
    <div className="page">
      <div className="page-header">
        <div className="page-eyebrow">Incident Management</div>
        <div className="page-title">Incident Reporting</div>
        <div className="page-subtitle">Submit threat intelligence to assist coordinated response efforts.</div>
      </div>
      <div className="tabs">
        <div className={`tab ${tab==="file"?"active":""}`} onClick={()=>setTab("file")}>File Report</div>
        <div className={`tab ${tab==="log"?"active":""}`} onClick={()=>setTab("log")}>Report Log ({reports.length})</div>
      </div>
      {tab==="file" ? (
        <div className="g2" style={{alignItems:"start"}}>
          <div>
            {done ? (
              <div className="card" style={{textAlign:"center",padding:40,borderLeft:"2px solid var(--green)"}}><div style={{fontFamily:"var(--serif)",fontSize:22,color:"var(--text)",marginBottom:8}}>Report received.</div><div style={{fontSize:12,color:"var(--text2)"}}>Your submission has been logged and assigned for review.</div></div>
            ) : (
              <div className="card">
                <div style={{fontFamily:"var(--mono)",fontSize:9,letterSpacing:"0.15em",color:"var(--text3)",textTransform:"uppercase",marginBottom:20}}>New Incident Report</div>
                <div className="form-field"><label className="form-label">Incident Classification</label><select className="form-select" value={form.type} onChange={e=>setForm(p=>({...p,type:e.target.value}))}><option value="">Select type...</option>{types.map(t=><option key={t} value={t}>{t}</option>)}</select></div>
                <div className="form-field"><label className="form-label">Incident Description</label><textarea className="form-textarea" placeholder="Provide a detailed account. Include sender addresses, URLs, phone numbers, and any other indicators of compromise..." value={form.desc} onChange={e=>setForm(p=>({...p,desc:e.target.value}))} rows={5}></textarea></div>
                <div className="g2">
                  <div className="form-field"><label className="form-label">Severity Assessment</label><select className="form-select" value={form.severity} onChange={e=>setForm(p=>({...p,severity:e.target.value}))}><option value="Low">Low</option><option value="Medium">Medium</option><option value="High">High</option><option value="Critical">Critical</option></select></div>
                  <div className="form-field"><label className="form-label">Location</label><input className="form-input" placeholder="City, Country" value={form.location} onChange={e=>setForm(p=>({...p,location:e.target.value}))} /></div>
                </div>
                <button className="btn btn-primary" style={{width:"100%",justifyContent:"center"}} onClick={submit} disabled={!form.type||!form.desc||loading}>{loading?"Submitting...":"Submit Report"}</button>
              </div>
            )}
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <div className="card" style={{borderLeft:"2px solid rgba(255,59,92,0.4)"}}>
              <div style={{fontFamily:"var(--mono)",fontSize:9,letterSpacing:"0.15em",color:"var(--red)",textTransform:"uppercase",marginBottom:12}}>Reporting Protocol</div>
              {["Include all available indicators: URLs, domains, phone numbers, email addresses","Do not interact with or confront adversaries directly","Preserve evidence — screenshot communications before deletion","Financial losses should also be reported to your bank and local authorities","All reports are reviewed by administrators prior to distribution to response teams"].map((t,i)=>(
                <div key={i} style={{display:"flex",gap:8,marginBottom:7,fontSize:11,color:"var(--text2)"}}><span style={{color:"var(--text3)",flexShrink:0,fontFamily:"var(--mono)"}}>—</span>{t}</div>
              ))}
            </div>
            <div className="card">
              <div style={{fontFamily:"var(--mono)",fontSize:9,letterSpacing:"0.15em",color:"var(--text3)",textTransform:"uppercase",marginBottom:12}}>National Response Contacts</div>
              {[["Kenya","Cyber Crime Unit","+254 703 122 000"],["Rwanda","RIB Cyber Crime","cybercrimes@rib.gov.rw"],["Nigeria","EFCC","info@efcc.gov.ng"],["South Africa","SAPS","10111"]].map(([c,d,v])=>(
                <div key={c} style={{display:"flex",justifyContent:"space-between",padding:"7px 0",borderBottom:"1px solid var(--line)",fontSize:11}}>
                  <span style={{color:"var(--text2)"}}>{c} <span style={{color:"var(--text3)",fontFamily:"var(--mono)",fontSize:9}}>{d}</span></span>
                  <span style={{fontFamily:"var(--mono)",fontSize:9,color:"var(--text3)"}}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="card card-flush">
          <table className="tbl">
            <thead><tr><th>Type</th><th>Description</th><th>Severity</th><th>Location</th><th>Date</th><th>Status</th></tr></thead>
            <tbody>
              {reports.map(r=>(
                <tr key={r.id}>
                  <td style={{fontWeight:500,fontSize:12}}>{r.type}</td>
                  <td style={{maxWidth:220,fontSize:11,color:"var(--text2)"}}>{r.description.slice(0,72)}...</td>
                  <td><span className={`tag ${r.severity==="Critical"?"tag-red":r.severity==="High"?"tag-amber":"tag-muted"}`}>{r.severity}</span></td>
                  <td style={{fontSize:11,color:"var(--text3)",fontFamily:"var(--mono)"}}>{r.location}</td>
                  <td style={{fontSize:11,color:"var(--text3)",fontFamily:"var(--mono)"}}>{r.date}</td>
                  <td><span className={`tag ${r.status==="Resolved"?"tag-green":r.status==="Under Review"?"tag-amber":"tag-blue"}`}>{r.status==="Under Review"?"REVIEW":r.status.toUpperCase()}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function AdminPage({ reports, onUpdate }) {
  const [tab,setTab] = useState("incidents");
  const stats = {total:reports.length,pending:reports.filter(r=>r.status==="Pending").length,review:reports.filter(r=>r.status==="Under Review").length,resolved:reports.filter(r=>r.status==="Resolved").length};
  const byType = reports.reduce((a,r)=>{a[r.type]=(a[r.type]||0)+1;return a;},{});
  return (
    <div className="page">
      <div className="page-header">
        <div className="page-eyebrow">Administration</div>
        <div className="page-title">Platform Management</div>
        <div className="page-subtitle">Incident oversight, module management, and platform analytics.</div>
      </div>
      <div className="g4" style={{marginBottom:20}}>
        {[["Total Reports",stats.total,""],["Pending",stats.pending,"red"],["Under Review",stats.review,"amber"],["Resolved",stats.resolved,"green"]].map(([l,v,c])=>(
          <div key={l} className="stat-card"><div className={`stat-val ${c}`}>{v}</div><div className="stat-lbl">{l}</div></div>
        ))}
      </div>
      <div className="tabs">
        <div className={`tab ${tab==="incidents"?"active":""}`} onClick={()=>setTab("incidents")}>Incident Queue</div>
        <div className={`tab ${tab==="modules"?"active":""}`} onClick={()=>setTab("modules")}>Module Registry</div>
        <div className={`tab ${tab==="analytics"?"active":""}`} onClick={()=>setTab("analytics")}>Analytics</div>
      </div>
      {tab==="incidents"&&(
        <div className="card card-flush">
          <table className="tbl">
            <thead><tr><th>Reporter</th><th>Type</th><th>Severity</th><th>Summary</th><th>Date</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {reports.map(r=>(
                <tr key={r.id}>
                  <td style={{fontFamily:"var(--mono)",fontSize:10,color:"var(--text2)"}}>{r.reporter}</td>
                  <td style={{fontSize:12,fontWeight:500}}>{r.type}</td>
                  <td><span className={`tag ${r.severity==="Critical"?"tag-red":r.severity==="High"?"tag-amber":"tag-muted"}`}>{r.severity}</span></td>
                  <td style={{fontSize:11,color:"var(--text2)",maxWidth:180}}>{r.description.slice(0,60)}...</td>
                  <td style={{fontFamily:"var(--mono)",fontSize:9,color:"var(--text3)"}}>{r.date}</td>
                  <td><span className={`tag ${r.status==="Resolved"?"tag-green":r.status==="Under Review"?"tag-amber":"tag-blue"}`}>{r.status==="Under Review"?"REVIEW":r.status.toUpperCase()}</span></td>
                  <td>
                    {r.status==="Pending"&&<button className="btn btn-ghost btn-sm" onClick={()=>onUpdate(r.id,{status:"Under Review"})}>Review</button>}
                    {r.status==="Under Review"&&<button className="btn btn-sm" style={{background:"var(--green-dim)",color:"var(--green)",border:"1px solid rgba(0,255,136,0.2)",borderRadius:"var(--r)",cursor:"pointer",fontFamily:"var(--mono)",fontSize:9,padding:"5px 11px",letterSpacing:"0.06em",textTransform:"uppercase"}} onClick={()=>onUpdate(r.id,{status:"Resolved"})}>Resolve</button>}
                    {r.status==="Resolved"&&<span style={{fontFamily:"var(--mono)",fontSize:9,color:"var(--text3)"}}>CLOSED</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {tab==="modules"&&(
        <div className="card card-flush">
          <table className="tbl">
            <thead><tr><th>Module</th><th>Category</th><th>Level</th><th>Lessons</th><th>XP</th><th>Actions</th></tr></thead>
            <tbody>
              {MODULES.map(m=>(
                <tr key={m.id}>
                  <td style={{fontWeight:500,fontSize:13}}>{m.title}</td>
                  <td style={{fontFamily:"var(--mono)",fontSize:9,color:"var(--text3)",letterSpacing:"0.08em"}}>{m.tag}</td>
                  <td><span className={`tag ${m.difficulty==="Beginner"?"tag-green":"tag-amber"}`}>{m.difficulty}</span></td>
                  <td style={{fontFamily:"var(--mono)",fontSize:11,color:"var(--text2)"}}>{m.lessons.length} + quiz</td>
                  <td style={{fontFamily:"var(--mono)",fontSize:11,color:"var(--green)"}}>{m.xp}</td>
                  <td><div style={{display:"flex",gap:6}}><button className="btn btn-ghost btn-sm">Edit</button><button className="btn btn-danger-ghost btn-sm">Archive</button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {tab==="analytics"&&(
        <div className="g2">
          <div className="card">
            <div className="section-hd"><div className="section-title">Incidents by Type</div></div>
            {Object.entries(byType).map(([type,count])=>(
              <div key={type} style={{marginBottom:12}}>
                <div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:4,color:"var(--text2)"}}><span>{type}</span><span style={{fontFamily:"var(--mono)",color:"var(--text3)"}}>{count}</span></div>
                <div className="pbar" style={{height:3}}><div className="pbar-fill" style={{width:`${(count/reports.length)*100}%`}}></div></div>
              </div>
            ))}
          </div>
          <div className="card">
            <div className="section-hd"><div className="section-title">Status Distribution</div></div>
            {[["Pending",stats.pending,"var(--blue)"],["Under Review",stats.review,"var(--amber)"],["Resolved",stats.resolved,"var(--green)"]].map(([s,v,c])=>(
              <div key={s} style={{display:"flex",justifyContent:"space-between",padding:"10px 0",borderBottom:"1px solid var(--line)",alignItems:"center"}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}><div style={{width:6,height:6,borderRadius:"50%",background:c}}></div><span style={{fontSize:12,color:"var(--text2)"}}>{s}</span></div>
                <span style={{fontFamily:"var(--mono)",fontSize:13,color:"var(--text)"}}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ProfilePage({ user, progress, reports }) {
  const done = MODULES.filter(m=>progress[m.id]?.completed);
  const xp   = Object.values(progress).reduce((s,p)=>s+(p.xp||0),0);
  const mine = reports.filter(r=>r.reporter===user.name);
  const avg  = done.length?Math.round(done.reduce((s,m)=>s+(progress[m.id]?.quizScore||0),0)/done.length):null;
  const checklist = [
    {label:"Enable MFA on institutional email",done:true},
    {label:"Use a password manager",done:false},
    {label:"Apply available OS and software updates",done:true},
    {label:"Audit social media privacy settings",done:false},
    {label:"Establish offline backup routine",done:false},
    {label:"Complete Phishing Awareness module",done:!!progress[1]?.completed},
    {label:"Submit at least one incident report",done:mine.length>0},
  ];
  return (
    <div className="page">
      <div className="page-header">
        <div className="page-eyebrow">Account</div>
        <div className="page-title">{user.name}</div>
        <div style={{display:"flex",gap:8,marginTop:8,flexWrap:"wrap"}}>
          <span className="tag tag-muted">{user.email}</span>
          <span className="tag tag-green">{user.level}</span>
          <span className="tag tag-blue">ALU Community</span>
          <span style={{fontFamily:"var(--mono)",fontSize:9,color:"var(--text3)",padding:"2px 0"}}>Member since {user.joined}</span>
        </div>
      </div>
      <div className="g3" style={{marginBottom:20}}>
        <div className="stat-card"><div className="stat-val green">{done.length}</div><div className="stat-lbl">Modules Complete</div></div>
        <div className="stat-card"><div className="stat-val">{xp}</div><div className="stat-lbl">XP Earned</div></div>
        <div className="stat-card"><div className="stat-val blue">{avg!=null?`${avg}%`:"—"}</div><div className="stat-lbl">Avg Assessment Score</div></div>
      </div>
      <div className="g2">
        <div className="card">
          <div className="section-hd"><div className="section-title">Completed Modules</div><div className="section-count">{done.length}</div></div>
          {done.length>0?done.map(m=>(
            <div key={m.id} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 0",borderBottom:"1px solid var(--line)"}}>
              <div style={{flex:1}}><div style={{fontSize:13,fontWeight:500,color:"var(--text)"}}>{m.title}</div><div style={{fontFamily:"var(--mono)",fontSize:9,color:"var(--text3)",letterSpacing:"0.08em",marginTop:2}}>{m.tag}</div></div>
              <span className="tag tag-muted" style={{fontFamily:"var(--mono)"}}>{progress[m.id]?.quizScore}%</span>
              <span className="tag tag-green">+{progress[m.id]?.xp} XP</span>
            </div>
          )):<div style={{padding:"20px 0",color:"var(--text3)",fontSize:12,fontFamily:"var(--mono)"}}>No modules completed. Begin with Phishing Awareness.</div>}
        </div>
        <div className="card">
          <div className="section-hd"><div className="section-title">Hygiene Checklist</div><div className="section-count">{checklist.filter(c=>c.done).length}/{checklist.length}</div></div>
          {checklist.map((c,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderBottom:i<checklist.length-1?"1px solid var(--line)":"none",fontSize:12}}>
              <div style={{width:14,height:14,borderRadius:2,border:`1px solid ${c.done?"var(--green)":"var(--line3)"}`,background:c.done?"var(--green-dim)":"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                {c.done&&<Icon d={I.check} size={8} />}
              </div>
              <span style={{color:c.done?"var(--text)":"var(--text3)"}}>{c.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser]         = useState(null);
  const [page, setPage]         = useState("dashboard");
  const [progress, setProgress] = useState({});
  const [reports, setReports]   = useState(INCIDENT_REPORTS);
  const [toasts, setToasts]     = useState([]);

  useEffect(()=>{
    const s=document.createElement("style");
    s.textContent=css;
    document.head.appendChild(s);
    return ()=>document.head.removeChild(s);
  },[]);

  const toast = useCallback((type,title,msg)=>{
    const id=Date.now();
    setToasts(p=>[...p,{id,type,title,msg}]);
    setTimeout(()=>setToasts(p=>p.filter(t=>t.id!==id)),4000);
  },[]);

  const saveProgress = (moduleId,data) => { setProgress(p=>({...p,[moduleId]:{...p[moduleId],...data}})); if(data.completed) toast("ok","Module complete",`+${data.xp} XP earned`); };
  const addReport    = (r) => { setReports(p=>[r,...p]); toast("ok","Report submitted","Assigned for administrator review."); };
  const updateReport = (id,u) => { setReports(p=>p.map(r=>r.id===id?{...r,...u}:r)); toast("inf","Status updated",`Report marked as ${u.status}.`); };

  if(!user) return <AuthScreen onLogin={u=>{setUser(u);toast("ok","Authenticated",`Session started for ${u.name}.`)}} />;

  const nav=[
    {id:"dashboard",label:"Overview",icon:I.home},
    {id:"learn",label:"Modules",icon:I.learn},
    {id:"report",label:"Incidents",icon:I.report,badge:reports.filter(r=>r.status==="Pending").length},
    {id:"profile",label:"Profile",icon:I.profile},
    ...(user.role==="admin"?[{id:"admin",label:"Admin",icon:I.admin}]:[]),
  ];
  const titles={dashboard:"Overview",learn:"Curriculum",report:"Incident Management",profile:"Account",admin:"Administration"};

  return (
    <div className="app">
      <Toast toasts={toasts} remove={id=>setToasts(p=>p.filter(t=>t.id!==id))} />
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="logo-wordmark">JIKINGE</div>
          <div className="logo-sub">// Africa Cyber Platform</div>
        </div>
        <nav className="nav">
          <div className="nav-group-label">Navigation</div>
          {nav.map(item=>(
            <div key={item.id} className={`nav-item ${page===item.id?"active":""}`} onClick={()=>setPage(item.id)}>
              <span className="nav-icon"><Icon d={item.icon} size={14} /></span>
              {item.label}
              {item.badge>0&&<span className="nav-badge">{item.badge}</span>}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="user-row" onClick={()=>setPage("profile")}>
            <div className="initials">{user.initials}</div>
            <div className="user-meta"><div className="user-name-sm">{user.name}</div><div className="user-role-sm">{user.role==="admin"?"ADMINISTRATOR":"STUDENT"}</div></div>
          </div>
          <button className="sign-out-btn" onClick={()=>{setUser(null);setProgress({});}}>SIGN OUT</button>
        </div>
      </aside>
      <div className="main">
        <div className="topbar">
          <div style={{display:"flex",alignItems:"center"}}>
            <span className="topbar-breadcrumb">JIKINGE AFRICA</span>
            <span className="topbar-sep">/</span>
            <span className="topbar-page">{titles[page]}</span>
          </div>
          <div className="topbar-right">
            <div style={{display:"flex",alignItems:"center",gap:6,marginRight:8}}>
              <div className="status-dot"></div>
              <span style={{fontFamily:"var(--mono)",fontSize:9,color:"var(--text3)",letterSpacing:"0.1em"}}>ONLINE</span>
            </div>
            <button className="topbar-btn" onClick={()=>toast("inf","Advisory","Apply available software updates — patch management reduces attack surface.")}>
              <Icon d={I.bell} size={14} />
            </button>
            <div className="initials" style={{width:28,height:28,fontSize:10,cursor:"pointer",borderRadius:"var(--r)"}} onClick={()=>setPage("profile")}>{user.initials}</div>
          </div>
        </div>
        {page==="dashboard"&&<Dashboard user={user} progress={progress} reports={reports} modules={MODULES} onNav={setPage} />}
        {page==="learn"&&<LearnPage progress={progress} onProgress={saveProgress} />}
        {page==="report"&&<ReportPage user={user} reports={reports} onAdd={addReport} />}
        {page==="profile"&&<ProfilePage user={user} progress={progress} reports={reports} />}
        {page==="admin"&&user.role==="admin"&&<AdminPage reports={reports} onUpdate={updateReport} />}
      </div>
    </div>
  );
}
