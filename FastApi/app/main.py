from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import settings
from app.database import init_database
from app.routers import auth, comments, discussions


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_database()
    yield


app = FastAPI(
    title="Discussion Forum API",
    description="FastAPI backend for the Discussion Forum frontend",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(HTTPException)
async def http_exception_handler(_request: Request, exc: HTTPException):
    detail = exc.detail
    if isinstance(detail, list):
        message = "; ".join(str(item) for item in detail)
    else:
        message = str(detail)
    return JSONResponse(status_code=exc.status_code, content={"message": message})


app.include_router(auth.router, prefix="/api")
app.include_router(discussions.router, prefix="/api")
app.include_router(comments.router, prefix="/api")


@app.get("/api/health")
def health():
    return {"status": "ok"}
