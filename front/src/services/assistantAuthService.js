const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3000/api";

export async function loginDscience(email, password) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data?.msg || data?.error || "Error de login");
  }

  return data;
}