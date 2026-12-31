# 🚀 AutoJob AI — Autonomous Full-Stack Job Search & Career Copilot

[![Live Project Summary](https://img.shields.io/badge/Live_Summary-GitHub_Pages-6366f1?style=for-the-badge&logo=github)](https://mehrabali2001.github.io/autojob-ai-agent/)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://expressjs.com/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![n8n](https://img.shields.io/badge/Automation-n8n-EA4B71?style=for-the-badge&logo=n8n&logoColor=white)](https://n8n.io/)

> **🌐 For Recruiters & HR:** View the interactive visual project overview directly in your browser (no setup required): **[https://mehrabali2001.github.io/autojob-ai-agent/](https://mehrabali2001.github.io/autojob-ai-agent/)**

---

## 📌 Executive Summary (For Hiring Managers & HR)

**AutoJob AI** is an end-to-end, full-stack job search automation platform engineered by **Md Mehrab Ali** (B.Tech CSE). It consolidates job discovery, AI-assisted skill matching, application tracking, cold recruiter outreach, mock interview practice, and multi-channel alerts into a single unified dashboard.

### Why I Built This
Applying across LinkedIn, Naukri, Indeed, and Apna manually involves repetitive form filling, fragmented tracking, and missed recruiter follow-ups. I designed and built AutoJob AI to demonstrate:
- **Full-stack engineering:** React 19 + Vite frontend communicating with a modular Express REST API backend.
- **Practical AI & scoring logic:** Rule-based and LLM-pluggable job matching engine (`aiMatcher.js`) with cover letter and cold-pitch generation.
- **Real-world workflow integrations:** SMTP/Nodemailer email dispatcher, WhatsApp alert adapters (Simulator / CallMeBot / Meta Cloud API / Twilio), live external job API ingestion (Arbeitnow), Google Sheets CSV/webhook sync, and exportable n8n workflows.
- **Polished UX:** Interactive Kanban pipeline, browser Speech API voice assistant & mock interview coach, ATS print-ready resume packets, and a 1-click browser autofill bookmarklet.

---

## ✨ Key Features & Modules

| Module | What It Does | Key Files |
| :--- | :--- | :--- |
| **🎯 AI Job Matcher & Scorer** | Evaluates job listings against candidate skills, role type, and preferred locations; outputs match %, matched/missing skills, tailored cover letter, and cold pitch. | `server/services/aiMatcher.js` |
| **⚡ Live External Job Radar** | Fetches live remote/tech openings from the free Arbeitnow Job Board API and automatically scores & deduplicates them into the tracker. | `server/services/liveJobService.js` |
| **📋 Visual Kanban Pipeline** | Trello-style board across `Discovered` → `Applied` → `Shortlisted` → `Interview` → `Offer` with 1-click status transitions and manual referral tracking. | `client/src/components/KanbanBoard.jsx` |
| **🎙️ AI Voice Assistant & Mock Interview Coach** | Browser-based speech interaction for launching job portals and practicing Frontend, Customer Support, and HR interviews with keyword scoring, strengths/gaps feedback, and model answers. | `client/src/components/VoiceAssistant.jsx`, `server/services/mockInterview.js` |
| **📄 Tailored ATS Resume & Packet Studio** | Generates company-specific application packets with printable PDF export (`window.print()`), plain-text ATS copy, cover letter, and quick recruiter pitch. | `client/src/components/ApplicationPacketModal.jsx` |
| **✉️ Recruiter Cold Email Dispatcher** | Sends personalized applications via SMTP (Nodemailer) or 1-click Gmail Web compose links, with delivery logging. | `server/services/emailSender.js`, `client/src/components/EmailTracker.jsx` |
| **📱 WhatsApp & Alert Hub** | Supports multi-provider alerts (built-in simulator, `wa.me` links, CallMeBot, Meta Cloud API, Twilio) for job approvals and status updates. | `server/services/whatsappService.js`, `client/src/components/WhatsAppHub.jsx` |
| **🚀 1-Click Form AutoFill Bookmarklet** | Generates a browser bookmarklet + copy cards to auto-fill common job application form fields across LinkedIn, Naukri, Indeed, and Google Forms. | `client/src/components/AutofillToolkit.jsx` |
| **📩 Recruiter Email Tracker** | Logs and categorizes recruiter replies (`INTERVIEW_INVITE`, `ASSESSMENT_TEST`, `SHORTLISTED`, `REJECTION`). | `server/services/emailTracker.js` |
| **🔄 n8n Workflow & Sheets Sync** | Ready-to-import n8n cloud/local automation JSON workflows + Google Sheets CSV export and webhook sync. | `n8n/`, `server/services/sheetsSync.js` |
| **⏱️ Automated Scheduler** | Configurable `node-cron` background job scanner running at set intervals with activity logging. | `server/services/scheduler.js` |

---

## 🏗️ System Architecture

```mermaid
flowchart LR
    subgraph UI["Frontend Dashboard (React 19 + Vite :5173)"]
        V["Voice Assistant & Mock Interview"]
        K["Kanban Pipeline & Job Cards"]
        P["ATS Packet & AutoFill Toolkit"]
        H["WhatsApp, Email & n8n Hubs"]
    end

    subgraph API["Backend Server (Node.js + Express :5000)"]
        R["REST API Routes (/api/*)"]
        M["AI Matcher & Scorer"]
        S["Cron Scheduler"]
        L["Live Job Feed (Arbeitnow API)"]
        E["Email Dispatcher (Nodemailer)"]
        W["WhatsApp Service Adapter"]
    end

    subgraph DATA["Persistence & External"]
        J["JSON Data Store (server/data)"]
        G["Google Sheets Webhook / CSV"]
        N["n8n Automation Workflows"]
    end

    UI <-->|"/api Proxy"| R
    R --> M & L & E & W & J
    S --> M & J
    R --> G
    N <--> R
```

---

## 🛠️ Tech Stack

- **Frontend:** React 19, Vite 8, Lucide React, CSS3 (Responsive UI, Print/ATS styling, Web Speech API)
- **Backend:** Node.js, Express 4, Axios, `node-cron`, Nodemailer, `dotenv`, CORS
- **Automation & Integrations:** n8n Workflows, Arbeitnow Open Job API, Google Sheets Webhook/CSV, WhatsApp APIs (Simulator / CallMeBot / Meta Cloud / Twilio)
- **Data Storage:** Lightweight local JSON persistence (`server/services/storage.js`)

---

## 📂 Project Structure

```text
autojob-ai-agent/
├── client/                  # React 19 + Vite frontend dashboard
│   └── src/
│       ├── components/      # KanbanBoard, VoiceAssistant, JobCard, WhatsAppHub,
│       │                    # EmailTracker, AutofillToolkit, N8nHub, StatsTracker, etc.
│       └── App.jsx          # Main dashboard shell & API polling
├── server/                  # Node.js + Express API backend
│   ├── services/            # Modular business logic (aiMatcher, liveJobService,
│   │                        # mockInterview, emailSender, whatsappService, scheduler, etc.)
│   ├── data/                # Local JSON store (runtime logs & secrets gitignored)
│   └── server.js            # Express routes & orchestration
├── n8n/                     # Exportable n8n automation workflows
├── docs/                    # GitHub Pages live HR project summary site
├── start-dev.js             # Launches backend + frontend together
└── start-app.bat            # Windows 1-click launcher
```

---

## ⚙️ Local Setup & Run

```bash
# 1. Clone the repository
git clone https://github.com/mehrabali2001/autojob-ai-agent.git
cd autojob-ai-agent

# 2. Install backend & frontend dependencies
npm --prefix server install
npm --prefix client install

# 3. (Optional) Create local settings from template
# Copy server/data/settings.example.json -> server/data/settings.json
# Add optional SMTP, OpenAI/Anthropic, WhatsApp, or Google Sheets webhook values.

# 4. Run both Backend (:5000) and Frontend (:5173)
npm run dev
```

Open **[http://localhost:5173](http://localhost:5173)** in your browser.  
*(Without API keys, the built-in smart matcher, Kanban board, mock interview coach, and WhatsApp simulator all work out of the box.)*

---

## 🔒 Security & Privacy Note

- Runtime credentials, API keys, sent email logs, notification logs, and `server/data/settings.json` are excluded via `.gitignore`.
- A clean template is included at `server/data/settings.example.json`.

---

## 👨‍💻 Author

**Md Mehrab Ali** — B.Tech CSE Graduate (Frontend Development & Customer Support)  
- GitHub: [@mehrabali2001](https://github.com/mehrabali2001)
- Project Live Summary: [https://mehrabali2001.github.io/autojob-ai-agent/](https://mehrabali2001.github.io/autojob-ai-agent/)
