async function loadLeaderboard() {
    const res = await fetch("/api/leaderboard_data");
    const data = await res.json();

    const tbody = document.querySelector("#leaderboardTable tbody");
    const podiumCont = document.getElementById("podiumContainer");
    tbody.innerHTML = "";
    podiumCont.innerHTML = "";

    if (data.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;">No completed exams yet.</td></tr>`;
        return;
    }

    const formatTime = (timeSec) => {
        if (!timeSec || timeSec === 9999) return "N/A";
        return `${Math.floor(timeSec / 60)}m ${Math.floor(timeSec % 60)}s`;
    };

    const myRoll = localStorage.getItem('roll');
    const myRole = localStorage.getItem('role');

    // Render Top 3 as Podium Cards
    const top3 = data.slice(0, 3);
    const colors = ["#FFD700", "#C0C0C0", "#CD7F32"];
    const heights = ["220px", "190px", "170px"];

    // Order visually for standard podium logic (2nd, 1st, 3rd)
    const renderOrder = [1, 0, 2].filter(i => top3[i]);

    renderOrder.forEach(i => {
        const entry = top3[i];
        const rank = i + 1;
        const color = colors[i];

        const card = document.createElement("div");
        card.style = `
            background: linear-gradient(180deg, rgba(30, 41, 59, 0.9) 0%, rgba(15, 23, 42, 0.9) 100%);
            border: 2px solid ${color};
            border-radius: 12px 12px 0 0;
            width: 150px;
            height: ${heights[i]};
            display: flex;
            flex-direction: column;
            justify-content: flex-start;
            align-items: center;
            padding: 1rem;
            box-shadow: 0 0 20px ${color}40;
            position: relative;
        `;

        let isMe = (myRole === 'student' && myRoll === entry.roll) ? `<div style="font-size: 0.7rem; color: var(--accent); margin-top: 4px;">(You)</div>` : '';

        card.innerHTML = `
            <i class="fa-solid fa-medal" style="color: ${color}; font-size: 3rem; margin-bottom: 1rem; filter: drop-shadow(0 0 8px ${color}80);"></i>
            <h3 style="color: ${color}; margin-bottom: 4px;">#${rank}</h3>
            <div style="font-weight: bold; font-size: 1.1rem; text-align: center; word-break: break-all;">${entry.roll}</div>
            ${isMe}
            <div style="font-size: 1.5rem; font-weight: 800; color: var(--success); margin-top: auto;">${entry.score}</div>
            <div style="font-size: 0.8rem; color: var(--text-muted);">${formatTime(entry.time_taken)}</div>
        `;
        podiumCont.appendChild(card);
    });

    // Render Remaining as Table Rows
    const rest = data.slice(3);
    rest.forEach((entry, index) => {
        const rank = index + 4;
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td style="text-align: center; font-size: 1.1rem; color: var(--text-muted);"><strong>#${rank}</strong></td>
          <td style="font-weight: 600;">${entry.roll}</td>
          <td style="text-align: center; font-size: 1.2rem; font-weight: 700; color: var(--success);">${entry.score}</td>
          <td style="text-align: right; color: var(--text-muted);">${formatTime(entry.time_taken)}</td>
        `;

        // Highlight if it's the current user
        if (myRole === 'student' && myRoll === entry.roll) {
            tr.style.background = "rgba(59, 130, 246, 0.2)";
        }
        tbody.appendChild(tr);
    });
}

function goBack() {
    const role = localStorage.getItem("role") || "student";
    if (role === "admin") {
        window.location.href = "/admin_dashboard";
    } else {
        window.location.href = "/student_dashboard";
    }
}

loadLeaderboard();
