# Secure Exam Portal - Deployment & Documentation

A modern, robust, and visually stunning web application designed to host secure, cheat-proof assessments. This system actively monitors candidates during exams, visualizes global performance metrics, and maintains strict administrative control.

---

## 🏗 Technology Stack
The application is built using lightweight, highly scalable vanilla architectures to ensure maximum compatibility across environments.

### Backend Layer
- **Python 3:** The core application heartbeat. 
- **Flask:** Used for routing API endpoints, serving templates, and handling HTTP interactions.
- **Waitress:** A production-grade WSGI server for Python 2 and 3. Waitress takes the Flask app and multithreads it securely to support hundreds of concurrent candidates.
- **JSON Storage:** Used as an ephemeral lightweight database across `users.json`, `responses.json`, `questions.json`, and `logs.json`.

### Frontend Layer
- **HTML5/Vanilla CSS3:** Highly responsive, variable-driven glassmorphism UI.
- **Vanilla JavaScript (ES6):** No heavy frameworks like React. Hand-written scripts govern state management and API fetching.
- **Chart.js:** An open-source HTML5 based charting library used to generate real-time analytical Pie Charts, Bar Charts, and curvilinear Line graphs across the Dashboards.

---

## 🛡 Anti-Cheat Architecture
The application features a heavily fortified client-side security protocol:
1. **Fullscreen Enforcement:** Exams are totally locked to Fullscreen. Exiting via the `ESC` key spawns an impenetrable screen-blur modal that blocks all access to the exam form until the user returns.
2. **Context & Keymap Blocking:** Hard disables standard DOM events `copy, paste, cut, contextmenu (Right Click)`, and aggressively checks for hotkeys mapped to browser DevTools or refreshing.
3. **Visibility & Focus Observation (Alt+Tab Tracking):** Aggressively hooks onto `document.visibilitychange` and `window.blur/focus`. If a user attempts to peek at another window, the exam instantly blurs out using CSS Filters (`filter: blur(10px)`) and logs the violation.

---

## 🚀 Running Locally & Deployment

### 1. Local Setup
1. Ensure you have **Python 3.x** installed.
2. Open your terminal in the project directory.
3. Install dependencies by running:
   ```bash
   pip install Flask waitress
   ```
4. Start the Production Server:
   ```bash
   python app.py
   ```
5. Open a web browser and navigate to: `http://localhost:5000`.

### 2. Free GitHub Deployment Guides (PaaS)
Because this application uses absolute file I/O (JSON appending), you cannot deploy it on serverless read-only systems (like Vercel or GitHub Pages alone). You need a containerized or persistent environment to keep your `.json` data intact.

**Option A: Render (Easiest)**
1. Create a `requirements.txt` file in your project carrying:
   ```
   Flask==3.0.0
   waitress==3.0.0
   ```
2. Upload this application to a public or private GitHub repository.
3. Go to [Render.com](https://render.com/), sign up, and create a **New Web Service**.
4. Connect your GitHub repository.
5. In the Build Command, enter: `pip install -r requirements.txt`
6. In the Start Command, enter: `python app.py` (Render will map to Waitress automatically).

**Option B: PythonAnywhere**
1. Zip your project folder.
2. Sign up on [PythonAnywhere](https://www.pythonanywhere.com/).
3. Open the **Files** tab and upload the ZIP into a new directory. Unzip it via the Bash console.
4. Go to the **Web** tab -> **Add a new web app**.
5. Select **Flask**, and point the absolute Working Directory routing to your `app.py` wrapper. 

*Note: For serious production deployments, consider migrating the `.json` logic to `SQLite` or `PostgreSQL` to prevent eventual concurrent-write locking.*
