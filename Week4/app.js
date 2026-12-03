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

// 1. SPLASH SCREEN (2 seconds bago lumabas ang website)
setTimeout(() => show("board"), 2000);

// 2. NOTICES DATA, RENDERING & LIVE SEARCH (Week 4 Lab)
const defaultNotices = [
  {
    id: 1,
    title: "Early Registration for Kindergarten & Grade 7",
    date: "2026-01-12",
    displayDate: "12 January 2026",
    category: "Academic",
    message: "Early registration is open at the Registrar's Office from 8:00 AM to 4:00 PM. Bring a photocopy of the PSA Birth Certificate and SF9."
  },
  {
    id: 2,
    title: "Brigada Eskwela & Campus Clean-Up Drive",
    date: "2026-01-15",
    displayDate: "15 January 2026",
    category: "Event",
    message: "All parents, alumni, and student leaders are invited to join our campus-wide clean-up and classroom repainting this Saturday."
  },
  {
    id: 3,
    title: "Updated School Gate & ID Policy",
    date: "2026-01-18",
    displayDate: "18 January 2026",
    category: "General",
    message: "All learners must wear their official school ID upon entering the main gate. Visitors must log in at the guardhouse."
  },
  {
    id: 4,
    title: "SSG & SPG Leadership Election Filing",
    date: "2026-01-20",
    displayDate: "20 January 2026",
    category: "Event",
    message: "Interested student candidates for Supreme Student Government may now claim their Certificate of Candidacy at the Guidance Office."
  },
  {
    id: 5,
    title: "Distribution of 2nd Quarter Report Cards",
    date: "2026-01-22",
    displayDate: "22 January 2026",
    category: "Academic",
    message: "Parents and guardians are requested to meet with class advisers in their respective classrooms from 1:00 PM to 4:00 PM."
  },
  {
    id: 6,
    title: "School Canteen Healthy Menu Advisory",
    date: "2026-01-24",
    displayDate: "24 January 2026",
    category: "General",
    message: "In line with DepEd nutrition guidelines, only nutritious snacks and drinks will be served at the school canteen starting next week."
  }
];

const getNotices = () => {
  const saved = localStorage.getItem("cis_notices");
  return saved ? JSON.parse(saved) : defaultNotices;
};

let notices = getNotices();

const container = document.querySelector("#notices-container");
const noResults = document.querySelector("#noResults");
const searchInput = document.querySelector("#search");

const renderNotices = (items) => {
  container.innerHTML = "";
  noResults.classList.toggle("hidden", items.length > 0);

  items.forEach((n) => {
    const article = document.createElement("article");
    article.className = "notice";
    article.innerHTML = `
      <h3 class="notice-title"></h3>
      <p class="meta">
        <time datetime="${n.date}">${n.displayDate}</time> &middot; <span class="tag"></span>
      </p>
      <p class="notice-body"></p>
    `;
    article.querySelector(".notice-title").textContent = n.title;
    article.querySelector(".tag").textContent = n.category;
    article.querySelector(".notice-body").textContent = n.message;
    container.appendChild(article);
  });
};

// Initial render
renderNotices(notices);

// Live search as you type
searchInput.addEventListener("input", () => {
  const text = searchInput.value.trim().toLowerCase();
  const matches = notices.filter(
    (n) =>
      n.title.toLowerCase().includes(text) ||
      n.message.toLowerCase().includes(text) ||
      n.category.toLowerCase().includes(text)
  );
  renderNotices(matches);
});

// Post a Notice Form (saves to localStorage)
const noticeForm = document.querySelector("#notice-form");
noticeForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = noticeForm.elements;
  const rawDate = f.date.value || new Date().toISOString().split("T")[0];
  const formattedDate = new Date(rawDate).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });

  const newNotice = {
    id: Date.now(),
    title: f.title.value.trim(),
    date: rawDate,
    displayDate: formattedDate,
    category: f.category.value,
    message: f.message.value.trim()
  };

  notices = [newNotice, ...notices];
  localStorage.setItem("cis_notices", JSON.stringify(notices));
  searchInput.value = "";
  renderNotices(notices);
  noticeForm.reset();
});

// 3. NAVIGATION & AUTH SCREEN SWITCHING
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

// 4. REGISTRATION & LOGIN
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

// 5. DARK MODE TOGGLE
const root = document.documentElement;
const toggle = document.querySelector("#themeToggle");

const setTheme = (name) => {
  const dark = name === "dark";
  root.dataset.theme = name;
  toggle.textContent = dark ? "Light" : "Dark";
  localStorage.setItem("theme", name);
};

const systemDark = matchMedia("(prefers-color-scheme: dark)").matches;
const savedTheme = localStorage.getItem("theme");
setTheme(savedTheme ?? (systemDark ? "dark" : "light"));

toggle.onclick = () => {
  const dark = root.dataset.theme === "dark";
  setTheme(dark ? "light" : "dark");
};