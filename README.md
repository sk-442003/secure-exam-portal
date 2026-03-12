# 🛡️ Secure Exam Portal

A modern, robust, and visually stunning web application designed to host secure, cheat-proof assessments. This system actively monitors candidates during exams, visualizes global performance metrics, and maintains strict administrative control.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Python](https://img.shields.io/badge/python-3.8%2B-blue)
![Flask](https://img.shields.io/badge/flask-3.0.2-green)

---

## ✨ Features

### 🧑‍🎓 Candidate Experience
- **Sleek UI/UX:** Responsive glassmorphism interface with subtle entrance animations.
- **Real-Time Performance Tracking:** Personalized `Chart.js` line graphs comparing individual scores against class averages and the global top score.
- **Global Leaderboard:** Podium-style visual highlighting for the top 3 candidates, and ranked list for the rest.

### 👮 Invigilation & Security (Anti-Cheat)
- **Fullscreen Enforcement:** Exams are totally locked to Fullscreen. Exiting via the `ESC` key spawns an impenetrable screen warning modal blocking the exam form until the user returns.
- **Context & Keymap Blocking:** Hard disables standard DOM events (`copy`, `paste`, `cut`, `contextmenu` / Right-Click), and aggressively intercepts hotkeys mapped to browser DevTools or refreshing.
- **Visibility & Focus Observation (Alt+Tab Tracking):** Aggressively hooks onto `document.visibilitychange` and `window.blur/focus`. If a candidate attempts to peek at another window, the exam instantly blurs out using CSS Filters (`filter: blur(10px)`) and logs the violation.

### ⚙️ Administrative Dashboard
- **Live Monitoring:** Admins can view candidates currently taking the exam in real-time.
- **Violation Logging & Analytics:** Track every rule broken (Tab switch, Right-click, ESC attempt) in a live data table and categorized Pie Chart.
- **Score Distributions:** Bar charts visualizing the overall class performance.
- **Full User CRUD Management:** Add, Delete, and Edit users (Reset Passwords, Change Roles between Admin/Student) dynamically via modern Toast Notifications.

---

## 🏗 Technology Stack

### Backend
- **Python 3**
- **Flask:** Routing API endpoints, serving templates.
- **Waitress:** Production-grade WSGI server running locally to multithread Flask securely.
- **JSON Storage:** Ephemeral lightweight database mapping across `users.json`, `responses.json`, `questions.json`, and `logs.json`.

### Frontend
- **HTML5 & Vanilla CSS3:** Highly responsive, variable-driven stylesheets featuring `@keyframes` animations and CSS blurs.
- **Vanilla JavaScript (ES6):** State management and asynchronous `fetch` API bridging without the overhead of heavy frameworks.
- **Chart.js:** HTML5 canvas rendering for analytical Pie Charts, Bar Charts, and smoothed Line graphs.

---

## 🚀 Getting Started

### 1. Local Setup
1. Clone this repository to your local machine:
   ```bash
   git clone https://github.com/yourusername/secure-exam-portal.git
   cd secure-exam-portal
   ```
2. Install the required Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Boot the Production Server:
   ```bash
   python app.py
   ```
4. Open your web browser and navigate to: `http://localhost:5000`

### 2. Default Login Credentials
You can log in to explore both interfaces:
- **Admin Portal**: Username: `admin` | Password: `password`
- **Student Dashboard**: Username: `STU-001` | Password: `password123` *(Check `users.json` for more)*

---

## 🌐 Deployment (Free GitHub Hosting)

Because this application uses absolute file I/O (JSON appending) for its database, it **cannot** be deployed on serverless read-only systems like Vercel or GitHub Pages. You need a persistent container environment.

### Using Render.com (Recommended)
1. Fork or upload this complete repository to your GitHub account.
2. Go to [Render.com](https://render.com/), sign up, and click **New Web Service**.
3. Connect your GitHub repository.
4. Set the **Build Command** to:
   ```bash
   pip install -r requirements.txt
   ```
5. Set the **Start Command** to:
   ```bash
   python app.py
   ```
*(Render will automatically map the Flask app to the Waitress WSGI wrapper inside `app.py`).*

> **Note on Architecture For Production Use:** If you intend to use this system for thousands of sequential test-takers concurrently, it is highly recommended that you migrate the `.json` reads/writes in `app.py` to a proper SQLite or PostgreSQL database to avoid concurrent-write locks!
