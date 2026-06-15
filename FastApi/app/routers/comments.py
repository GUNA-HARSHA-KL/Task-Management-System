from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models import Comment, Discussion, User
from app.schemas import CommentCreate, CommentOut, ReplyCreate, ReplyOut
from app.services import build_comment_tree

router = APIRouter(tags=["comments"])


@router.get("/discussions/{discussion_id}/comments", response_model=list[CommentOut])
def list_comments(discussion_id: int, db: Session = Depends(get_db)):
    discussion = db.query(Discussion).filter(Discussion.id == discussion_id).first()
    if not discussion:
        raise HTTPException(status_code=404, detail="Discussion not found")
    return build_comment_tree(db, discussion_id)


@router.post(
    "/discussions/{discussion_id}/comments",
    response_model=CommentOut,
    status_code=status.HTTP_201_CREATED,
)
def create_comment(
    discussion_id: int,
    body: CommentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    discussion = db.query(Discussion).filter(Discussion.id == discussion_id).first()
    if not discussion:
        raise HTTPException(status_code=404, detail="Discussion not found")

    comment = Comment(
        discussion_id=discussion_id,
        author_id=current_user.id,
        content=body.content,
    )
    db.add(comment)
    db.commit()
    db.refresh(comment)

    return CommentOut(
        id=comment.id,
        content=comment.content,
        authorId=comment.author_id,
        authorName=current_user.name or current_user.username,
        createdAt=comment.created_at,
        replies=[],
    )


@router.post(
    "/comments/{comment_id}/replies",
    response_model=ReplyOut,
    status_code=status.HTTP_201_CREATED,
)
def create_reply(
    comment_id: int,
    body: ReplyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    parent = db.query(Comment).filter(Comment.id == comment_id).first()
    if not parent:
        raise HTTPException(status_code=404, detail="Comment not found")
    if parent.parent_id is not None:
        raise HTTPException(status_code=400, detail="Replies can only be added to top-level comments")

    reply = Comment(
        discussion_id=parent.discussion_id,
        author_id=current_user.id,
        content=body.content,
        parent_id=parent.id,
    )
    db.add(reply)
    db.commit()
    db.refresh(reply)

    return ReplyOut(
        id=reply.id,
        content=reply.content,
        authorId=reply.author_id,
        authorName=current_user.name or current_user.username,
        createdAt=reply.created_at,
    )
