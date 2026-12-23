(function () {
  var choice;
  try {
    choice = localStorage.getItem("invoice-app:theme");
  } catch {
    choice = null;
  }
  var dark =
    choice === "dark" ||
    (choice !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
})();
