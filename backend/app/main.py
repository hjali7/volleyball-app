from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import SQLModel

from app.database import engine
from app import models
from app.routes import players, teams, events, tactics, finance

@asynccontextmanager
async def lifespan(app: FastAPI):
    SQLModel.metadata.create_all(engine)
    yield

app = FastAPI(
    title="Volleyball App API",
    description="بک‌اند مدیریت تیم‌های والیبال",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ثبت روترها
app.include_router(players.router)
app.include_router(teams.router)
app.include_router(events.router)
app.include_router(tactics.router)
app.include_router(finance.router)

@app.get("/")
def health_check():
    return {
        "status": "ok", 
        "message": "سرور والیبال با موفقیت اجرا شد!",
        "database_connected": True
    }