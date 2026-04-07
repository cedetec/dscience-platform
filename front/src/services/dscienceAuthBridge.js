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
}

export function clearDscienceAuth() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}