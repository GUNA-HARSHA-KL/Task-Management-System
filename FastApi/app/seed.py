from sqlalchemy.orm import Session

from app.auth import hash_password
from app.models import Comment, Discussion, User

DEMO_USERNAME = "demo"
DEMO_EMAIL = "demo@forum.local"
DEMO_PASSWORD = "demo1234"
DEMO_NAME = "Demo User"

SAMPLE_DISCUSSIONS = [
    {
        "title": "Best practices for React hooks in 2026",
        "content": "What patterns are you using for custom hooks, data fetching, and avoiding unnecessary re-renders?",
        "category": "Technology",
        "likes": 5,
    },
    {
        "title": "How do you stay motivated while learning online?",
        "content": "Share tips for staying consistent with MOOCs, bootcamps, or self-paced study.",
        "category": "Education",
        "likes": 2,
    },
    {
        "title": "Favorite weekend sports to watch or play",
        "content": "Cricket, football, basketball — what keeps you active or glued to the screen?",
        "category": "Sports",
        "likes": 4,
    },
    {
        "title": "Python vs JavaScript for backend APIs",
        "content": "FastAPI, Django, Express, or Nest — which stack would you pick for a new forum project?",
        "category": "Programming",
        "likes": 8,
    },
    {
        "title": "AI assistants in the classroom: help or hype?",
        "content": "Teachers and students — how are you using (or limiting) AI tools?",
        "category": "Education",
        "likes": 1,
    },
    {
        "title": "Marathon training thread",
        "content": "First 10K done! Looking for advice on building mileage safely before a half marathon.",
        "category": "Sports",
        "likes": 3,
    },
    {
        "title": "TypeScript strict mode worth it?",
        "content": "Did enabling strict settings catch real bugs for your team, or mostly slow you down?",
        "category": "Programming",
        "likes": 3,
    },
    {
        "title": "Privacy-focused browsers in 2026",
        "content": "Which browsers and extensions do you trust for everyday browsing?",
        "category": "Technology",
        "likes": 2,
    },
]


def seed_sample_discussions(db: Session) -> None:
    if db.query(Discussion).first() is not None:
        return

    user = db.query(User).filter(User.username == DEMO_USERNAME).first()
    if not user:
        user = User(
            username=DEMO_USERNAME,
            email=DEMO_EMAIL,
            name=DEMO_NAME,
            hashed_password=hash_password(DEMO_PASSWORD),
        )
        db.add(user)
        db.flush()

    discussions: list[Discussion] = []
    for item in SAMPLE_DISCUSSIONS:
        discussion = Discussion(
            title=item["title"],
            content=item["content"],
            category=item["category"],
            author_id=user.id,
            like_count=item.get("likes", 0),
        )
        db.add(discussion)
        discussions.append(discussion)

    db.flush()

    if discussions:
        db.add(
            Comment(
                discussion_id=discussions[0].id,
                author_id=user.id,
                content="Custom hooks + a solid data layer is my go-to combo.",
            )
        )
        parent = Comment(
            discussion_id=discussions[3].id,
            author_id=user.id,
            content="FastAPI is excellent for quick APIs with automatic OpenAPI docs.",
        )
        db.add(parent)
        db.flush()
        db.add(
            Comment(
                discussion_id=discussions[3].id,
                author_id=user.id,
                content="Agreed — and the typing story pairs well with Pydantic.",
                parent_id=parent.id,
            )
        )

    db.commit()
