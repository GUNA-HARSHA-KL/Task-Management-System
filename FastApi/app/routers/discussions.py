from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user, get_optional_user
from app.models import Discussion, DiscussionLike, User
from app.schemas import DiscussionCreate, DiscussionDetail, DiscussionSummary, LikeResponse
from app.services import (
    discussion_to_detail,
    discussion_to_summary,
    recommended_discussions,
    search_discussions_query,
    trending_discussions,
)

router = APIRouter(prefix="/discussions", tags=["discussions"])

VALID_CATEGORIES = {"Technology", "Education", "Sports", "Programming"}


def _validate_category(category: str) -> None:
    if category not in VALID_CATEGORIES:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid category. Must be one of: {', '.join(sorted(VALID_CATEGORIES))}",
        )


@router.get("", response_model=list[DiscussionSummary])
def list_discussions(
    category: str | None = Query(None),
    q: str | None = Query(None),
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    if category:
        _validate_category(category)
    rows = search_discussions_query(db, category, q).all()
    return [discussion_to_summary(db, d, current_user) for d in rows]


@router.get("/trending", response_model=list[DiscussionSummary])
def trending(
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    rows = trending_discussions(db)
    return [discussion_to_summary(db, d, current_user) for d in rows]


@router.get("/recommended", response_model=list[DiscussionSummary])
def recommended(
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    rows = recommended_discussions(db, current_user)
    return [discussion_to_summary(db, d, current_user) for d in rows]


@router.get("/{discussion_id}", response_model=DiscussionDetail)
def get_discussion(
    discussion_id: int,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    discussion = db.query(Discussion).filter(Discussion.id == discussion_id).first()
    if not discussion:
        raise HTTPException(status_code=404, detail="Discussion not found")
    return discussion_to_detail(db, discussion, current_user)


@router.post("", response_model=DiscussionDetail, status_code=status.HTTP_201_CREATED)
def create_discussion(
    body: DiscussionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    _validate_category(body.category)
    discussion = Discussion(
        title=body.title,
        content=body.content,
        category=body.category,
        author_id=current_user.id,
    )
    db.add(discussion)
    db.commit()
    db.refresh(discussion)
    return discussion_to_detail(db, discussion, current_user)


@router.post("/{discussion_id}/like", response_model=LikeResponse)
def toggle_like(
    discussion_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    discussion = db.query(Discussion).filter(Discussion.id == discussion_id).first()
    if not discussion:
        raise HTTPException(status_code=404, detail="Discussion not found")

    existing = (
        db.query(DiscussionLike)
        .filter(
            DiscussionLike.user_id == current_user.id,
            DiscussionLike.discussion_id == discussion_id,
        )
        .first()
    )

    if existing:
        db.delete(existing)
        discussion.like_count = max(0, discussion.like_count - 1)
        liked = False
    else:
        db.add(DiscussionLike(user_id=current_user.id, discussion_id=discussion_id))
        discussion.like_count += 1
        liked = True

    db.commit()
    db.refresh(discussion)
    return LikeResponse(likes=discussion.like_count, likedByMe=liked)
