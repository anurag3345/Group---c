import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api/v1",
  timeout: 90000
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("polyglot_token") || sessionStorage.getItem("polyglot_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("polyglot_token");
      localStorage.removeItem("polyglot_user");
      if (!window.location.pathname.startsWith("/auth")) window.location.href = "/auth";
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  demo: () => api.post("/auth/demo"),
  me: () => api.get("/auth/me"),
  updateMe: (data) => api.put("/auth/me", data),
  google: (credential) => api.post("/auth/google", { credential })
};
export const profileApi = { get: () => api.get("/profile/learning"), save: (data) => api.put("/profile/learning", data) };
export const learningApi = {
  translate: (data) => api.post("/translation/", data),
  task: (task, data) => api.post(`/learning/${task}`, data),
  conversation: (data) => api.post("/conversation/message", data),
  readText: (data) => api.post("/reading/text", data),
  readPdf: (formData, outputLanguage, explanationLanguage) =>
    api.post(`/reading/pdf?output_language=${outputLanguage}&explanation_language=${explanationLanguage}`, formData, {
      headers: { "Content-Type": "multipart/form-data" }
    }),
  history: () => api.get("/history/learning"),
  documents: () => api.get("/history/documents"),
  datasetStats: () => api.get("/dataset/stats"),
  datasetExamples: (language, limit=6) => api.get(`/dataset/examples?language=${language}&limit=${limit}`),
  datasetLesson: (data) => api.post("/dataset/lesson", data),
  curriculum: (language) => api.get(`/dataset/curriculum/${language}`)
};
export default api;
