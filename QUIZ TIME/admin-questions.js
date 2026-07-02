const STORAGE_KEY = "quizTimeDB";
const statusBox = document.getElementById("admin-status");
const questionList = document.getElementById("question-list");
const form = document.getElementById("question-form");
const questionInput = document.getElementById("question-text");
const answerInputs = [0, 1, 2, 3].map((index) => document.getElementById(`answer-${index}`));
const addQuestionButton = document.getElementById("add-question-btn");
const resetQuestionsButton = document.getElementById("reset-questions-btn");
const subjectSelect = document.getElementById("question-subject-select");
const newSubjectInput = document.getElementById("new-subject-input");
const addSubjectButton = document.getElementById("add-subject-btn");
const subjectDeleteSelect = document.getElementById("subject-delete-select");
const deleteSubjectButton = document.getElementById("delete-subject-btn");
const subjectBuilderStatus = document.getElementById("subject-builder-status");

let editingIndex = -1;

function getDB() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"quizEnabled":true,"users":[],"questions":[],"settings":{}}');
}

function saveDB(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function getDefaultSettings() {
  return { timerSeconds: 600, subjects: ["General", "Grammar", "Language"] };
}

function getDefaultQuestions() {
  return [
    {
      subject: "General",
      question: "what is vowel sound?",
      answer: [
        { text: "Are sounds inplace of a noun", correct: false },
        { text: "Are sounds pronounced without obstruction", correct: true },
        { text: "Are sounds eaisly to pronounce", correct: false },
        { text: "it can be pronounced", correct: false },
      ],
    },
    {
      subject: "General",
      question: "which is one classification of monopthong",
      answer: [
        { text: "/i/", correct: true },
        { text: "/d/", correct: false },
        { text: "/g/", correct: false },
        { text: "/f/", correct: false },
      ],
    },
    {
      subject: "General",
      question: "which is one classification of dipthongs",
      answer: [
        { text: "/ei/", correct: true },
        { text: "/fg/", correct: false },
        { text: "/gh/ ", correct: false },
        { text: "/bt/", correct: false },
      ],
    },
  ];
}

function setStatus(text, type = "info") {
  statusBox.textContent = text;
  statusBox.className = `status-message ${type}`;
}

function setSubjectBuilderStatus(text, type = "info") {
  if (!subjectBuilderStatus) return;
  subjectBuilderStatus.textContent = text;
  subjectBuilderStatus.className = `status-message ${type}`;
}

function getSettings() {
  const db = getDB();
  return { ...getDefaultSettings(), ...(db.settings || {}) };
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

function ensureQuestions() {
  const db = getDB();
  if (!Array.isArray(db.questions) || !db.questions.length) {
    db.questions = getDefaultQuestions();
    saveDB(db);
  }
  return db.questions;
}

function renderSubjects() {
  const { subjects } = ensureSettings();

  if (subjectSelect) {
    subjectSelect.innerHTML = subjects.map((subject) => `<option value="${subject}">${subject}</option>`).join("");
    if (!subjectSelect.value && subjects.length) {
      subjectSelect.value = subjects[0];
    }
  }

  if (subjectDeleteSelect) {
    subjectDeleteSelect.innerHTML = subjects.map((subject) => `<option value="${subject}">${subject}</option>`).join("");
    if (!subjectDeleteSelect.value && subjects.length) {
      subjectDeleteSelect.value = subjects[0];
    }
  }
}

function renderQuestions() {
  const questions = ensureQuestions();
  questionList.innerHTML = "";

  if (!questions.length) {
    questionList.innerHTML = "<p>No questions saved yet.</p>";
    return;
  }

  const selectedSubject = subjectSelect?.value || getSettings().subjects[0] || "General";
  const filteredQuestions = questions
    .map((question, index) => ({ ...question, index }))
    .filter((question) => (question.subject || "General") === selectedSubject);

  if (!filteredQuestions.length) {
    questionList.innerHTML = `<p>No questions saved yet for subject "${selectedSubject}".</p>`;
    return;
  }

  filteredQuestions.forEach((question) => {
    const card = document.createElement("article");
    card.className = "question-card";
    card.innerHTML = `
      <div>
        <h3>${question.question}</h3>
        <p><strong>Subject:</strong> ${question.subject}</p>
        <ul>
          ${question.answer
            .map((item) => `<li>${item.text}${item.correct ? " <strong>(Correct)</strong>" : ""}</li>`)
            .join("")}
        </ul>
      </div>
      <div class="admin-user-actions">
        <button type="button" data-action="edit" data-index="${question.index}">Edit</button>
        <button type="button" data-action="delete" data-index="${question.index}">Delete</button>
      </div>
    `;
    questionList.appendChild(card);
  });
}

function loadQuestion(index) {
  const questions = ensureQuestions();
  const question = questions[index];

  if (!question) return;

  editingIndex = index;
  if (subjectSelect) {
    subjectSelect.value = question.subject || "General";
  }
  questionInput.value = question.question;
  answerInputs.forEach((input, answerIndex) => {
    input.value = question.answer[answerIndex]?.text || "";
  });

  const correctIndex = question.answer.findIndex((item) => item.correct);
  document.querySelectorAll('input[name="correct-answer"]').forEach((radio) => {
    radio.checked = Number(radio.value) === correctIndex;
  });
}

function saveQuestion(event) {
  event.preventDefault();

  const db = getDB();
  const text = questionInput.value.trim();
  const subject = subjectSelect?.value || "General";
  const answers = answerInputs.map((input, index) => ({
    text: input.value.trim(),
    correct: document.querySelector('input[name="correct-answer"]:checked')?.value === String(index),
  }));

  if (!text || answers.some((item) => !item.text)) {
    setStatus("Please fill in the question and all four options.", "error");
    return;
  }

  if (!answers.some((item) => item.correct)) {
    setStatus("Select the correct option before saving.", "error");
    return;
  }

  if (!Array.isArray(db.questions)) {
    db.questions = [];
  }

  const newQuestion = { subject, question: text, answer: answers };

  if (editingIndex >= 0) {
    db.questions[editingIndex] = newQuestion;
    setStatus("Question updated.", "success");
  } else {
    db.questions.push(newQuestion);
    setStatus("Question added.", "success");
  }

  saveDB(db);
  editingIndex = -1;
  form.reset();
  renderQuestions();
}

function addSubject() {
  const subjectName = newSubjectInput?.value.trim();
  if (!subjectName) {
    setSubjectBuilderStatus("Enter a subject name first.", "error");
    return;
  }

  const db = getDB();
  const settings = ensureSettings();
  const subjects = Array.isArray(settings.subjects) ? settings.subjects : [];

  if (subjects.includes(subjectName)) {
    setSubjectBuilderStatus("That subject already exists.", "error");
    return;
  }

  subjects.push(subjectName);
  db.settings = { ...settings, subjects };
  saveDB(db);
  renderSubjects();
  if (newSubjectInput) {
    newSubjectInput.value = "";
  }
  setSubjectBuilderStatus(`Subject "${subjectName}" added.`, "success");
}

function deleteSubject() {
  const subjectName = subjectDeleteSelect?.value;
  if (!subjectName) {
    setSubjectBuilderStatus("Select a subject to delete.", "error");
    return;
  }

  const db = getDB();
  const settings = ensureSettings();
  const subjects = Array.isArray(settings.subjects) ? settings.subjects : [];

  if (subjects.length <= 1) {
    setSubjectBuilderStatus("At least one subject must remain.", "error");
    return;
  }

  const remainingSubjects = subjects.filter((subject) => subject !== subjectName);
  if (remainingSubjects.length === subjects.length) {
    setSubjectBuilderStatus("Subject not found.", "error");
    return;
  }

  db.settings = { ...settings, subjects: remainingSubjects };
  if (Array.isArray(db.questions)) {
    db.questions = db.questions.filter((question) => (question.subject || "General") !== subjectName);
  }

  saveDB(db);
  renderSubjects();
  renderQuestions();
  setSubjectBuilderStatus(`Subject "${subjectName}" deleted. All its questions were removed.`, "success");
}

function resetQuestions() {
  const db = getDB();
  db.questions = getDefaultQuestions();
  saveDB(db);
  editingIndex = -1;
  form.reset();
  renderQuestions();
  setStatus("Questions restored to the default bank.", "success");
}

questionList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const index = Number(button.dataset.index);
  const questions = ensureQuestions();
  const question = questions[index];

  if (!question) return;

  if (button.dataset.action === "edit") {
    loadQuestion(index);
    setStatus(`Editing question ${index + 1}.`, "info");
    return;
  }

  if (button.dataset.action === "delete") {
    questions.splice(index, 1);
    const db = getDB();
    db.questions = questions;
    saveDB(db);
    renderQuestions();
    setStatus("Question deleted.", "success");
  }
});

if (subjectSelect) {
  subjectSelect.addEventListener("change", renderQuestions);
}
if (addSubjectButton) {
  addSubjectButton.addEventListener("click", addSubject);
}
if (deleteSubjectButton) {
  deleteSubjectButton.addEventListener("click", deleteSubject);
}

addQuestionButton.addEventListener("click", () => {
  editingIndex = -1;
  form.reset();
  setStatus("Add a new question and choose its correct answer.", "info");
});

resetQuestionsButton.addEventListener("click", resetQuestions);
form.addEventListener("submit", saveQuestion);

renderSubjects();
renderQuestions();
