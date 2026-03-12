document.getElementById("loginForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });

    const data = await res.json();
    const errorCont = document.getElementById("loginError");
    const errorText = document.getElementById("loginErrorText");

    if (!res.ok || data.error) {
      errorText.innerText = data.error || "Authentication failed.";
      errorCont.style.display = "flex";
    } else {
      errorCont.style.display = "none";
      localStorage.setItem("roll", username);
      localStorage.setItem("role", data.role);

      if (data.role === "admin") {
        window.location.href = "/admin_dashboard";
      } else {
        window.location.href = "/student_dashboard";
      }
    }
  });