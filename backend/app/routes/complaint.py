from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.connection import get_db

from app.models.complaint import Complaint
from app.models.user import User

from app.schemas.complaint import (
    ComplaintCreate,
    ComplaintResponse
)

from app.utils.auth_dependency import (
    get_current_user
)

from app.ai.classifier import (
    predict_category
)

from app.ai.priority_classifier import (
    predict_priority
)


# ==========================================
# ROUTER
# ==========================================

router = APIRouter(
    prefix="/complaints",
    tags=["Complaints"]
)


# ==========================================
# TEST COMPLAINT MODULE
# ==========================================

@router.get("/test")
def complaint_test():

    return {
        "message": "Complaint module is working"
    }


# ==========================================
# CREATE COMPLAINT
# ==========================================

@router.post(
    "/",
    response_model=ComplaintResponse
)
def create_complaint(

    complaint_data: ComplaintCreate,

    current_user: User = Depends(
        get_current_user
    ),

    db: Session = Depends(
        get_db
    )

):

    # ======================================
    # AI CATEGORY PREDICTION
    # ======================================

    category_result = predict_category(
        complaint_data.description
    )

    predicted_category = (
        category_result["category"]
    )

    category_confidence = (
        category_result["confidence"]
    )


    # ======================================
    # AI PRIORITY PREDICTION
    # ======================================

    priority_result = predict_priority(
        complaint_data.description
    )

    predicted_priority = (
        priority_result["priority"]
    )

    priority_confidence = (
        priority_result["confidence"]
    )


    # ======================================
    # DISPLAY AI RESULTS IN TERMINAL
    # ======================================

    print()
    print("==========================================")
    print("       AI COMPLAINT ANALYSIS")
    print("==========================================")

    print(
        "User ID:",
        current_user.id
    )

    print(
        "Description:",
        complaint_data.description
    )

    print(
        "Predicted Category:",
        predicted_category
    )

    print(
        "Category Confidence:",
        f"{category_confidence}%"
    )

    print(
        "Predicted Priority:",
        predicted_priority
    )

    print(
        "Priority Confidence:",
        f"{priority_confidence}%"
    )

    print("==========================================")
    print()


    # ======================================
    # CREATE COMPLAINT DATABASE OBJECT
    # ======================================

    complaint = Complaint(

        # Logged-in user's ID
        user_id=current_user.id,


        # Railway information
        train_number=(
            complaint_data.train_number
        ),

        train_name=(
            complaint_data.train_name
        ),

        station=(
            complaint_data.station
        ),

        coach_number=(
            complaint_data.coach_number
        ),


        # AI predicted category
        category=predicted_category,


        # Passenger description
        description=(
            complaint_data.description
        ),


        # AI predicted priority
        priority=predicted_priority,


        # Initial complaint status
        status="submitted"

    )


    # ======================================
    # SAVE COMPLAINT TO DATABASE
    # ======================================

    db.add(
        complaint
    )

    db.commit()

    db.refresh(
        complaint
    )


    # ======================================
    # RETURN SAVED COMPLAINT
    # ======================================

    return complaint


# ==========================================
# GET LOGGED-IN USER'S COMPLAINTS
# ==========================================

@router.get(
    "/my",
    response_model=list[ComplaintResponse]
)
def get_my_complaints(

    current_user: User = Depends(
        get_current_user
    ),

    db: Session = Depends(
        get_db
    )

):

    complaints = (

        db.query(
            Complaint
        )

        .filter(
            Complaint.user_id ==
            current_user.id
        )

        .order_by(
            Complaint.created_at.desc()
        )

        .all()

    )


    return complaints