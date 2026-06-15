from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.models import Comment, Discussion, DiscussionLike, User
from app.schemas import CommentOut, DiscussionDetail, DiscussionSummary, ReplyOut


def _author_name(user: User) -> str:
    return user.name or user.username


def _user_liked(db: Session, user_id: int | None, discussion_id: int) -> bool:
    if user_id is None:
        return False
    return (
        db.query(DiscussionLike)
        .filter(
            DiscussionLike.user_id == user_id,
            DiscussionLike.discussion_id == discussion_id,
        )
        .first()
        is not None
    )


def _comment_count(db: Session, discussion_id: int) -> int:
    return db.query(Comment).filter(Comment.discussion_id == discussion_id).count()


def discussion_to_summary(
    db: Session, discussion: Discussion, current_user: User | None = None
) -> DiscussionSummary:
    user_id = current_user.id if current_user else None
    preview = discussion.content
    if len(preview) > 200:
        preview = preview[:197] + "..."
    return DiscussionSummary(
        id=discussion.id,
        title=discussion.title,
        content=preview,
        category=discussion.category,
        authorId=discussion.author_id,
        authorName=_author_name(discussion.author),
        likes=discussion.like_count,
        commentCount=_comment_count(db, discussion.id),
        createdAt=discussion.created_at,
        likedByMe=_user_liked(db, user_id, discussion.id),
    )


def discussion_to_detail(
    db: Session, discussion: Discussion, current_user: User | None = None
) -> DiscussionDetail:
    user_id = current_user.id if current_user else None
    return DiscussionDetail(
        id=discussion.id,
        title=discussion.title,
        content=discussion.content,
        category=discussion.category,
        authorId=discussion.author_id,
        authorName=_author_name(discussion.author),
        likes=discussion.like_count,
        commentCount=_comment_count(db, discussion.id),
        createdAt=discussion.created_at,
        likedByMe=_user_liked(db, user_id, discussion.id),
    )


def build_comment_tree(db: Session, discussion_id: int) -> list[CommentOut]:
    comments = (
        db.query(Comment)
        .filter(Comment.discussion_id == discussion_id, Comment.parent_id.is_(None))
        .order_by(Comment.created_at.asc())
        .all()
    )
    result: list[CommentOut] = []
    for comment in comments:
        replies = (
            db.query(Comment)
            .filter(Comment.parent_id == comment.id)
            .order_by(Comment.created_at.asc())
            .all()
        )
        result.append(
            CommentOut(
                id=comment.id,
                content=comment.content,
                authorId=comment.author_id,
                authorName=_author_name(comment.author),
                createdAt=comment.created_at,
                replies=[
                    ReplyOut(
                        id=r.id,
                        content=r.content,
                        authorId=r.author_id,
                        authorName=_author_name(r.author),
                        createdAt=r.created_at,
                    )
                    for r in replies
                ],
            )
        )
    return result


def search_discussions_query(db: Session, category: str | None, q: str | None):
    query = db.query(Discussion)
    if category:
        query = query.filter(Discussion.category == category)
    if q:
        term = f"%{q.strip()}%"
        query = query.filter(
            or_(
                Discussion.title.ilike(term),
                Discussion.content.ilike(term),
                Discussion.category.ilike(term),
            )
        )
    return query.order_by(Discussion.created_at.desc())


def trending_discussions(db: Session, limit: int = 10) -> list[Discussion]:
    return (
        db.query(Discussion)
        .order_by(Discussion.like_count.desc(), Discussion.created_at.desc())
        .limit(limit)
        .all()
    )


def recommended_discussions(
    db: Session, current_user: User | None, limit: int = 10
) -> list[Discussion]:
    if current_user:
        liked_categories = (
            db.query(Discussion.category)
            .join(DiscussionLike, DiscussionLike.discussion_id == Discussion.id)
            .filter(DiscussionLike.user_id == current_user.id)
            .distinct()
            .all()
        )
        cats = [c[0] for c in liked_categories]
        if cats:
            return (
                db.query(Discussion)
                .filter(Discussion.category.in_(cats))
                .order_by(Discussion.like_count.desc(), Discussion.created_at.desc())
                .limit(limit)
                .all()
            )
    return trending_discussions(db, limit)
