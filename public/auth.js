const AUTH_API = "/api/auth";
const TOKEN_KEY = "authToken";
const USER_KEY = "authUser";

const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const banner = document.getElementById("banner");
const showLoginBtn = document.getElementById("show-login");
const showRegisterBtn = document.getElementById("show-register");

function showBanner(message) {
  banner.textContent = message;
  banner.hidden = false;
}

function hideBanner() {
  banner.hidden = true;
  banner.textContent = "";
}

function showLogin() {
  loginForm.hidden = false;
  registerForm.hidden = true;
  showLoginBtn.classList.add("active-tab");
  showRegisterBtn.classList.remove("active-tab");
  hideBanner();
}

function showRegister() {
  loginForm.hidden = true;
  registerForm.hidden = false;
  showLoginBtn.classList.remove("active-tab");
  showRegisterBtn.classList.add("active-tab");
  hideBanner();
}

async function parseError(res) {
  try {
    const data = await res.json();
    if (data && typeof data.message === "string") return data.message;
  } catch {
    return `${res.status} ${res.statusText}`;
  }
  return `${res.status} ${res.statusText}`;
}

async function authRequest(path, body) {
  const res = await fetch(`${AUTH_API}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

function saveSession(result) {
  localStorage.setItem(TOKEN_KEY, result.token);
  localStorage.setItem(USER_KEY, JSON.stringify(result.user));
}

showLoginBtn.addEventListener("click", showLogin);
showRegisterBtn.addEventListener("click", showRegister);

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideBanner();
  const fd = new FormData(loginForm);

  try {
    const result = await authRequest("/login", {
      email: (fd.get("email") || "").toString().trim(),
      password: (fd.get("password") || "").toString(),
    });
    saveSession(result);
    window.location.href = "/";
  } catch (err) {
    showBanner(err.message);
  }
});

registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideBanner();
  const fd = new FormData(registerForm);

  try {
    const result = await authRequest("/register", {
      name: (fd.get("name") || "").toString().trim(),
      email: (fd.get("email") || "").toString().trim(),
      password: (fd.get("password") || "").toString(),
    });
    saveSession(result);
    window.location.href = "/";
  } catch (err) {
    showBanner(err.message);
  }
});
