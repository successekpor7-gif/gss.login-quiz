const STORAGE_KEY = "quizTimeAdmin";
const recoveryUserInput = document.getElementById("recovery-user");
const recoveryStatus = document.getElementById("recovery-status");

function getAdminDB() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"admin":null}');
}

function setStatus(text, type = "info") {
  recoveryStatus.textContent = text;
  recoveryStatus.className = `status-message ${type}`;
}

function recoverAdminId() {
  const username = recoveryUserInput.value.trim();
  const db = getAdminDB();

  if (!db.admin || db.admin.username.toLowerCase() !== username.toLowerCase()) {
    setStatus("No matching admin account found.", "error");
    return;
  }

  setStatus(`Your private admin ID is ${db.admin.id}.`, "success");
}

document.getElementById("recover-btn").addEventListener("click", recoverAdminId);
