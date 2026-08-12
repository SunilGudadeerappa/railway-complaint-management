from datetime import datetime

from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    DateTime,
    ForeignKey
)

from app.database.connection import Base


class Complaint(Base):

    __tablename__ = "complaints"

    # Primary key
    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    # Passenger who submitted the complaint
    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    # Railway details
    train_number = Column(
        String(20),
        nullable=True
    )

    train_name = Column(
        String(100),
        nullable=True
    )

    station = Column(
        String(150),
        nullable=True
    )

    coach_number = Column(
        String(20),
        nullable=True
    )

    # Complaint information
    category = Column(
        String(100),
        nullable=False
    )

    description = Column(
        Text,
        nullable=False
    )

    # Complaint priority
    priority = Column(
        String(20),
        default="medium",
        nullable=False
    )

    # Complaint status
    status = Column(
        String(30),
        default="submitted",
        nullable=False
    )

    # Date and time
    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False
    )