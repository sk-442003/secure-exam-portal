let violationChartInstance = null;
let scoreChartInstance = null;

async function loadDashboard() {
  try {
    const res = await fetch("/api/dashboard");
    const data = await res.json();
    updateTables(data);
    updateViolationChart(data.logs);
    updateScoreChart(data.responses);
  } catch (error) {
    console.error("Dashboard failed to load", error);
  }
}

async function loadUsers() {
  try {
    const res = await fetch("/api/users");
    const users = await res.json();
    const tbody = document.querySelector("#usersTable tbody");
    tbody.innerHTML = "";

    users.forEach(u => {
      const tr = document.createElement("tr");

      tr.innerHTML = `
        <td style="font-weight: 600;">${u.username}</td>
        <td>
          <span class="badge badge-${u.role === 'admin' ? 'success' : 'warning'}">
            ${u.role.toUpperCase()}
          </span>
        </td>
        <td style="display: flex; gap: 8px;"></td>
      `;

      const actionTd = tr.querySelector("td:last-child");

      // ✅ Create Edit button safely
      const editBtn = document.createElement("button");
      editBtn.innerHTML = '<i class="fa-solid fa-pen"></i> Edit';
      editBtn.style.cssText = "width:auto;padding:6px 12px;font-size:0.8rem;background:var(--warning);";
      editBtn.addEventListener("click", () => openEditModal(u.username, u.role));

      // ✅ Create Delete button safely
      const delBtn = document.createElement("button");
      delBtn.innerHTML = '<i class="fa-solid fa-trash"></i> Delete';
      delBtn.style.cssText = "width:auto;padding:6px 12px;font-size:0.8rem;background:var(--danger);";
      delBtn.addEventListener("click", () => deleteUser(u.username));

      actionTd.appendChild(editBtn);
      actionTd.appendChild(delBtn);

      tbody.appendChild(tr);
    });
  } catch (e) {
    console.error("Failed to load users", e);
  }
}

async function deleteUser(username) {
  if (!confirm(`Are you sure you want to delete ${username}?`)) return;

  try {
    await fetch("/api/users", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username })
    });
    showToast(`User ${username} deleted successfully`, "success");
    loadUsers();
  } catch (e) {
    showToast(`Failed to delete ${username}`, "error");
  }
}

document.getElementById("addUserForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const username = document.getElementById("newUsername").value;
  const password = document.getElementById("newPassword").value;
  const role = document.getElementById("newRole").value;

  const submitBtn = e.target.querySelector("button[type='submit']");
  const originalHtml = submitBtn.innerHTML;
  submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';
  submitBtn.disabled = true;

  try {
    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password, role })
    });

    const data = await res.json();
    if (data.error) {
      showToast(data.error, "error");
    } else {
      showToast(`User ${username} added successfully!`, "success");
      document.getElementById("addUserModal").classList.remove("active");
      e.target.reset();
      loadUsers();
    }
  } catch (err) {
    showToast("Network error. Could not add user.", "error");
  } finally {
    submitBtn.innerHTML = originalHtml;
    submitBtn.disabled = false;
  }
});

function openEditModal(username, role) {
  document.getElementById("editUsername").value = username;
  document.getElementById("editPassword").value = "";
  document.getElementById("editRole").value = role;
  document.getElementById("editUserModal").classList.add("active");
}
window.openEditModal = openEditModal;
document.getElementById("editUserForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const username = document.getElementById("editUsername").value;
  const password = document.getElementById("editPassword").value;
  const role = document.getElementById("editRole").value;

  const submitBtn = e.target.querySelector("button[type='submit']");
  const originalHtml = submitBtn.innerHTML;
  submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Updating...';
  submitBtn.disabled = true;

  try {
    const payload = { username, role };
    if (password) payload.password = password;

    const res = await fetch("/api/users", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (data.error) {
      showToast(data.error, "error");
    } else {
      showToast(`User ${username} updated!`, "success");
      document.getElementById("editUserModal").classList.remove("active");
      loadUsers();
    }
  } catch (err) {
    showToast("Network error. Could not update.", "error");
  } finally {
    submitBtn.innerHTML = originalHtml;
    submitBtn.disabled = false;
  }
});

function updateTables(data) {
  const sTbody = document.querySelector("#studentTable tbody");
  sTbody.innerHTML = "";

  data.responses.forEach(r => {
    let statusLabel = r.submitted
      ? `<span style="color: var(--success); font-weight: 600;"><i class="fa-solid fa-check"></i> Submitted</span>`
      : `<span style="color: var(--warning); font-weight: 600;"><i class="fa-solid fa-spinner fa-spin"></i> In Progress</span>`;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td style="font-weight: 600;">${r.roll}</td>
      <td style="color: var(--text-muted);">${r.ip}</td>
      <td>${new Date(r.start_time).toLocaleTimeString()}</td>
      <td>${statusLabel}</td>
      <td style="font-weight: 700;">${r.submitted ? r.score : '-'}</td>
  `;
    sTbody.appendChild(tr);
  });

  const lTbody = document.querySelector("#logTable tbody");
  lTbody.innerHTML = "";

  // Show most recent first
  [...data.logs].reverse().forEach(log => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td style="color: var(--text-muted);">${new Date(log.time).toLocaleTimeString()}</td>
      <td style="font-weight: 600; color: var(--danger);">${log.roll}</td>
      <td>${log.event}</td>
  `;
    lTbody.appendChild(tr);
  });
}

function updateViolationChart(logs) {
  const counts = { "Tab Switch": 0, "Right Click": 0, "Copy/Paste": 0, "ESC": 0, "Other": 0 };

  logs.forEach(log => {
    let eventStr = log.event.toLowerCase();
    if (eventStr.includes("tab") || eventStr.includes("visibility") || eventStr.includes("focus")) counts["Tab Switch"]++;
    else if (eventStr.includes("right-click") || eventStr.includes("context menu")) counts["Right Click"]++;
    else if (eventStr.includes("copy") || eventStr.includes("paste")) counts["Copy/Paste"]++;
    else if (eventStr.includes("esc") || eventStr.includes("fullscreen")) counts["ESC"]++;
    else counts["Other"]++;
  });

  const ctx = document.getElementById('violationChart').getContext('2d');

  if (violationChartInstance) {
    violationChartInstance.data.datasets[0].data = Object.values(counts);
    violationChartInstance.update();
  } else {
    violationChartInstance = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: Object.keys(counts),
        datasets: [{
          data: Object.values(counts),
          backgroundColor: ['#3b82f6', '#ef4444', '#f59e0b', '#10b981', '#6b7280'],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'right', labels: { color: '#e2e8f0' } } }
      }
    });
  }
}

function updateScoreChart(responses) {
  // Aggregate scores using simple buckets or direct scores depending on range
  const scores = responses.filter(r => r.submitted).map(r => r.score);
  const scoreCounts = {};

  // Count frequency of each score
  scores.forEach(s => {
    scoreCounts[s] = (scoreCounts[s] || 0) + 1;
  });

  // Sort labels
  const labels = Object.keys(scoreCounts).sort((a, b) => Number(a) - Number(b));
  const data = labels.map(l => scoreCounts[l]);

  const ctx = document.getElementById('scoreChart').getContext('2d');

  if (scoreChartInstance) {
    scoreChartInstance.data.labels = labels;
    scoreChartInstance.data.datasets[0].data = data;
    scoreChartInstance.update();
  } else {
    scoreChartInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: '# of Students',
          data: data,
          backgroundColor: 'rgba(59, 130, 246, 0.8)',
          borderColor: '#3b82f6',
          borderWidth: 1,
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: { beginAtZero: true, ticks: { stepSize: 1, color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.1)' } },
          x: { ticks: { color: '#94a3b8' }, grid: { display: false } }
        },
        plugins: { legend: { display: false } }
      }
    });
  }
}

function showToast(message, type = "success") {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;

  const icon = type === "success"
    ? '<i class="fa-solid fa-circle-check" style="color: var(--success); font-size: 1.2rem;"></i>'
    : '<i class="fa-solid fa-circle-exclamation" style="color: var(--danger); font-size: 1.2rem;"></i>';

  toast.innerHTML = `${icon} <span>${message}</span>`;
  container.appendChild(toast);

  // Trigger animation
  requestAnimationFrame(() => {
    toast.classList.add("show");
  });

  // Remove after 3s
  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 400); // Wait for transition
  }, 3000);
}

// Auto-refresh every 5 seconds
setInterval(loadDashboard, 5000);
loadDashboard();
loadUsers();