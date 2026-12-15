const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const TOKEN_KEY = 'polyglot_access_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || '';
}

export function setStoredToken(token, remember = true) {
  clearStoredToken();
  if (!token) return;
  if (remember) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    sessionStorage.setItem(TOKEN_KEY, token);
  }
}

export function clearStoredToken() {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
}

let unauthorizedHandler = null;
export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = fn;
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});
  const isFormData = options.body instanceof FormData;

  if (!isFormData && !headers.has('Content-Type') && options.body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401 && unauthorizedHandler && !path.startsWith('/api/v1/auth/login') && !path.startsWith('/api/v1/auth/register')) {
    unauthorizedHandler();
  }

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = { detail: await response.text() };
  }

  if (!response.ok) {
    const message =
      typeof data?.detail === 'string'
        ? data.detail
        : Array.isArray(data?.detail)
          ? data.detail.map((item) => item.msg || JSON.stringify(item)).join(', ')
          : `Request failed (${response.status})`;
    throw new Error(message);
  }

  return data;
}

export const api = {
  health: () => request('/health'),

  auth: {
    register: (payload) =>
      request('/api/v1/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    login: (payload) =>
      request('/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    demo: () =>
      request('/api/v1/auth/demo', {
        method: 'POST',
      }),
    me: () => request('/api/v1/auth/me'),
    updateMe: (payload) =>
      request('/api/v1/auth/me', {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
  },

  workspace: {
    dashboard: () => request('/api/v1/workspace/dashboard'),
    listVocabulary: () => request('/api/v1/workspace/vocabulary'),
    saveVocabulary: (payload) =>
      request('/api/v1/workspace/vocabulary', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    deleteVocabulary: (id) =>
      request(`/api/v1/workspace/vocabulary/${id}`, {
        method: 'DELETE',
      }),
  },

  translation: {
    translate: (payload) =>
      request('/api/v1/translation/', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
  },

  learning: {
    studio: (payload) =>
      request('/api/v1/learning/studio', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    quiz: (payload) =>
      request('/api/v1/learning/quiz', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    correct: (payload) =>
      request('/api/v1/learning/correct', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    vocabulary: (payload) =>
      request('/api/v1/learning/vocabulary', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
  },

  reading: {
    analyzeText: (payload) =>
      request('/api/v1/reading/text', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    analyzePdf: (file, { output_language, difficulty, bilingual_language = 'ne' }) => {
      const formData = new FormData();
      formData.append('file', file);
      const params = new URLSearchParams({
        output_language,
        difficulty,
        bilingual_language,
      });
      return request(`/api/v1/reading/pdf?${params.toString()}`, {
        method: 'POST',
        body: formData,
      });
    },
  },

  conversation: {
    chat: (payload) =>
      request('/api/v1/conversation/chat', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    interview: (payload) =>
      request('/api/v1/conversation/interview', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
  },
};
