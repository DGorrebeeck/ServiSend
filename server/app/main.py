from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1 import router as v1_router
from app.core.config import settings
from app.tasks.scheduler import scheduler
from app.tasks.messages import dispatch_pending_sequences


@asynccontextmanager
async def lifespan(app: FastAPI):
    scheduler.add_job(dispatch_pending_sequences, "interval", seconds=60, id="dispatch_sequences")
    scheduler.start()
    yield
    scheduler.shutdown()


app = FastAPI(
    title="ServiSend API",
    description="Backend for ServiSend — SMS automation & websites for local service businesses",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(v1_router, prefix="/api")


@app.get("/health")
async def health():
    return {"status": "ok"}
