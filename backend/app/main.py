import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles


# ============================================================
# CREATE FASTAPI APPLICATION
# ============================================================

app = FastAPI(
    title="RailCare AI API",
    description="AI-Powered Railway Complaint Management System",
    version="1.0.0"
)


# ============================================================
# CORS
# ============================================================
#
# Your frontend is running on:
# http://127.0.0.1:5500
#
# Your backend is running on:
# http://127.0.0.1:8000
#
# Therefore CORS is required.
# ============================================================

app.add_middleware(
    CORSMiddleware,

    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "http://127.0.0.1:5501",
        "http://localhost:5501",
    ],

    allow_credentials=True,

    allow_methods=[
        "*"
    ],

    allow_headers=[
        "*"
    ],
)


# ============================================================
# UPLOAD DIRECTORY
# ============================================================
#
# IMPORTANT:
#
# Images uploaded by users will be stored in:
#
# backend/uploads/
#
# FastAPI will make them available through:
#
# http://127.0.0.1:8000/uploads/<filename>
#
# ============================================================

BASE_DIR = os.path.dirname(
    os.path.dirname(
        os.path.abspath(__file__)
    )
)

UPLOAD_DIR = os.path.join(
    BASE_DIR,
    "uploads"
)


# Create uploads folder automatically
if not os.path.exists(UPLOAD_DIR):

    os.makedirs(
        UPLOAD_DIR,
        exist_ok=True
    )


# ============================================================
# MOUNT UPLOADS
# ============================================================
#
# This fixes:
#
# GET /uploads/complaint_xxxxx.jpg
# 404 Not Found
#
# ============================================================

app.mount(
    "/uploads",
    StaticFiles(
        directory=UPLOAD_DIR
    ),
    name="uploads"
)


# ============================================================
# IMPORT ROUTERS
# ============================================================

from app.routes import auth
from app.routes import complaint


# ============================================================
# AUTH ROUTER
# ============================================================

app.include_router(
    auth.router
)


# ============================================================
# COMPLAINT ROUTER
# ============================================================

app.include_router(
    complaint.router
)


# ============================================================
# ADMIN ROUTER
# ============================================================
#
# Your project has an admin dashboard that uses:
#
# GET /admin/complaints
#
# Try to load the admin router if it exists.
#
# ============================================================

try:

    from app.routes import admin

    app.include_router(
        admin.router
    )

    print(
        "Admin router loaded successfully."
    )

except ImportError:

    print(
        "Admin router not found. "
        "Skipping admin router."
    )


# ============================================================
# ROOT ROUTE
# ============================================================

@app.get("/")
def root():

    return {

        "message":
            "RailCare AI API is running",

        "status":
            "success",

        "version":
            "1.0.0"

    }


# ============================================================
# HEALTH CHECK
# ============================================================

@app.get("/health")
def health_check():

    return {

        "status":
            "healthy",

        "service":
            "RailCare AI API"

    }


# ============================================================
# UPLOADS TEST ROUTE
# ============================================================
#
# Open:
#
# http://127.0.0.1:8000/uploads
#
# StaticFiles normally returns 404 for the directory itself,
# but this endpoint confirms where your upload folder is.
#
# ============================================================

@app.get("/uploads-test")
def uploads_test():

    files = []

    try:

        files = os.listdir(
            UPLOAD_DIR
        )

    except OSError:

        files = []


    return {

        "upload_directory":
            UPLOAD_DIR,

        "files":
            files,

        "count":
            len(files)

    }