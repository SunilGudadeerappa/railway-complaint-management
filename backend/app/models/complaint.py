from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.sql import func

from app.database.connection import Base


class Complaint(Base):

    __tablename__ = "complaints"

    # ==========================================
    # PRIMARY KEY
    # ==========================================

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    # ==========================================
    # USER
    # ==========================================

    user_id = Column(
        Integer,
        nullable=False,
        index=True
    )

    # ==========================================
    # RAILWAY INFORMATION
    # ==========================================

    train_number = Column(
        String(50),
        nullable=True
    )

    train_name = Column(
        String(100),
        nullable=True
    )

    station = Column(
        String(100),
        nullable=True
    )

    coach_number = Column(
        String(50),
        nullable=True
    )

    # ==========================================
    # AI CLASSIFICATION
    # ==========================================

    category = Column(
        String(100),
        nullable=False
    )

    priority = Column(
        String(50),
        nullable=False,
        default="medium"
    )

    # ==========================================
    # COMPLAINT DESCRIPTION
    # ==========================================

    description = Column(
        Text,
        nullable=False
    )

    # ==========================================
    # COMPLAINT STATUS
    # ==========================================

    status = Column(
        String(50),
        nullable=False,
        default="submitted"
    )
    department = Column(String(100), nullable=True)

    # ==========================================
    # COMPLAINT IMAGE / EVIDENCE
    # ==========================================

    image_path = Column(
        String(500),
        nullable=True
    )

    # ==========================================
    # TIMESTAMPS
    # ==========================================

    created_at = Column(
        DateTime,
        server_default=func.now(),
        nullable=False
    )

    updated_at = Column(
        DateTime,
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False
    )