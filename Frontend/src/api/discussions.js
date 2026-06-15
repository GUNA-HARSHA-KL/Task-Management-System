import { api } from "./client";

export function listDiscussions({ category, q } = {}) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (q) params.set("q", q);
  const qs = params.toString();
  return api.get(qs ? `/discussions?${qs}` : "/discussions");
}

export function getTrending() {
  return api.get("/discussions/trending");
}

export function getRecommended() {
  return api.get("/discussions/recommended");
}

export function getDiscussion(id) {
  return api.get(`/discussions/${id}`);
}

export function createDiscussion(body) {
  return api.post("/discussions", body);
}

export function updateDiscussion(id, body) {
  return api.put(`/discussions/${id}`, body);
}

export function deleteDiscussion(id) {
  return api.delete(`/discussions/${id}`);
}

export function likeDiscussion(id) {
  return api.post(`/discussions/${id}/like`);
}
