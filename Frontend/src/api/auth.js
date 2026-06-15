import { api } from "./client";

export function login(email, password) {
  return api.post("/auth/login", { email, password });
}

export function register(username, email, password) {
  return api.post("/auth/register", { username, email, password });
}

export function getProfile() {
  return api.get("/auth/profile");
}
