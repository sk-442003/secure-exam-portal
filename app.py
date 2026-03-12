from flask import Flask, render_template, request, jsonify, redirect
import json, random, datetime, sqlite3
import config

app = Flask(__name__)
DB_FILE = 'exam.db'

def get_db():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    return conn

# ---------- Pages ----------
@app.route("/")
def login_page():
    return render_template("login.html", server_name=config.SERVER_NAME)

@app.route("/exam")
def exam_page():
    return render_template("exam.html")

@app.route("/admin_dashboard")
def admin_dashboard_page():
    return render_template("admin_dashboard.html")

@app.route("/student_dashboard")
def student_dashboard_page():
    return render_template("student_dashboard.html")

@app.route("/leaderboard")
def leaderboard_page():
    return render_template("leaderboard.html")

# ---------- API: LOGIN ----------
@app.route("/api/login", methods=["POST"])
def login():
    data = request.json
    username = data.get("username")
    password = data.get("password")

    with get_db() as conn:
        user = conn.execute("SELECT * FROM users WHERE username = ? AND password = ?", (username, password)).fetchone()
        
        if not user:
            return jsonify({"error": "Invalid credentials"}), 401
        
        role = user["role"]
        
        # If student, check if they already attempted
        if role == "student":
            response = conn.execute("SELECT submitted FROM responses WHERE roll = ?", (username,)).fetchone()
            if response and response["submitted"]:
                # We allow them to login to see dashboard but not take exam again.
                pass 

    return jsonify({"success": True, "role": role})

# ---------- API: USER MANAGEMENT ----------
@app.route("/api/users", methods=["GET", "POST", "PUT", "DELETE"])
def manage_users():
    if request.method == "GET":
        with get_db() as conn:
            users = conn.execute("SELECT username, role FROM users").fetchall()
            safe_users = [{"username": u["username"], "role": u["role"]} for u in users]
        return jsonify(safe_users)
        
    if request.method == "POST":
        data = request.json
        username = data.get("username")
        password = data.get("password")
        role = data.get("role", "student")
        
        try:
            with get_db() as conn:
                conn.execute("INSERT INTO users (username, password, role) VALUES (?, ?, ?)", (username, password, role))
            return jsonify({"success": True})
        except sqlite3.IntegrityError:
            return jsonify({"error": "Username already exists"}), 400
            
    if request.method == "PUT":
        data = request.json
        username = data.get("username")

        if not username:
            return jsonify({"error": "Username required"}), 400

        with get_db() as conn:
            user = conn.execute("SELECT * FROM users WHERE username = ?", (username,)).fetchone()
            if not user:
                return jsonify({"error": "User not found"}), 404

            password = data.get("password") or user["password"]
            role = data.get("role") or user["role"]
            
            conn.execute("UPDATE users SET password = ?, role = ? WHERE username = ?", (password, role, username))
            
        return jsonify({"success": True, "message": "User updated successfully"})
            
    if request.method == "DELETE":
        data = request.json
        username = data.get("username")
        with get_db() as conn:
            conn.execute("DELETE FROM users WHERE username = ?", (username,))
        return jsonify({"success": True})

# ---------- API: START EXAM LOGGING ----------
@app.route("/api/start_exam", methods=["POST"])
def start_exam():
    data = request.json
    roll = data.get("roll")
    ip = request.remote_addr
    start_time = datetime.datetime.now().isoformat()
    
    with get_db() as conn:
        r = conn.execute("SELECT submitted FROM responses WHERE roll = ?", (roll,)).fetchone()
        
        if r:
            if r["submitted"]:
                return jsonify({"error": "Already attempted."})
            else:
                conn.execute("UPDATE responses SET start_time = ? WHERE roll = ?", (start_time, roll))
        else:
            conn.execute('''
                INSERT INTO responses (roll, ip, start_time, submitted, score, tab_switches)
                VALUES (?, ?, ?, 0, 0, 0)
            ''', (roll, ip, start_time))

    return jsonify({"success": True})

# ---------- API: GET RANDOM QUESTIONS ----------
@app.route("/api/questions")
def get_questions():
    with get_db() as conn:
        questions_db = conn.execute("SELECT * FROM questions").fetchall()
        
    questions = []
    for q in questions_db:
        questions.append({
            "id": q["id"],
            "question": q["question"],
            "answer": q["answer"],
            "options": json.loads(q["options_json"])
        })
        
    if len(questions) > config.TOTAL_QUESTIONS:
        selected = random.sample(questions, config.TOTAL_QUESTIONS)
    else:
        selected = questions

    for q in selected:
        random.shuffle(q["options"])

    return jsonify(selected)

# ---------- API: SUBMIT EXAM ----------
@app.route("/api/submit", methods=["POST"])
def submit_exam():
    data = request.json
    roll = data["roll"]
    answers = data["answers"]

    score = 0
    with get_db() as conn:
        questions = conn.execute("SELECT id, answer FROM questions").fetchall()
        for q in questions:
            qid = str(q["id"])
            if qid in answers and answers[qid] == q["answer"]:
                score += 1

        r = conn.execute("SELECT start_time FROM responses WHERE roll = ?", (roll,)).fetchone()
        if r:
            end = datetime.datetime.now()
            end_time = end.isoformat()
            try:
                start = datetime.datetime.fromisoformat(r["start_time"])
                sec = (end - start).total_seconds()
            except Exception as e:
                print(f"Time parse error: {e}")
                sec = 9999
                
            conn.execute('''
                UPDATE responses 
                SET submitted = 1, score = ?, end_time = ?, time_taken = ?
                WHERE roll = ?
            ''', (score, end_time, sec, roll))

    return jsonify({"score": score})

# ---------- API: LOG CHEATING ----------
@app.route("/api/log", methods=["POST"])
def log_event():
    data = request.json
    roll = data["roll"]
    event = data["event"]
    time_str = str(datetime.datetime.now())

    with get_db() as conn:
        # Insert log
        conn.execute("INSERT INTO logs (roll, event, time) VALUES (?, ?, ?)", (roll, event, time_str))

        # Check for tab switches
        if "tab" in event.lower() or "window" in event.lower() or "focus" in event.lower() or "visibility" in event.lower():
            r = conn.execute("SELECT submitted FROM responses WHERE roll = ?", (roll,)).fetchone()
            if r and not r["submitted"]:
                conn.execute("UPDATE responses SET tab_switches = tab_switches + 1 WHERE roll = ?", (roll,))

    return jsonify({"status": "logged"})

# ---------- API: ADMIN DASHBOARD DATA ----------
@app.route("/api/dashboard")
def dashboard_data():
    with get_db() as conn:
        resp_rows = conn.execute("SELECT * FROM responses").fetchall()
        responses = [dict(row) for row in resp_rows]
        
        for r in responses:
            r['submitted'] = bool(r['submitted'])

        log_rows = conn.execute("SELECT * FROM logs").fetchall()
        logs = [dict(row) for row in log_rows]

    return jsonify({
        "responses": responses,
        "logs": logs
    })

# ---------- API: STUDENT STATS ----------
@app.route("/api/student_stats")
def student_stats():
    roll = request.args.get("roll")
    
    with get_db() as conn:
        resp_rows = conn.execute("SELECT roll, score FROM responses WHERE submitted = 1").fetchall()
        submitted = [dict(row) for row in resp_rows]
        
    my_tests = [r for r in submitted if r["roll"] == roll]
    
    total_attended = len(my_tests)
    avg_score = 0
    if total_attended > 0:
        avg_score = round(sum(r["score"] for r in my_tests) / total_attended, 1)
        
    class_avg = 0
    top_score = 0
    if len(submitted) > 0:
        class_avg = round(sum(r["score"] for r in submitted) / len(submitted), 1)
        top_score = max((r["score"] for r in submitted), default=0)
        
    return jsonify({
        "total_attended": total_attended,
        "avg_score": avg_score,
        "class_avg": class_avg,
        "top_score": top_score,
        "can_take_test": total_attended == 0 # Allowing only 1 test for now per user in this demo
    })

# ---------- API: LEADERBOARD ----------
@app.route("/api/leaderboard_data")
def leaderboard_data():
    with get_db() as conn:
        resp_rows = conn.execute("SELECT * FROM responses WHERE submitted = 1").fetchall()
        submitted = [dict(row) for row in resp_rows]
        
    # Sort: Highest Score (Desc), Shortest Time (Asc)
    leaderboard = sorted(submitted, key=lambda x: (-x.get("score", 0), x.get("time_taken") if x.get("time_taken") is not None else 9999))
    
    for l in leaderboard:
        l["submitted"] = bool(l["submitted"])

    return jsonify(leaderboard)

# ---------- Run Server ----------
if __name__ == "__main__":
    from waitress import serve
    import os

    port = int(os.environ.get("PORT", 5000))  # Render provides PORT
    print(f"Starting Production Server on port {port}")
    
    serve(app, host="0.0.0.0", port=port)
