const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

async function extractErrorMessage(response, fallback) {
  try {
    const data = await response.json();
    if (typeof data?.detail === 'string') return data.detail;
    if (Array.isArray(data?.detail) && data.detail[0]?.msg) return data.detail[0].msg;
    if (data?.message) return data.message;
  } catch {
    // Ignore parse errors
  }
  return fallback;
}

export async function loginUser({ email, password, rememberMe = false }) {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      password,
      remember_me: rememberMe,
    }),
  });

  if (!response.ok) {
    throw new Error(
      await extractErrorMessage(response, 'Invalid email or password.')
    );
  }
  return response.json();
}

export async function registerUser({
  fullName,
  email,
  password,
  nativeLanguage,
  targetLanguage,
}) {
  const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      full_name: fullName.trim(),
      email: email.trim().toLowerCase(),
      password,
      native_language: nativeLanguage,
      target_language: targetLanguage,
    }),
  });

  if (!response.ok) {
    throw new Error(
      await extractErrorMessage(response, 'Unable to create your account.')
    );
  }
  return response.json();
}
