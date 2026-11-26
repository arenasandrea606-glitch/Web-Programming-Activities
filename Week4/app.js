const screens = document.querySelectorAll(".screen");

const getUsers = () => {
  const raw = localStorage.getItem("users");
  return JSON.parse(raw) ?? [];
};

const show = (id) => {
  screens.forEach((s) => {
    s.classList.toggle("hidden", s.id !== id);
  });
};

// Pagkatapos ng 2 seconds ng loading, lalabas na ang mismong website (#board)
setTimeout(() => show("board"), 2000);

// Navigation & Auth Screen Switching
const toLoginNav = document.querySelector("#toLogin");
const logoutNav = document.querySelector("#logout");
const userBanner = document.querySelector("#userBanner");
const hello = document.querySelector("#welcomeText");

document.addEventListener("click", (e) => {
  const id = e.target.id;

  if (id === "toLogin" || id === "toLoginFromReg") {
    e.preventDefault();
    show("login");
  }
  if (id === "toRegister") {
    e.preventDefault();
    show("register");
  }
  if (e.target.classList.contains("backToBoard")) {
    e.preventDefault();
    show("board");
  }
  if (id === "logout") {
    e.preventDefault();
    userBanner.classList.add("hidden");
    logoutNav.classList.add("hidden");
    toLoginNav.classList.remove("hidden");
    show("board");
  }
});

// Registration
const regForm = document.querySelector("#regForm");
const regMsg = document.querySelector("#regMsg");

regForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = regForm.elements;
  try {
    if (f.password.value.length < 8)
      throw new Error("Password must be at least 8 characters");
    if (f.password.value !== f.confirm.value)
      throw new Error("Passwords do not match");

    const email = f.email.value.trim().toLowerCase();
    if (getUsers().some((u) => u.email === email))
      throw new Error("Email already registered");

    const users = [
      ...getUsers(),
      {
        name: f.name.value.trim(),
        email,
        password: f.password.value,
      },
    ];
    localStorage.setItem("users", JSON.stringify(users));
    regMsg.textContent = "";
    regForm.reset();
    show("login");
  } catch (error) {
    regMsg.textContent = error.message;
  }
});

// Login
const logForm = document.querySelector("#logForm");
const logMsg = document.querySelector("#logMsg");

logForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = logForm.elements;
  const mail = f.email.value.trim().toLowerCase();
  const user = getUsers().find((u) => u.email === mail);

  if (user?.password === f.password.value) {
    hello.textContent = `Welcome, ${user.name}!`;
    userBanner.classList.remove("hidden");
    toLoginNav.classList.add("hidden");
    logoutNav.classList.remove("hidden");
    logMsg.textContent = "";
    logForm.reset();
    show("board");
  } else {
    logMsg.textContent = "Wrong email or password";
  }
});

// Dark Mode Toggle
const root = document.documentElement;
const toggle = document.querySelector("#themeToggle");

const setTheme = (name) => {
  const dark = name === "dark";
  root.dataset.theme = name;
  toggle.textContent = dark ? "Light" : "Dark";
  localStorage.setItem("theme", name);
};

const systemDark = matchMedia("(prefers-color-scheme: dark)").matches;
const saved = localStorage.getItem("theme");
setTheme(saved ?? (systemDark ? "dark" : "light"));

toggle.onclick = () => {
  const dark = root.dataset.theme === "dark";
  setTheme(dark ? "light" : "dark");
};