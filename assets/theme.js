const root = document.documentElement;
try {
  if (localStorage.getItem("theme") === "dark") root.dataset.theme = "dark";
} catch { /* The toggle still works if storage is disabled. */ }

document.addEventListener("DOMContentLoaded", () => {
  const button = document.querySelector("#theme");
  const update = () => button.setAttribute("aria-pressed", root.dataset.theme === "dark");
  update();
  button.hidden = false;
  button.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    update();
    try { localStorage.setItem("theme", root.dataset.theme); } catch {}
  });
});
