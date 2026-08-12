from datetime import datetime

from pydantic import BaseModel


class ComplaintCreate(BaseModel):

    train_number: str | None = None
    train_name: str | None = None
    station: str | None = None
    coach_number: str | None = None

    category: str | None = None

    description: str

    priority: str = "medium"


class ComplaintResponse(BaseModel):

    id: int
    user_id: int

    train_number: str | None
    train_name: str | None
    station: str | None
    coach_number: str | None

    category: str
    description: str
    priority: str
    status: str

    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True