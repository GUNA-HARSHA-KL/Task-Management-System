export interface User {
  id?: number;
  username?: string;
  name?: string;
  email?: string;
  createdAt?: string;
  postCount?: number;
}

export interface AuthResponse {
  token: string;
  user?: User;
}

export interface Discussion {
  id: number;
  title: string;
  content: string;
  category?: string;
  authorName?: string;
  author?: string;
  createdAt?: string;
  likeCount?: number;
  likes?: number;
  commentCount?: number;
  comments?: number;
  likedByCurrentUser?: boolean;
}

export interface Comment {
  id: number;
  content?: string;
  body?: string;
  authorName?: string;
  author?: string;
  createdAt?: string;
  replies?: Comment[];
}

export interface LikeResult {
  likeCount?: number;
  likes?: number;
  liked?: boolean;
}
