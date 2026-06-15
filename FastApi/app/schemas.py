from datetime import datetime

from pydantic import BaseModel, Field


class MessageResponse(BaseModel):
    message: str


class UserOut(BaseModel):
    id: int
    username: str
    email: str
    name: str

    model_config = {"from_attributes": True}


class UserProfileOut(UserOut):
    createdAt: datetime


class RegisterRequest(BaseModel):
    username: str = Field(min_length=3, max_length=80)
    email: str = Field(min_length=3, max_length=255)
    password: str = Field(min_length=6, max_length=128)
    name: str = Field(min_length=1, max_length=120)


class LoginRequest(BaseModel):
    username: str
    password: str


class AuthResponse(BaseModel):
    token: str
    user: UserOut


class DiscussionCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    content: str = Field(min_length=1)
    category: str


class DiscussionSummary(BaseModel):
    id: int
    title: str
    content: str
    category: str
    authorId: int
    authorName: str
    likes: int
    commentCount: int
    createdAt: datetime
    likedByMe: bool = False


class DiscussionDetail(DiscussionSummary):
    pass


class LikeResponse(BaseModel):
    likes: int
    likedByMe: bool


class CommentCreate(BaseModel):
    content: str = Field(min_length=1)


class ReplyCreate(BaseModel):
    content: str = Field(min_length=1)


class ReplyOut(BaseModel):
    id: int
    content: str
    authorId: int
    authorName: str
    createdAt: datetime


class CommentOut(BaseModel):
    id: int
    content: str
    authorId: int
    authorName: str
    createdAt: datetime
    replies: list[ReplyOut] = []
