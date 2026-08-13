from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.complaint import Complaint
from app.models.user import User
from app.utils.auth_dependency import get_current_user


router = APIRouter(
    prefix="/admin",
    tags=["Admin"]
)


# ============================================================
# CHECK ADMIN
# ============================================================

def check_admin(current_user):

    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    return current_user


# ============================================================
# GET ALL COMPLAINTS
# ============================================================

@router.get("/complaints")
def get_all_complaints(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    check_admin(current_user)

    complaints = (
        db.query(Complaint)
        .order_by(Complaint.id.desc())
        .all()
    )

    result = []

    for complaint in complaints:

        user = db.query(User).filter(
            User.id == complaint.user_id
        ).first()

        result.append({

            "id": complaint.id,

            "user_id": complaint.user_id,

            "user_name":
                user.name if user else "Unknown",

            "user_email":
                user.email if user else "",

            "phone":
                user.phone if user else "",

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
                str(complaint.created_at)
                if complaint.created_at
                else None
        })

    return result


# ============================================================
# UPDATE COMPLAINT STATUS
# ============================================================

@router.put("/complaints/{complaint_id}/status")
def update_complaint_status(
    complaint_id: int,
    status_data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    check_admin(current_user)

    complaint = db.query(Complaint).filter(
        Complaint.id == complaint_id
    ).first()

    if not complaint:

        raise HTTPException(
            status_code=404,
            detail="Complaint not found"
        )

    new_status = status_data.get("status")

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

    complaint.status = new_status

    db.commit()

    db.refresh(complaint)

    return {

        "message":
            "Complaint status updated",

        "id":
            complaint.id,

        "status":
            complaint.status
    }


# ============================================================
# ASSIGN DEPARTMENT
# ============================================================

@router.put("/complaints/{complaint_id}/department")
def assign_department(
    complaint_id: int,
    department_data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    check_admin(current_user)

    complaint = db.query(Complaint).filter(
        Complaint.id == complaint_id
    ).first()

    if not complaint:

        raise HTTPException(
            status_code=404,
            detail="Complaint not found"
        )

    department = department_data.get(
        "department"
    )

    allowed_departments = [

        "Water Department",

        "Electrical Department",

        "Food Department",

        "Cleanliness Department",

        "General Department"

    ]

    if department not in allowed_departments:

        raise HTTPException(
            status_code=400,
            detail="Invalid department"
        )

    complaint.department = department

    if complaint.status == "submitted":
        complaint.status = "assigned"

    db.commit()

    db.refresh(complaint)

    return {

        "message":
            "Department assigned successfully",

        "id":
            complaint.id,

        "department":
            complaint.department,

        "status":
            complaint.status
    }