const STORAGE_KEY = "quizTimeDB";
const ADMIN_KEY = "quizTimeAdmin";
const adminUsers = document.getElementById("admin-users");
const adminIdBox = document.getElementById("admin-id-box");
const timerSecondsInput = document.getElementById("timer-seconds");
const subjectInput = document.getElementById("subject-input");
const saveSettingsButton = document.getElementById("save-settings-btn");
const resetSettingsButton = document.getElementById("reset-settings-btn");
const exportSettingsButton = document.getElementById("export-settings-btn");
const importSettingsButton = document.getElementById("import-settings-btn");
const importFileInput = document.getElementById("import-file-input");
const addSubjectButton = document.getElementById("add-subject-btn");
const newSubjectInput = document.getElementById("new-subject-input");
const subjectSelectAdmin = document.getElementById("subject-select-admin");
const subjectQuestionText = document.getElementById("subject-question-text");
const subjectAnswerInputs = [0, 1, 2, 3].map((index) => document.getElementById(`subject-answer-${index}`));
const saveSubjectQuestionButton = document.getElementById("save-subject-question-btn");
const clearSubjectQuestionButton = document.getElementById("clear-subject-question-btn");
const subjectBuilderStatus = document.getElementById("subject-builder-status");
const subjectQuestionList = document.getElementById("subject-question-list");
const studentNameInput = document.getElementById("student-name");
const studentEmailInput = document.getElementById("student-email");
const registerStudentButton = document.getElementById("register-student-btn");
const studentStatus = document.getElementById("student-status");
const studentListSection = document.getElementById("student-list-section");
const studentList = document.getElementById("student-list");

const isSettingsPage = !!timerSecondsInput;
const isStudentsPage = !!registerStudentButton;
const isQuestionsPage = !!subjectSelectAdmin;

if (sessionStorage.getItem("quizAdminLoggedIn") !== "true") {
  window.location.href = "admin-auth.html";
}
const adminStatus = document.getElementById("admin-status");
const toggleQuizButton = document.getElementById("toggle-quiz-btn");

function getDefaultSettings() {
  return { timerSeconds: 600, subjects: ["General", "Grammar", "Language"] };
}

function getDB() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"quizEnabled":true,"users":[],"questions":[],"settings":{}}');
}

function saveDB(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function exportDB() {
  const data = localStorage.getItem(STORAGE_KEY) || '{"quizEnabled":true,"users":[],"questions":[],"settings":{},"students":[]}';
  const blob = new Blob([data], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "quizTimeDB-export.json";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

function importDBFile(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (!parsed || typeof parsed !== "object") {
        throw new Error("Invalid JSON file.");
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      renderSettings();
      populateSubjectSelect();
      setStatus("Settings imported successfully. Reload other browsers or tabs to see the changes.", "success");
    } catch (error) {
      setStatus("Import failed: invalid JSON file.", "error");
    }
  };
  reader.readAsText(file);
}

function getAdminInfo() {
  return JSON.parse(localStorage.getItem(ADMIN_KEY) || '{"admin":null}');
}

function setStatus(text, type = "info") {
  adminStatus.textContent = text;
  adminStatus.className = `status-message ${type}`;
}

function setBuilderStatus(text, type = "info") {
  subjectBuilderStatus.textContent = text;
  subjectBuilderStatus.className = `status-message ${type}`;
}

function setStudentStatus(text, type = "info") {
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
  const db = getDB();
  let code = generateStudentCode();
  while ((db.students || []).some((student) => student.code === code)) {
    code = generateStudentCode();
  }
  return code;
}

function ensureSettings() {
  const db = getDB();
  db.settings = { ...getDefaultSettings(), ...(db.settings || {}) };
  if (!Array.isArray(db.settings.subjects) || !db.settings.subjects.length) {
    db.settings.subjects = getDefaultSettings().subjects;
  }
  saveDB(db);
  return db.settings;
}

function renderSettings() {
  const settings = ensureSettings();
  timerSecondsInput.value = settings.timerSeconds || 600;
  subjectInput.value = (settings.subjects || []).join("\n");
  populateSubjectSelect();
}

function saveSettings() {
  const db = getDB();
  const timerSeconds = Number(timerSecondsInput.value) || 600;
  const subjects = subjectInput.value
    .split(/\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);

  db.settings = { timerSeconds, subjects: subjects.length ? subjects : getDefaultSettings().subjects };
  saveDB(db);
  populateSubjectSelect();
  setStatus("Quiz timer and subjects updated.", "success");
}

function resetSettings() {
  const db = getDB();
  db.settings = getDefaultSettings();
  saveDB(db);
  renderSettings();
  setStatus("Quiz settings reset to defaults.", "success");
}

function populateSubjectSelect() {
  const settings = ensureSettings();
  const subjects = settings.subjects || [];

  if (isQuestionsPage && subjectSelectAdmin) {
    subjectSelectAdmin.innerHTML = subjects.map((subject) => `<option value="${subject}">${subject}</option>`).join("");

    if (!subjectSelectAdmin.value && subjects.length) {
      subjectSelectAdmin.value = subjects[0];
    }
  }

  if (isQuestionsPage) {
    renderSubjectQuestions();
  }
}

function renderSubjectQuestions() {
  const db = getDB();
  const subject = subjectSelectAdmin.value || "General";
  const questions = Array.isArray(db.questions) ? db.questions.filter((question) => (question.subject || "General") === subject) : [];

  subjectQuestionList.innerHTML = "";

  if (!questions.length) {
    subjectQuestionList.innerHTML = "<p>No questions for this subject yet.</p>";
    return;
  }

  questions.forEach((question, index) => {
    const card = document.createElement("article");
    card.className = "question-card";
    card.innerHTML = `
      <div>
        <h3>${question.question}</h3>
        <ul>
          ${question.answer.map((item) => `<li>${item.text}${item.correct ? " <strong>(Correct)</strong>" : ""}</li>`).join("")}
        </ul>
      </div>
      <div class="admin-user-actions">
        <button type="button" data-action="delete-subject-question" data-subject="${subject}" data-index="${index}">Delete</button>
      </div>
    `;
    subjectQuestionList.appendChild(card);
  });
}

function addSubject() {
  const db = getDB();
  const subjectName = newSubjectInput.value.trim();

  if (!subjectName) {
    setBuilderStatus("Enter a subject name first.", "error");
    return;
  }

  const settings = ensureSettings();
  const subjects = Array.isArray(settings.subjects) ? settings.subjects : [];
  if (!subjects.includes(subjectName)) {
    subjects.push(subjectName);
    db.settings = { ...settings, subjects };
    saveDB(db);
    subjectInput.value = subjects.join("\n");
    populateSubjectSelect();
    newSubjectInput.value = "";
    setBuilderStatus(`Subject "${subjectName}" added.`, "success");
    return;
  }

  setBuilderStatus("That subject already exists.", "error");
}

function saveSubjectQuestion() {
  const db = getDB();
  const subject = subjectSelectAdmin.value.trim();
  const questionText = subjectQuestionText.value.trim();
  const answers = subjectAnswerInputs.map((input, index) => ({
    text: input.value.trim(),
    correct: document.querySelector('input[name="subject-correct-answer"]:checked')?.value === String(index),
  }));

  if (!subject || !questionText || answers.some((item) => !item.text)) {
    setBuilderStatus("Select a subject, add a question, and fill all four options.", "error");
    return;
  }

  if (!answers.some((item) => item.correct)) {
    setBuilderStatus("Choose the correct answer before saving.", "error");
    return;
  }

  if (!Array.isArray(db.questions)) {
    db.questions = [];
  }

  db.questions.push({ subject, question: questionText, answer: answers });
  saveDB(db);
  clearSubjectQuestionForm();
  renderSubjectQuestions();
  setBuilderStatus("Question saved for the selected subject.", "success");
}

function clearSubjectQuestionForm() {
  subjectQuestionText.value = "";
  subjectAnswerInputs.forEach((input) => (input.value = ""));
  document.querySelectorAll('input[name="subject-correct-answer"]').forEach((radio) => {
    radio.checked = false;
  });
}

function renderStudents() {
  const db = getDB();
  const students = db.students || [];

  if (!students.length) {
    if (studentList) {
      studentList.innerHTML = "<p>No students registered yet.</p>";
    }
    if (studentListSection) {
      studentListSection.style.display = "none";
    }
    return;
  }

  if (studentListSection) {
    studentListSection.style.display = "block";
  }
  if (studentList) {
    studentList.innerHTML = "";
  }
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
    if (studentList) {
      studentList.appendChild(card);
    }
  });
}

function registerStudent() {
  const db = getDB();
  const name = studentNameInput?.value.trim();
  const email = studentEmailInput?.value.trim();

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
  saveDB(db);
  if (studentNameInput) studentNameInput.value = "";
  if (studentEmailInput) studentEmailInput.value = "";
  setStudentStatus(`Student registered! Code: ${code}`, "success");
  renderStudents();
}

function renderAdminInfo() {
  const admin = getAdminInfo().admin;
  if (admin && admin.id) {
    adminIdBox.innerHTML = `<strong>Active Admin ID:</strong> ${admin.id}`;
  } else {
    adminIdBox.textContent = "No active admin ID found.";
  }
}

function renderUsers() {
  if (!adminUsers) return;
  const db = getDB();
  adminUsers.innerHTML = "";

  if (!db.users.length) {
    adminUsers.innerHTML = "<li>No users yet.</li>";
    return;
  }

  db.users.forEach((user, index) => {
    const li = document.createElement("li");
    li.className = "admin-user-card";
    li.innerHTML = `
      <strong>${user.name}</strong>
      <span>Status: ${user.status}</span>
      <span>Score: ${user.score}</span>
      <span>Attempts: ${user.attempts}</span>
      <span>Last submitted: ${user.lastSubmittedAt || "Not submitted yet"}</span>
      <div class="admin-user-actions">
        <button data-action="cancel" data-index="${index}">Cancel</button>
        <button data-action="reset" data-index="${index}">Reset</button>
        <button data-action="delete-user" data-index="${index}">Delete</button>
      </div>
    `;
    adminUsers.appendChild(li);
  });
}

function toggleQuiz() {
  const db = getDB();
  db.quizEnabled = !db.quizEnabled;
  saveDB(db);
  toggleQuizButton.textContent = db.quizEnabled ? "Disable Quiz" : "Enable Quiz";
  setStatus(db.quizEnabled ? "Quiz enabled." : "Quiz disabled by admin.", db.quizEnabled ? "success" : "error");
}

function showAdminScreen(screenName) {
  adminScreens.forEach((screen) => {
    screen.classList.toggle("active", screen.id === `screen-${screenName}`);
  });

  screenNavButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.screen === screenName);
  });
}

if (adminUsers) {
  adminUsers.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const db = getDB();
    const index = Number(button.dataset.index);
    const user = db.users[index];

    if (!user) return;

    if (button.dataset.action === "cancel") {
      user.status = "cancelled";
      setStatus(`${user.name} has been cancelled.`, "error");
    }

    if (button.dataset.action === "reset") {
      user.status = "active";
      user.score = 0;
      user.lastSubmittedAt = null;
      setStatus(`${user.name} has been reset.`, "success");
    }

    if (button.dataset.action === "delete-user") {
      db.users.splice(index, 1);
      if (Array.isArray(db.students)) {
        const studentIndex = db.students.findIndex((student) => 
          student.code === user.registrationCode || student.name.toLowerCase() === user.name.toLowerCase()
        );
        if (studentIndex >= 0) {
          db.students.splice(studentIndex, 1);
        }
      }
      saveDB(db);
      renderUsers();
      setStatus(`${user.name} has been deleted permanently.`, "error");
      return;
    }

    saveDB(db);
    renderUsers();
  });
}

if (subjectQuestionList) {
  subjectQuestionList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action='delete-subject-question']");
    if (!button) return;

    const db = getDB();
    const subject = button.dataset.subject;
    const index = Number(button.dataset.index);
    const questions = Array.isArray(db.questions) ? db.questions : [];

    db.questions = questions.filter((question, questionIndex) => !(question.subject === subject && questionIndex === index));
    saveDB(db);
    renderSubjectQuestions();
    setBuilderStatus("Question removed from the subject.", "success");
  });
}

if (studentList) {
  studentList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    if (button.dataset.action === "copy-code") {
      navigator.clipboard.writeText(button.dataset.code);
      setStudentStatus("Code copied to clipboard!", "success");
      return;
    }

    if (button.dataset.action === "delete-student") {
      const db = getDB();
      const index = Number(button.dataset.index);
      db.students.splice(index, 1);
      saveDB(db);
      setStudentStatus("Student removed.", "success");
      renderStudents();
    }
  });
}

if (toggleQuizButton) {
  toggleQuizButton.addEventListener("click", toggleQuiz);
}
if (saveSettingsButton) {
  saveSettingsButton.addEventListener("click", saveSettings);
}
if (resetSettingsButton) {
  resetSettingsButton.addEventListener("click", resetSettings);
}
if (exportSettingsButton) {
  exportSettingsButton.addEventListener("click", exportDB);
}
if (importSettingsButton && importFileInput) {
  importSettingsButton.addEventListener("click", () => importFileInput.click());
  importFileInput.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    if (file) {
      importDBFile(file);
    }
  });
}
if (addSubjectButton) {
  addSubjectButton.addEventListener("click", addSubject);
}
if (registerStudentButton) {
  registerStudentButton.addEventListener("click", registerStudent);
}
if (isSettingsPage) {
  renderSettings();
}
if (isStudentsPage) {
  renderStudents();
}
if (screenNavButtons.length) {
  screenNavButtons.forEach((button) => {
    button.addEventListener("click", () => showAdminScreen(button.dataset.screen));
  });
}
if (subjectSelectAdmin) {
  subjectSelectAdmin.addEventListener("change", renderSubjectQuestions);
  populateSubjectSelect();
}
if (subjectQuestionList && addSubjectButton && saveSubjectQuestionButton && clearSubjectQuestionButton) {
  renderSubjectQuestions();
}
if (toggleQuizButton) {
  toggleQuizButton.textContent = getDB().quizEnabled ? "Disable Quiz" : "Enable Quiz";
}
renderAdminInfo();
if (adminUsers) {
  renderUsers();
}
