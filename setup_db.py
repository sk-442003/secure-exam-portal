import sqlite3
import json
import os

DB_FILE = 'exam.db'

def create_schema(cursor):
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS users (
        username TEXT PRIMARY KEY,
        password TEXT NOT NULL,
        role TEXT NOT NULL
    )
    ''')

    cursor.execute('''
    CREATE TABLE IF NOT EXISTS questions (
        id INTEGER PRIMARY KEY,
        question TEXT NOT NULL,
        answer TEXT NOT NULL,
        options_json TEXT NOT NULL
    )
    ''')

    cursor.execute('''
    CREATE TABLE IF NOT EXISTS responses (
        roll TEXT PRIMARY KEY,
        ip TEXT NOT NULL,
        start_time TEXT NOT NULL,
        submitted BOOLEAN NOT NULL,
        score INTEGER NOT NULL,
        tab_switches INTEGER NOT NULL,
        end_time TEXT,
        time_taken REAL
    )
    ''')

    cursor.execute('''
    CREATE TABLE IF NOT EXISTS logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        roll TEXT NOT NULL,
        event TEXT NOT NULL,
        time TEXT NOT NULL
    )
    ''')

def load_json(filename):
    if not os.path.exists(filename):
        return []
    with open(filename, 'r', encoding='utf-8') as f:
        try:
            return json.load(f)
        except json.JSONDecodeError:
            return []

def migrate_data():
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()

    create_schema(cursor)

    # 1. Users
    users = load_json('users.json')
    for u in users:
        cursor.execute('''
            INSERT OR IGNORE INTO users (username, password, role) 
            VALUES (?, ?, ?)
        ''', (u['username'], u['password'], u['role']))
    
    # 2. Questions
    questions = load_json('questions.json')
    for q in questions:
        cursor.execute('''
            INSERT OR IGNORE INTO questions (id, question, answer, options_json) 
            VALUES (?, ?, ?, ?)
        ''', (q['id'], q['question'], q['answer'], json.dumps(q['options'])))

    # 3. Responses
    responses = load_json('responses.json')
    for r in responses:
        cursor.execute('''
            INSERT OR IGNORE INTO responses (roll, ip, start_time, submitted, score, tab_switches, end_time, time_taken) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            r.get('roll'), r.get('ip'), r.get('start_time'), 
            bool(r.get('submitted', False)), r.get('score', 0), 
            r.get('tab_switches', 0), r.get('end_time'), r.get('time_taken')
        ))

    # 4. Logs
    logs = load_json('logs.json')
    for l in logs:
        cursor.execute('''
            INSERT INTO logs (roll, event, time) 
            VALUES (?, ?, ?)
        ''', (l.get('roll'), l.get('event'), l.get('time')))

    conn.commit()
    conn.close()
    print("Database migration complete. JSON data seeded into exam.db safely.")

if __name__ == "__main__":
    migrate_data()
