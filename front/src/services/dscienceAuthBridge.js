const SESSION_CHANGE = "dscience:session-change";

export function hasDscienceSession() {
  const { token, user } = loadDscienceAuth();
  return Boolean(token && user);
}

export function subscribeDscienceSession(listener) {
  window.addEventListener(SESSION_CHANGE, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(SESSION_CHANGE, listener);
    window.removeEventListener("storage", listener);
  };
}

export function loadDscienceAuth() {
  const token = localStorage.getItem("token");
  const rawUser = localStorage.getItem("user");

  let user = null;
  try {
    user = rawUser ? JSON.parse(rawUser) : null;
  } catch {
    user = null;
  }

  return {
    token: token || "",
    user,
  };
}

export function saveDscienceAuth({ token, user }) {
  if (token) localStorage.setItem("token", token);
  if (user) localStorage.setItem("user", JSON.stringify(user));
  window.dispatchEvent(new Event(SESSION_CHANGE));
}

export function clearDscienceAuth() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.dispatchEvent(new Event(SESSION_CHANGE));
}