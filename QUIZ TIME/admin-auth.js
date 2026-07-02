const STORAGE_KEY = "quizTimeAdmin";
const QUIZ_DB_KEY = "quizTimeDB";
const adminUserInput = document.getElementById("admin-user");
const adminIdInput = document.getElementById("admin-id");
const authStatus = document.getElementById("auth-status");
const studentNameInput = document.getElementById("student-name");
const studentEmailInput = document.getElementById("student-email");
const registerStudentButton = document.getElementById("register-student-btn");
const studentStatus = document.getElementById("student-status");
const studentListSection = document.getElementById("student-list-section");
const studentList = document.getElementById("student-list");
const hasStudentManagement = !!studentList;

function getAdminDB() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"admin":null}');
}

function saveAdminDB(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function getQuizDB() {
  return JSON.parse(localStorage.getItem(QUIZ_DB_KEY) || '{"quizEnabled":true,"users":[],"questions":[],"settings":{},"students":[]}');
}

function saveQuizDB(db) {
  localStorage.setItem(QUIZ_DB_KEY, JSON.stringify(db));
}

function setStatus(text, type = "info") {
  if (!authStatus) return;
  authStatus.textContent = text;
  authStatus.className = `status-message ${type}`;
}

function setStudentStatus(text, type = "info") {
  if (!studentStatus) return;
  studentStatus.textContent = text;
  studentStatus.className = `status-message ${type}`;
}

function generateStudentCode() {
  const prefix = "20266";
  const middleDigits = String(Math.floor(Math.random() * 1000000000)).padStart(9, "0");
  const letters = String.fromCharCode(65 + Math.floor(Math.random() * 26)) + String.fromCharCode(65 + Math.floor(Math.random() * 26));
  return prefix + middleDigits + letters;
}

function ensureUniqueCode() {
  const db = getQuizDB();
  let code = generateStudentCode();
  while (db.students?.some((student) => student.code === code)) {
    code = generateStudentCode();
  }
  return code;
}


function registerAdmin() {
  const username = adminUserInput.value.trim();

  if (!username) {
    setStatus("Please enter an admin username.", "error");
    return;
  }

  const db = getAdminDB();
  if (db.admin) {
    setStatus("An admin account already exists. Use your existing ID to log in or recover it.", "error");
    return;
  }

  const generatedId = "ADM-" + Math.random().toString(36).slice(2, 8).toUpperCase();
  db.admin = { username, id: generatedId };
  saveAdminDB(db);
  setStatus(`Admin account created. Your private ID is ${generatedId}. Keep it safe.`, "success");
}

function loginAdmin() {
  const username = adminUserInput.value.trim();
  const adminId = adminIdInput.value.trim();

  const db = getAdminDB();

  if (!db.admin) {
    setStatus("No admin account exists yet. Register first.", "error");
    return;
  }

  if (db.admin.username === username && db.admin.id === adminId) {
    sessionStorage.setItem("quizAdminLoggedIn", "true");
    window.location.href = "admin.html";
  } else {
    setStatus("Invalid admin credentials. Use the ID generated during registration.", "error");
  }
}

function renderStudents() {
  if (!hasStudentManagement) return;
  const db = getQuizDB();
  const students = db.students || [];

  if (!students.length) {
    studentList.innerHTML = "<p>No students registered yet.</p>";
    if (studentListSection) studentListSection.style.display = "none";
    return;
  }

  if (studentListSection) studentListSection.style.display = "block";
  studentList.innerHTML = "";
  students.forEach((student, index) => {
    const card = document.createElement("article");
    card.className = "question-card";
    card.innerHTML = `
      <div>
        <h3>${student.name}</h3>
        <ul>
          <li><strong>Code:</strong> ${student.code}</li>
          ${student.email ? `<li><strong>Email:</strong> ${student.email}</li>` : ""}
          <li><strong>Registered:</strong> ${student.registeredAt || "Unknown"}</li>
        </ul>
      </div>
      <div class="admin-user-actions">
        <button type="button" data-action="copy-code" data-code="${student.code}">Copy Code</button>
        <button type="button" data-action="delete-student" data-index="${index}">Delete</button>
      </div>
    `;
    studentList.appendChild(card);
  });
}

function registerStudent() {
  const db = getQuizDB();
  const name = studentNameInput.value.trim();
  const email = studentEmailInput.value.trim();

  if (!name) {
    setStudentStatus("Please enter the student's name.", "error");
    return;
  }

  if (!Array.isArray(db.students)) {
    db.students = [];
  }

  const code = ensureUniqueCode();
  const now = new Date().toLocaleString();
  db.students.push({ name, email: email || null, code, registeredAt: now, attempts: 0, status: "active" });
  saveQuizDB(db);
  setStudentStatus(`Student registered! Code: ${code}`, "success");
  if (studentNameInput) studentNameInput.value = "";
  if (studentEmailInput) studentEmailInput.value = "";
  if (hasStudentManagement) renderStudents();
}

if (hasStudentManagement && studentList) {
  studentList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    if (button.dataset.action === "copy-code") {
      navigator.clipboard.writeText(button.dataset.code);
      setStudentStatus("Code copied to clipboard!", "success");
      return;
    }

    if (button.dataset.action === "delete-student") {
      const db = getQuizDB();
      const index = Number(button.dataset.index);
      db.students.splice(index, 1);
      saveQuizDB(db);
      setStudentStatus("Student removed.", "success");
      renderStudents();
    }
  });
}

document.getElementById("register-btn").addEventListener("click", registerAdmin);
document.getElementById("login-btn").addEventListener("click", loginAdmin);
if (registerStudentButton) {
  registerStudentButton.addEventListener("click", registerStudent);
}

if (hasStudentManagement) {
  renderStudents();
}
