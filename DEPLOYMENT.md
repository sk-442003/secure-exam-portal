# Deployment Guide: College Lab Server

This document outlines the exact, copy-paste steps an instructor must take to host the Anti-Cheating Secure Exam Portal locally on a laboratory network, allowing all students to seamlessly connect via their own workstations using an IP Address.

---

## 🚀 Requirement Checklist
1. The **Host PC (Admin/Server PC)** must be on the same Local Area Network (LAN/Wi-Fi) as the student machines.
2. Python 3+ must be installed on the Host PC.
3. The Flask package must be installed (`pip install flask`).

---

## Step 1: Discover the Host IP Address
Students will connect to the exam by entering the Admin PC's local IP address into their web browser.

**On the Windows Host PC:**
1. Open the Command Prompt (`cmd`).
2. Type `ipconfig` and press Enter.
3. Look for the adapter connected to the network (e.g., `Wireless LAN adapter Wi-Fi` or `Ethernet adapter Ethernet`).
4. Find the **IPv4 Address**. It will look something like `192.168.1.5` or `10.0.0.8`.
   - **Write this down.** This is your `<HOST_IP>`.

---

## Step 2: Configure the Firewall
Windows Firewall blocks incoming traffic on custom ports like 5000 by default. You must allow it.

1. Open **Windows Security** -> **Firewall & network protection**.
2. Click **Advanced settings**.
3. Right-click **Inbound Rules** (on the left panel) -> **New Rule...**
4. Select **Port** -> Next.
5. Select **TCP** and type `5000` into Specific local ports -> Next.
6. Select **Allow the connection** -> Next.
7. Leave Domain/Private/Public checked -> Next.
8. Name it `Flask Exam Server` -> Finish.

---

## Step 3: Start the Flask Server
The Flask application is already configured to bind to `0.0.0.0` (which tells it to accept connections from anyone on the network).

**On the Host PC:**
1. Open Command Prompt or PowerShell.
2. Navigate to the project folder where `app.py` is located.
3. Run the application:
   ```bash
   python app.py
   ```
4. You should see an output that says `Running on http://0.0.0.0:5000` or similar. **Do not close this window.**

---

## Step 4: Connecting the Students
Instruct your students to open Google Chrome or Microsoft Edge on their lab computers.

Have them type the following into the URL address bar:
`http://<HOST_IP>:5000/`

*Example: If the instructor's IP was `192.168.1.5`, the students will type `http://192.168.1.5:5000/`*

### Accounts
- Admins can log in using `admin` / `password`.
- Students can log in using `STU-001` / `password`, `STU-002`, etc.

**Important**: Do not use `https://`. The local application uses standard `http`.
