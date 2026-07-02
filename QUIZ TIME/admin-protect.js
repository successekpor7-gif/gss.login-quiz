if (sessionStorage.getItem("quizAdminLoggedIn") !== "true") {
  window.location.replace("admin-auth.html");
}
