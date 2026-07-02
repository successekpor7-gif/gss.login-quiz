// Dom elements
const startScreen = document.getElementById("start-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");
const startButton = document.getElementById("start-btn");
const questiontext = document.getElementById("question-text");
const answerscontainer = document.getElementById("answers-container");
const currentquestionSpan = document.getElementById("current-question");
const totalquestionsSpan = document.getElementById("total-questions");
const scoreSpan = document.getElementById("score");
const finalScoreSpan = document.getElementById("final-score");
const maxScoreSpan = document.getElementById("max-score");
const resultMessage = document.getElementById("result-message");
const restartButton = document.getElementById("restart-btn");
const progressBar = document.getElementById("progress");
const prevButton = document.getElementById("prev-btn");
const nextButton = document.getElementById("next-btn");
const submitButton = document.getElementById("submit-btn");
const playerNameInput = document.getElementById("player-name");
const playerNameDisplay = document.getElementById("player-name-display");
const subjectSelect = document.getElementById("subject-select");
const timerDisplay = document.getElementById("timer-display");
const calcDisplay = document.getElementById("calc-display");
const statusMessage = document.getElementById("status-message");
const confirmOverlay = document.getElementById("confirm-overlay");
const confirmYesButton = document.getElementById("confirm-yes");
const confirmNoButton = document.getElementById("confirm-no");

const DEFAULT_QUESTIONS = [
  {
    question: "what is vowel sound?",
    answer: [
      { text: "Are sounds inplace of a noun", correct: false },
      { text: "Are sounds pronounced without obstruction", correct: true },
      { text: "Are sounds eaisly to pronounce", correct: false },
      { text: "it can be pronounced", correct: false },
    ],
  },
  {
    question: "which is one classification of monopthong",
    answer: [
      { text: "/i/", correct: true },
      { text: "/d/", correct: false },
      { text: "/g/", correct: false },
      { text: "/f/", correct: false },
    ],
  },
  {
    question: "which is ine classification of dipthongs",
    answer: [
      { text: "/ei/", correct: true },
      { text:"/fg/", correct: false },
      { text: "/gh/ ", correct: false },
      { text: "/bt/", correct: false },
    ],
  },
  {
    question: "who is his junior bro",
    answer: [
      { text: " David ndarake", correct: false },
      { text: " Sampson Ndarake", correct: true },
      { text: "Professor Muhammadu Buhari", correct: false },
      { text: " Goodluck Ndarake", correct: false },
    ],
  },
  {
    question: "who is Their Last born",
    answer: [
      { text: " Sampson Ndarake", correct: false },
      { text: "Professor Fransica Bassey", correct: false },
      { text: "Goodluck Ndarake", correct: false },
      { text: " David ndarake", correct: true },
    ],
  },
  {
    question: "who created This website",
    answer: [
      { text: "Professor Success Ndarake", correct: true },
      { text: "Professor Fransica Bassey", correct: false },
      { text: "Professor Muhammadu Buhari", correct: false },
      { text: "Professor Benedict ayade", correct: false },
    ],
  },
  {
    question: "Where is he based",
    answer: [
      { text: "Cross River State", correct: true },
      { text: "Akaw ibom State", correct: false },
      { text: "Anambra State", correct: false },
      { text: "Benue", correct: false },
    ],
  },
  {
    question: "who is his junior bro",
    answer: [
      { text: " David ndarake", correct: false },
      { text: " Sampson Ndarake", correct: true },
      { text: "Professor Muhammadu Buhari", correct: false },
      { text: " Goodluck Ndarake", correct: false },
    ],
  },
  {
    question: "who is Their Last born",
    answer: [
      { text: " Sampson Ndarake", correct: false },
      { text: "Professor Fransica Bassey", correct: false },
      { text: "Goodluck Ndarake", correct: false },
      { text: " David ndarake", correct: true },
    ],
  },
  {
    question: "who created This website",
    answer: [
      { text: "Professor Success Ndarake", correct: true },
      { text: "Professor Fransica Bassey", correct: false },
      { text: "Professor Muhammadu Buhari", correct: false },
      { text: "Professor Benedict ayade", correct: false },
    ],
  },
  {
    question: "Where is he based",
    answer: [
      { text: "Cross River State", correct: true },
      { text: "Akaw ibom State", correct: false },
      { text: "Anambra State", correct: false },
      { text: "Benue", correct: false },
    ],
  },
  {
    question: "who is his junior bro",
    answer: [
      { text: " David ndarake", correct: false },
      { text: " Sampson Ndarake", correct: true },
      { text: "Professor Muhammadu Buhari", correct: false },
      { text: " Goodluck Ndarake", correct: false },
    ],
  },
  {
    question: "who is Their Last born",
    answer: [
      { text: " Sampson Ndarake", correct: false },
      { text: "Professor Fransica Bassey", correct: false },
      { text: "Goodluck Ndarake", correct: false },
      { text: " David ndarake", correct: true },
    ],
  },
];

// quiz state vars
let currentQuestionIndex = 0;
let score = 0;
let selectedAnswers = [];
let playerName = "";
let studentCode = "";
let timerInterval = null;
let timeLeft = 600;
const STORAGE_KEY = "quizTimeDB";

function getDB() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"quizEnabled":true,"users":[],"questions":[],"settings":{"timerSeconds":600,"subjects":["General","Grammar","Language"]},"students":[]}');
}

function saveDB(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function getQuestions() {
  const db = getDB();
  const selectedSubject = subjectSelect?.value || getSettings().subjects?.[0] || "General";
  const normalizedQuestions = (Array.isArray(db.questions) ? db.questions : []).map((question) => ({
    ...question,
    subject: question.subject || "General",
    answer: Array.isArray(question.answer) ? question.answer.map((item) => ({ ...item })) : [],
  }));

  if (!normalizedQuestions.length) {
    db.questions = DEFAULT_QUESTIONS.map((question) => ({
      subject: "General",
      question: question.question,
      answer: question.answer.map((item) => ({ ...item })),
    }));
    saveDB(db);
    return db.questions.filter((question) => (question.subject || "General") === selectedSubject);
  }

  return normalizedQuestions.filter((question) => (question.subject || "General") === selectedSubject);
}

function setStatus(text, type = "info") {
  statusMessage.textContent = text;
  statusMessage.className = `status-message ${type}`;
}

function getSettings() {
  const db = getDB();
  const defaults = { timerSeconds: 600, subjects: ["General", "Grammar", "Language"] };
  return { ...defaults, ...(db.settings || {}) };
}

function populateSubjects() {
  const { subjects = [] } = getSettings();
  subjectSelect.innerHTML = subjects.map((subject) => `<option value="${subject}">${subject}</option>`).join("");

  if (!subjectSelect.value && subjects.length) {
    subjectSelect.value = subjects[0];
  }
}

function updateQuestionSummary() {
  const questions = getQuestions();
  totalquestionsSpan.textContent = questions.length;
  maxScoreSpan.textContent = questions.length;
}

function formatTime(seconds) {
  const mins = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

function updateTimerDisplay() {
  timerDisplay.textContent = formatTime(timeLeft);
}

function startTimer() {
  clearInterval(timerInterval);
  const { timerSeconds = 600 } = getSettings();
  timeLeft = Number(timerSeconds) || 600;
  updateTimerDisplay();

  timerInterval = setInterval(() => {
    timeLeft -= 1;
    updateTimerDisplay();

    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      setStatus("Time is up! The quiz has been submitted.", "error");
      confirmSubmitQuiz();
    }
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

function attachCalculator() {
  document.querySelectorAll(".calc-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const value = button.dataset.calc;
      if (value === "C") {
        calcDisplay.value = "0";
        return;
      }
      if (value === "=") {
        try {
          const result = Function('return (' + calcDisplay.value + ')')();
          calcDisplay.value = Number.isFinite(result) ? String(result) : "0";
        } catch (error) {
          calcDisplay.value = "0";
        }
        return;
      }

      const nextValue = calcDisplay.value === "0" ? value : calcDisplay.value + value;
      calcDisplay.value = nextValue;
    });
  });
}

populateSubjects();
updateQuestionSummary();
updateTimerDisplay();

// EVENT LISTENERS
startButton.addEventListener("click", startQuiz);
restartButton.addEventListener("click", restartQuiz);
attachCalculator();
prevButton.addEventListener("click", goToPreviousQuestion);
nextButton.addEventListener("click", goToNextQuestion);
submitButton.addEventListener("click", showSubmitConfirmation);
confirmYesButton.addEventListener("click", confirmSubmitQuiz);
confirmNoButton.addEventListener("click", hideSubmitConfirmation);
subjectSelect.addEventListener("change", () => {
  updateQuestionSummary();
  if (quizScreen.classList.contains("active")) {
    currentQuestionIndex = 0;
    const questions = getQuestions();
    selectedAnswers = new Array(questions.length).fill(null);
    score = 0;
    showQuestions();
    setStatus("Subject changed. Previous answers have been cleared.", "info");
  }
});

function startQuiz() {
  const db = getDB();
  studentCode = playerNameInput.value.trim().toUpperCase();

  if (!studentCode) {
    setStatus("Please enter your registration code.", "error");
    return;
  }

  const student = (db.students || []).find((s) => s.code === studentCode);
  if (!student) {
    setStatus("Invalid registration code. Please ask the admin to register you.", "error");
    return;
  }

  playerName = student.name;

  if (!db.quizEnabled) {
    setStatus("The quiz is currently disabled by the admin.", "error");
    return;
  }

  const existingUser = db.users.find((entry) => entry.registrationCode === studentCode && entry.status !== "cancelled");
  if (existingUser && existingUser.status !== "cancelled") {
    setStatus(`${playerName}, you are already registered for an active quiz session. Please ask the admin to cancel your old entry before logging in again.`, "error");
    return;
  }

  const questions = getQuestions();
  populateSubjects();

  if (!questions.length) {
    const selectedSubject = subjectSelect.value || "General";
    setStatus(`No questions are available for "${selectedSubject}" yet.`, "error");
    return;
  }

  currentQuestionIndex = 0;
  score = 0;
  selectedAnswers = new Array(questions.length).fill(null);
  scoreSpan.textContent = score;
  hideSubmitConfirmation();
  playerNameDisplay.textContent = `Name: ${playerName}`;

  if (!existingUser) {
    db.users.push({ name: playerName, registrationCode: studentCode, status: "active", score: 0, attempts: 0, lastSubmittedAt: null });
    saveDB(db);
  } else {
    existingUser.status = "active";
    existingUser.score = 0;
    existingUser.attempts += 1;
    existingUser.lastSubmittedAt = null;
    saveDB(db);
  }

  setStatus(`Welcome ${playerName}. Good luck!`, "success");
  startTimer();
  startScreen.classList.remove("active");
  quizScreen.classList.add("active");
  resultScreen.classList.remove("active");

  showQuestions();
}

function showQuestions() {
  const questions = getQuestions();
  if (!questions.length) {
    questiontext.textContent = `No questions available for this subject yet.`;
    answerscontainer.innerHTML = "";
    currentquestionSpan.textContent = "0";
    progressBar.style.width = "0%";
    prevButton.disabled = true;
    nextButton.disabled = true;
    return;
  }

  const currentQuestion = questions[currentQuestionIndex];

  currentquestionSpan.textContent = currentQuestionIndex + 1;

  const progressPercent =
    ((currentQuestionIndex + 1) / questions.length) * 100;
  progressBar.style.width = progressPercent + "%";

  questiontext.textContent = currentQuestion.question;
  prevButton.disabled = currentQuestionIndex === 0;
  nextButton.disabled = currentQuestionIndex === questions.length - 1;

  answerscontainer.innerHTML = "";

  currentQuestion.answer.forEach((answer, answerIndex) => {
    const button = document.createElement("button");
    button.textContent = answer.text;
    button.classList.add("answer-btn");

    if (selectedAnswers[currentQuestionIndex] === answerIndex) {
      button.classList.add("selected");
    }

    button.addEventListener("click", () => selectAnswer(answerIndex));
    answerscontainer.appendChild(button);
  });
}

function selectAnswer(answerIndex) {
  selectedAnswers[currentQuestionIndex] = answerIndex;
  showQuestions();
}

function goToPreviousQuestion() {
  if (currentQuestionIndex > 0) {
    currentQuestionIndex--;
    showQuestions();
  }
}

function goToNextQuestion() {
  if (currentQuestionIndex < getQuestions().length - 1) {
    currentQuestionIndex++;
    showQuestions();
  }
}

function showSubmitConfirmation() {
  confirmOverlay.classList.remove("hidden");
}

function hideSubmitConfirmation() {
  confirmOverlay.classList.add("hidden");
}

function confirmSubmitQuiz() {
  hideSubmitConfirmation();
  stopTimer();

  const questions = getQuestions();

  score = questions.reduce((total, question, index) => {
    return total + (selectedAnswers[index] !== null && question.answer[selectedAnswers[index]].correct ? 1 : 0);
  }, 0);

  const db = getDB();
  const user = db.users.find((entry) => entry.registrationCode === studentCode);
  if (user) {
    user.score = score;
    user.status = "completed";
    user.lastSubmittedAt = new Date().toLocaleString();
    user.attempts += 1;
    saveDB(db);
  }

  scoreSpan.textContent = score;
  showResults();
}

function showResults() {
  quizScreen.classList.remove("active");
  resultScreen.classList.add("active");

  finalScoreSpan.textContent = score;
  const percentage = (score / getQuestions().length) * 100;

  if (percentage === 100) {
    resultMessage.textContent = "Perfect! You're a genius";
  } else if (percentage >= 80) {
    resultMessage.textContent = "Great job! You know your stuff";
  } else if (percentage >= 60) {
    resultMessage.textContent = "Good effort! Keep learning";
  } else if (percentage >= 40) {
    resultMessage.textContent = "Hey! This needs more practice";
  } else {
    resultMessage.textContent = "Ba Ba sporty!";
  }
}

function restartQuiz() {
  stopTimer();
  resultScreen.classList.remove("active");
  startScreen.classList.add("active");
  hideSubmitConfirmation();
  currentQuestionIndex = 0;
  score = 0;
  selectedAnswers = [];
  playerName = "";
  studentCode = "";
  playerNameInput.value = "";
  playerNameDisplay.textContent = "";
  setStatus("", "info");
  scoreSpan.textContent = score;
  finalScoreSpan.textContent = "";
  resultMessage.textContent = "";
}