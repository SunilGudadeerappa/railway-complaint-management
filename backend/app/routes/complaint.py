import os
import uuid

import joblib

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File
)

from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.complaint import Complaint
from app.models.user import User
from app.schemas.complaint import ComplaintCreate
from app.utils.auth_dependency import get_current_user


router = APIRouter(
    tags=["Complaints"]
)


# ============================================================
# PATHS
# ============================================================

BASE_DIR = os.path.dirname(
    os.path.dirname(
        os.path.abspath(__file__)
    )
)

AI_DIR = os.path.join(
    BASE_DIR,
    "ai"
)

UPLOAD_DIR = os.path.join(
    BASE_DIR,
    "uploads"
)

os.makedirs(
    UPLOAD_DIR,
    exist_ok=True
)


# ============================================================
# AI MODELS
# ============================================================

CATEGORY_MODEL_PATH = os.path.join(
    AI_DIR,
    "complaint_classifier.pkl"
)

PRIORITY_MODEL_PATH = os.path.join(
    AI_DIR,
    "priority_classifier.pkl"
)

category_model = None
priority_model = None


try:
    if os.path.exists(CATEGORY_MODEL_PATH):
        category_model = joblib.load(
            CATEGORY_MODEL_PATH
        )
        print("Complaint classifier loaded.")

except Exception as e:
    print(
        "Category model error:",
        e
    )


try:
    if os.path.exists(PRIORITY_MODEL_PATH):
        priority_model = joblib.load(
            PRIORITY_MODEL_PATH
        )
        print("Priority classifier loaded.")

except Exception as e:
    print(
        "Priority model error:",
        e
    )


# ============================================================
# DEPARTMENT MAPPING
# ============================================================

DEPARTMENT_MAP = {
    "water": "Water Department",
    "electrical": "Electrical Department",
    "food": "Food Department",
    "cleanliness": "Cleanliness Department",
    "health": "Health Department",
    "medical": "Health Department",
    "emergency": "Emergency Department",
    "security": "Emergency Department",
    "safety": "Emergency Department"
}


# ============================================================
# KEYWORD CATEGORY FALLBACK
# ============================================================

def keyword_category(description: str) -> str:

    text = description.lower()


    # Emergency

    emergency_words = [
        "fire",
        "bomb",
        "attack",
        "danger",
        "threat",
        "fight",
        "violence",
        "security",
        "unsafe",
        "emergency"
    ]

    if any(
        word in text
        for word in emergency_words
    ):
        return "Emergency"


    # Health

    health_words = [
        "medical",
        "doctor",
        "hospital",
        "injury",
        "injured",
        "sick",
        "ill",
        "vomiting",
        "fainted",
        "collapsed",
        "medicine",
        "ambulance",
        "health"
    ]

    if any(
        word in text
        for word in health_words
    ):
        return "Health"


    # Water

    water_words = [
        "water",
        "tap",
        "drinking water",
        "no water",
        "water leakage",
        "water leak"
    ]

    if any(
        word in text
        for word in water_words
    ):
        return "Water"


    # Electrical

    electrical_words = [
        "fan",
        "light",
        "electricity",
        "electrical",
        "power",
        "switch",
        "socket",
        "charging",
        "charger",
        "ac",
        "air conditioner",
        "bulb"
    ]

    if any(
        word in text
        for word in electrical_words
    ):
        return "Electrical"


    # Food

    food_words = [
        "food",
        "meal",
        "breakfast",
        "lunch",
        "dinner",
        "restaurant",
        "catering",
        "stale",
        "rotten",
        "food quality",
        "food poisoning"
    ]

    if any(
        word in text
        for word in food_words
    ):
        return "Food"


    # Cleanliness

    cleanliness_words = [
        "dirty",
        "cleanliness",
        "garbage",
        "waste",
        "dust",
        "smell",
        "toilet",
        "washroom",
        "mosquito",
        "unhygienic"
    ]

    if any(
        word in text
        for word in cleanliness_words
    ):
        return "Cleanliness"


    return "Cleanliness"


# ============================================================
# CATEGORY PREDICTION
# ============================================================

def predict_category(
    description: str
) -> str:

    description = description.strip()


    if category_model is not None:

        try:

            prediction = category_model.predict(
                [description]
            )[0]

            prediction = str(
                prediction
            ).strip().lower()


            categories = [
                "water",
                "electrical",
                "food",
                "cleanliness",
                "health",
                "emergency"
            ]


            for category in categories:

                if category == prediction:
                    return category.capitalize()


                if category in prediction:

                    return category.capitalize()


        except Exception as e:

            print(
                "Category prediction error:",
                e
            )


    return keyword_category(
        description
    )


# ============================================================
# PRIORITY PREDICTION
# ============================================================

def predict_priority(
    description: str
) -> str:

    text = description.lower()


    urgent_words = [
        "fire",
        "bomb",
        "attack",
        "danger",
        "emergency",
        "collapsed",
        "unconscious",
        "injury",
        "injured",
        "medical emergency",
        "security threat",
        "unsafe"
    ]


    if any(
        word in text
        for word in urgent_words
    ):
        return "high"


    if priority_model is not None:

        try:

            prediction = priority_model.predict(
                [description]
            )[0]

            prediction = str(
                prediction
            ).strip().lower()


            if prediction in [
                "high",
                "medium",
                "low"
            ]:
                return prediction


        except Exception as e:

            print(
                "Priority prediction error:",
                e
            )


    return "medium"


# ============================================================
# AUTOMATIC DEPARTMENT
# ============================================================

def get_department(
    category: str
) -> str:

    category = str(
        category
    ).strip().lower()


    return DEPARTMENT_MAP.get(
        category,
        "Cleanliness Department"
    )


# ============================================================
# CREATE COMPLAINT
# ============================================================

@router.post("/complaints")
def create_complaint(

    complaint_data: ComplaintCreate,

    db: Session = Depends(get_db),

    current_user: User =
        Depends(get_current_user)

):

    try:

        # ----------------------------------------------------
        # AI CATEGORY
        # ----------------------------------------------------

        category = predict_category(
            complaint_data.description
        )


        # ----------------------------------------------------
        # AI PRIORITY
        # ----------------------------------------------------

        priority = predict_priority(
            complaint_data.description
        )


        # ----------------------------------------------------
        # AUTOMATIC DEPARTMENT
        # ----------------------------------------------------

        department = get_department(
            category
        )


        print(
            "======================================"
        )

        print(
            "NEW COMPLAINT"
        )

        print(
            "User:",
            current_user.name
        )

        print(
            "Description:",
            complaint_data.description
        )

        print(
            "AI Category:",
            category
        )

        print(
            "AI Priority:",
            priority
        )

        print(
            "Department:",
            department
        )

        print(
            "======================================"
        )


        # ----------------------------------------------------
        # CREATE DATABASE OBJECT
        # ----------------------------------------------------

        new_complaint = Complaint(

            user_id=current_user.id,

            train_number=
                complaint_data.train_number,

            train_name=
                complaint_data.train_name,

            station=
                complaint_data.station,

            coach_number=
                complaint_data.coach_number,

            category=category,

            priority=priority,

            description=
                complaint_data.description,

            status="submitted",

            department=department,

            image_path=None
        )


        # ----------------------------------------------------
        # SAVE
        # ----------------------------------------------------

        db.add(
            new_complaint
        )

        db.commit()

        # IMPORTANT:
        # This retrieves the newly generated ID

        db.refresh(
            new_complaint
        )


        print(
            "Complaint created successfully."
        )

        print(
            "Complaint ID:",
            new_complaint.id
        )


        # ----------------------------------------------------
        # RETURN ID TO FRONTEND
        # ----------------------------------------------------

        return {

            "message":
                "Complaint submitted successfully",

            "complaint_id":
                new_complaint.id,

            "user_id":
                current_user.id,

            "category":
                category,

            "priority":
                priority,

            "department":
                department,

            "status":
                new_complaint.status,

            "image_path":
                new_complaint.image_path

        }


    except Exception as e:

        db.rollback()

        print(
            "COMPLAINT CREATION ERROR:",
            str(e)
        )

        raise HTTPException(

            status_code=500,

            detail=
                f"Failed to create complaint: {str(e)}"
        )


# ============================================================
# GET CURRENT USER COMPLAINTS
# ============================================================

@router.get("/complaints/my")
def get_my_complaints(

    db: Session = Depends(get_db),

    current_user: User =
        Depends(get_current_user)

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
            Complaint.id.desc()
        )

        .all()
    )


    result = []


    for complaint in complaints:

        result.append({

            "id":
                complaint.id,

            "user_id":
                complaint.user_id,

            "train_number":
                complaint.train_number,

            "train_name":
                complaint.train_name,

            "station":
                complaint.station,

            "coach_number":
                complaint.coach_number,

            "category":
                complaint.category,

            "priority":
                complaint.priority,

            "department":
                complaint.department,

            "description":
                complaint.description,

            "status":
                complaint.status,

            "image_path":
                complaint.image_path,

            "created_at":
                str(
                    complaint.created_at
                )
                if complaint.created_at
                else None
        })


    return result


# ============================================================
# UPLOAD COMPLAINT IMAGE
# ============================================================

@router.post(
    "/complaints/{complaint_id}/image"
)
async def upload_complaint_image(

    complaint_id: int,

    image: UploadFile =
        File(...),

    db: Session =
        Depends(get_db),

    current_user: User =
        Depends(get_current_user)

):

    # --------------------------------------------------------
    # FIND COMPLAINT
    # --------------------------------------------------------

    complaint = (

        db.query(
            Complaint
        )

        .filter(
            Complaint.id ==
            complaint_id
        )

        .first()
    )


    if complaint is None:

        raise HTTPException(

            status_code=404,

            detail="Complaint not found"
        )


    # --------------------------------------------------------
    # CHECK OWNER
    # --------------------------------------------------------

    if (
        complaint.user_id
        != current_user.id
    ):

        raise HTTPException(

            status_code=403,

            detail=
                "You can only upload an image to your own complaint"
        )


    # --------------------------------------------------------
    # FILE TYPE
    # --------------------------------------------------------

    allowed_types = [

        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp"

    ]


    if image.content_type not in allowed_types:

        raise HTTPException(

            status_code=400,

            detail=
                "Only JPG, JPEG, PNG and WEBP images are allowed"
        )


    # --------------------------------------------------------
    # FILE NAME
    # --------------------------------------------------------

    extension = os.path.splitext(
        image.filename or ""
    )[1].lower()


    if not extension:
        extension = ".jpg"


    filename = (
        f"complaint_"
        f"{complaint_id}_"
        f"{uuid.uuid4().hex}"
        f"{extension}"
    )


    file_path = os.path.join(
        UPLOAD_DIR,
        filename
    )


    # --------------------------------------------------------
    # SAVE IMAGE
    # --------------------------------------------------------

    try:

        contents = await image.read()


        with open(
            file_path,
            "wb"
        ) as buffer:

            buffer.write(
                contents
            )


    except Exception as e:

        raise HTTPException(

            status_code=500,

            detail=
                f"Failed to save image: {str(e)}"
        )


    # --------------------------------------------------------
    # SAVE PATH
    # --------------------------------------------------------

    complaint.image_path = filename


    db.commit()

    db.refresh(
        complaint
    )


    return {

        "message":
            "Image uploaded successfully",

        "complaint_id":
            complaint.id,

        "image_path":
            complaint.image_path

    }


# ============================================================
# ADMIN - GET ALL COMPLAINTS
# ============================================================

@router.get(
    "/admin/complaints"
)
def get_all_complaints(

    db: Session =
        Depends(get_db),

    current_user: User =
        Depends(get_current_user)

):

    # --------------------------------------------------------
    # ADMIN CHECK
    # --------------------------------------------------------

    if current_user.role != "admin":

        raise HTTPException(

            status_code=403,

            detail="Admin access required"
        )


    # --------------------------------------------------------
    # GET COMPLAINTS
    # --------------------------------------------------------

    complaints = (

        db.query(
            Complaint
        )

        .order_by(
            Complaint.id.desc()
        )

        .all()
    )


    result = []


    for complaint in complaints:

        # ----------------------------------------------------
        # USER
        # ----------------------------------------------------

        user = (

            db.query(
                User
            )

            .filter(
                User.id ==
                complaint.user_id
            )

            .first()
        )


        result.append({

            # Complaint ID

            "id":
                complaint.id,

            "user_id":
                complaint.user_id,


            # User information

            "user_name":
                user.name
                if user
                else "Unknown",

            "user_email":
                user.email
                if user
                else "-",

            "phone":
                user.phone
                if user
                else "-",


            # Train

            "train_number":
                complaint.train_number,

            "train_name":
                complaint.train_name,

            "station":
                complaint.station,

            "coach_number":
                complaint.coach_number,


            # AI

            "category":
                complaint.category,

            "priority":
                complaint.priority,

            "department":
                complaint.department,


            # Complaint

            "description":
                complaint.description,

            "status":
                complaint.status,


            # Image

            "image_path":
                complaint.image_path,


            # Date

            "created_at":
                str(
                    complaint.created_at
                )
                if complaint.created_at
                else "-"
        })


    return result


# ============================================================
# ADMIN - UPDATE STATUS
# ============================================================

@router.put(
    "/admin/complaints/{complaint_id}/status"
)
def update_complaint_status(

    complaint_id: int,

    status_data: dict,

    db: Session =
        Depends(get_db),

    current_user: User =
        Depends(get_current_user)

):

    # --------------------------------------------------------
    # ADMIN CHECK
    # --------------------------------------------------------

    if current_user.role != "admin":

        raise HTTPException(

            status_code=403,

            detail="Admin access required"
        )


    # --------------------------------------------------------
    # FIND COMPLAINT
    # --------------------------------------------------------

    complaint = (

        db.query(
            Complaint
        )

        .filter(
            Complaint.id ==
            complaint_id
        )

        .first()
    )


    if complaint is None:

        raise HTTPException(

            status_code=404,

            detail="Complaint not found"
        )


    # --------------------------------------------------------
    # GET STATUS
    # --------------------------------------------------------

    new_status = status_data.get(
            "status"
        )


    allowed_statuses = [

        "submitted",
        "assigned",
        "in_progress",
        "resolved"

    ]


    if new_status not in allowed_statuses:

        raise HTTPException(

            status_code=400,

            detail="Invalid status"
        )


    # --------------------------------------------------------
    # UPDATE STATUS
    # --------------------------------------------------------

    complaint.status =new_status


    db.commit()

    db.refresh(
        complaint
    )


    return {

        "message":
            "Complaint status updated successfully",

        "complaint_id":
            complaint.id,

        "status":
            complaint.status

    }