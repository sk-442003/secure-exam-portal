const roll = localStorage.getItem("roll");
const role = localStorage.getItem("role");

if (!roll || role !== "student") {
    window.location.href = "/";
}

document.getElementById("welcomeMessage").innerText = `Welcome, ${roll}`;

async function loadStats() {
    const res = await fetch(`/api/student_stats?roll=${roll}`);
    const data = await res.json();

    document.getElementById("testsAttended").innerText = data.total_attended;
    document.getElementById("avgScore").innerText = data.avg_score;

    const btn = document.getElementById("startExamBtn");
    if (!data.can_take_test) {
        btn.innerHTML = `<i class="fa-solid fa-check"></i> Completed`;
        btn.disabled = true;
        btn.style.background = "var(--success)";
        btn.style.cursor = "not-allowed";
    }

    // Render Performance Chart
    const ctx = document.getElementById('performanceChart');
    if (ctx) {
        new Chart(ctx.getContext('2d'), {
            type: 'line',
            data: {
                labels: ['Your Score', 'Class Average', 'Top Score'],
                datasets: [{
                    label: 'Score Comparison',
                    data: [data.avg_score, data.class_avg, data.top_score],
                    backgroundColor: 'rgba(59, 130, 246, 0.15)',
                    borderColor: '#3b82f6',
                    pointBackgroundColor: ['#10b981', '#3b82f6', '#f59e0b'],
                    pointBorderColor: '#f8fafc',
                    pointRadius: 6,
                    pointHoverRadius: 8,
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: { 
                        beginAtZero: true, 
                        ticks: { color: '#94a3b8' }, 
                        grid: { color: 'rgba(255,255,255,0.1)' } 
                    },
                    x: { 
                        ticks: { color: '#94a3b8' }, 
                        grid: { display: false } 
                    }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: 'rgba(15, 23, 42, 0.9)',
                        titleColor: '#f8fafc',
                        bodyColor: '#f8fafc',
                        borderColor: 'rgba(255,255,255,0.1)',
                        borderWidth: 1
                    }
                }
            }
        });
    }
}

async function startExam() {
    const btn = document.getElementById("startExamBtn");
    if (btn.disabled) return;

    // Attempt to lock fullscreen on interaction here
    try {
        if (document.documentElement.requestFullscreen) {
            await document.documentElement.requestFullscreen();
        }
    } catch (err) {
        console.warn("Fullscreen deferred to next page");
    }

    // Register start time in backend
    const res = await fetch("/api/start_exam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roll })
    });

    const data = await res.json();
    if (data.success) {
        window.location.href = "/exam";
    } else {
        alert(data.error);
        loadStats();
    }
}

function logout() {
    localStorage.clear();
    window.location.href = "/";
}

loadStats();
