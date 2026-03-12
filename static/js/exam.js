// Murugan — Secure Exam Script

const roll = localStorage.getItem("roll") || "unknown";

let answers = {};
let violations = 0;
let timeLeft = 30 * 60; // 30 minutes
const MAX_VIOLATIONS = 3;

// UI Elements
const timerEl = document.getElementById("timer");
const form = document.getElementById("examForm");
const warningModal = document.getElementById("warningModal");
const terminalModal = document.getElementById("terminalModal");
const warningReasonEl = document.getElementById("warningReason");
const dismissWarningBtn = document.getElementById("dismissWarningBtn");

// ---------- LOG FUNCTION ----------
function logEvent(event) {
  fetch("/api/log", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ roll, event })
  });
}

// ---------- PAGE EXIT ATTEMPT ----------
window.addEventListener("beforeunload", () => {
  logEvent("Attempted page exit");
});

// ---------- FULLSCREEN & EXAM START ----------
const startOverlay = document.getElementById("startOverlay");
const realStartBtn = document.getElementById("realStartBtn");
let timerInterval;

if (realStartBtn) {
  realStartBtn.addEventListener('click', async () => {
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch (err) { }
    startOverlay.classList.remove('active');
    startTimer();
  });
}

document.addEventListener("fullscreenchange", () => {
  if (!document.fullscreenElement && !startOverlay.classList.contains('active')) {
    violation("ESC Key (Exited Fullscreen)");
    // Show forced full screen modal
    document.getElementById("forceFullscreenOverlay")?.classList.add("active");
  }
});

// Recover fullscreen
document.getElementById("recoverFullscreenBtn")?.addEventListener('click', async () => {
  try {
    if (document.documentElement.requestFullscreen) {
      await document.documentElement.requestFullscreen();
    }
  } catch (err) { }
  document.getElementById("forceFullscreenOverlay")?.classList.remove("active");
});


// ---------- TAB SWITCH (Visibility Change & Blur) ----------
function handleFocusLoss() {
  if (startOverlay && !startOverlay.classList.contains('active')) {
    document.body.style.filter = "blur(10px)";
    violation("Browser lost focus (Alt+Tab / Minimized)");
  }
}

function handleFocusGain() {
  document.body.style.filter = "none";
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    handleFocusLoss();
  } else {
    handleFocusGain();
  }
});

window.addEventListener("blur", handleFocusLoss);
window.addEventListener("focus", handleFocusGain);

// ---------- RIGHT CLICK ----------
document.oncontextmenu = (e) => {
  e.preventDefault();
  violation("Attempted right-click menu");
  return false;
};

// ---------- DOM EVENTS BLOCK (Copy, Cut, Paste) ----------
['copy', 'cut', 'paste'].forEach(evt => {
  document.addEventListener(evt, (e) => {
    e.preventDefault();
    violation(`Attempted to ${evt} content`);
  });
});

// ---------- KEYBOARD BLOCK ----------
document.onkeydown = (e) => {
  // Block DevTools (F12, Ctrl+Shift+I, etc.)
  if (e.key === "F12" || (e.ctrlKey && e.shiftKey && e.key === "I") || (e.ctrlKey && e.shiftKey && e.key === "J") || (e.ctrlKey && e.key === "U")) {
    e.preventDefault();
    violation("Attempted to inspect element or view source");
    return false;
  }

  // Block F5 and Ctrl+R (Refresh/Reload)
  if (e.key === "F5" || (e.ctrlKey && e.key === "r") || (e.ctrlKey && e.key === "R")) {
    e.preventDefault();
    violation("Attempted to refresh page");
    return false;
  }

  // Block Ctrl/Cmd key combos
  if (e.ctrlKey || e.metaKey) {
    if (e.key !== "v" && e.key !== "c" && e.key !== "x") {
      e.preventDefault();
    }
  }

  // Esc key usually exits fullscreen
  if (e.key === "Escape") {
    violation("Pressed ESC key");
  }
};

// ---------- WARNING MODAL LOGIC ----------
if (dismissWarningBtn) {
  dismissWarningBtn.addEventListener('click', () => {
    warningModal.classList.remove('active');
    try { document.documentElement.requestFullscreen().catch(() => { }); } catch (e) { }
  });
}

// ---------- VIOLATION HANDLER ----------
function violation(reason) {
  violations++;
  logEvent(reason);

  if (violations >= MAX_VIOLATIONS) {
    terminalModal.classList.add('active');
    setTimeout(() => {
      submitExam();
    }, 3000);
  } else {
    warningReasonEl.innerText = `${reason}. Warning ${violations} of ${MAX_VIOLATIONS}. Exam terminates after ${MAX_VIOLATIONS} violations.`;
    warningModal.classList.add('active');
  }
}

// ---------- TIMER ----------
function startTimer() {
  timerInterval = setInterval(() => {
    timeLeft--;

    const min = Math.floor(timeLeft / 60);
    const sec = String(timeLeft % 60).padStart(2, "0");

    if (timeLeft < 300) {
      timerEl.classList.add("urgent");
    }

    timerEl.innerHTML = `<i class="fa-regular fa-clock"></i> <span>${min}:${sec}</span>`;

    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      submitExam(true); // force submit
    }

  }, 1000);
}

// ---------- LOAD QUESTIONS ----------
async function loadQuestions() {
  const res = await fetch("/api/questions");
  const qs = await res.json();

  let htmlContent = "";

  qs.forEach((q, index) => {
    let block = `
      <div class="question-card">
        <div class="question-text">
          <span class="question-number">Q${index + 1}</span>
          <span>${q.question}</span>
        </div>
        <div class="options-group">
    `;

    q.options.forEach((opt, optIndex) => {
      let uniqueId = `q_${q.id}_opt_${optIndex}`;
      // Fix missing html bracket options by escaping XML chars
      let safeOpt = opt.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      block += `
        <label class="option-label" for="${uniqueId}">
          <input type="radio" id="${uniqueId}" name="${q.id}" value="${safeOpt}">
          <span class="custom-radio"></span>
          <span>${safeOpt}</span>
        </label>
      `;
    });

    block += `</div></div>`;
    htmlContent += block;
  });

  form.innerHTML = htmlContent;
}

loadQuestions();

// ---------- SUBMIT ----------
const submitBtn = document.getElementById("submitBtn");
if (submitBtn) {
  submitBtn.addEventListener("click", submitExam);
}

function submitExam(force = false) {
  if (!force) {
    if (!confirm("Are you sure you want to submit your exam? This action cannot be undone.")) {
      return;
    }
  }

  if (timerInterval) clearInterval(timerInterval);
  const inputs = document.querySelectorAll("input[type=radio]:checked");

  inputs.forEach(i => {
    answers[i.name] = i.value;
  });

  if (submitBtn) {
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Submitting...';
    submitBtn.disabled = true;
  }

  fetch("/api/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      roll: roll,
      answers: answers
    })
  })
    .then(r => r.json())
    .then(data => {
      window.location.href = "/leaderboard";
    });
}