import os

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.engine import make_url

from app.database.connection import Base, engine
from app.models.user import User
from app.models.complaint import Complaint
from app.routes.auth import router as auth_router
from app.routes.complaint import router as complaint_router

load_dotenv()

app = FastAPI(
    title="AI-Powered Railway Complaint Management System",
    description="Railway complaint management backend",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

app.include_router(auth_router)
app.include_router(complaint_router)


@app.get("/")
def home():
    return {
        "message": "Railway Complaint Management System API is running"
    }


@app.get("/database-test")
def database_test():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "status": "success",
            "message": "MySQL database connected successfully"
        }

    except Exception as e:
        return {
            "status": "error",
            "message": str(e)
        }


@app.get("/database-config-test")
def database_config_test():
    try:
        database_url = os.getenv("DATABASE_URL")

        if not database_url:
            return {
                "status": "error",
                "message": "DATABASE_URL was not found"
            }

        url = make_url(database_url)

        return {
            "driver": url.drivername,
            "username": url.username,
            "host": url.host,
            "port": url.port,
            "database": url.database
        }

    except Exception as e:
        return {
            "status": "error",
            "message": str(e)
        }