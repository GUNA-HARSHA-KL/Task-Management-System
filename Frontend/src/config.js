export const CONFIG = {
  API_BASE_URL:
    import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8001/api",
  TOKEN_KEY: "forum_auth_token",
  USER_KEY: "forum_user",
};

export const CATEGORIES = [
  "Technology",
  "Education",
  "Sports",
  "Programming",
];
