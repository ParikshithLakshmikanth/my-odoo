from pydantic import BaseModel, ConfigDict
from uuid import UUID
from datetime import datetime
from typing import Optional

class VehicleBase(BaseModel):
    license_plate: str
    make: str
    model: str
    max_capacity: float
    status: Optional[str] = "Available"

class VehicleCreate(VehicleBase):
    pass

class VehicleUpdate(BaseModel):
    license_plate: Optional[str] = None
    make: Optional[str] = None
    model: Optional[str] = None
    max_capacity: Optional[float] = None
    status: Optional[str] = None

class VehicleResponse(VehicleBase):
    id: UUID
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
