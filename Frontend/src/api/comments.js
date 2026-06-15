import { api } from "./client";

export function getComments(discussionId) {
  return api.get(`/discussions/${discussionId}/comments`);
}

export function addComment(discussionId, content) {
  return api.post(`/discussions/${discussionId}/comments`, { content });
}

export function addReply(commentId, content) {
  return api.post(`/comments/${commentId}/replies`, { content });
}

export function updateComment(commentId, content) {
  return api.put(`/comments/${commentId}`, { content });
}

export function deleteComment(commentId) {
  return api.delete(`/comments/${commentId}`);
}
