from sqlalchemy import Column, String, Date, DateTime, Integer, Float, Text, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
import uuid
import datetime
from backend.core.database import Base

class Driver(Base):
    __tablename__ = "drivers"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    name = Column(String, nullable=False)
    contact_number = Column(String, nullable=False)
    emergency_contact = Column(String)
    address = Column(Text)
    license_number = Column(String, unique=True, index=True, nullable=False)
    license_category = Column(String, nullable=False)
    license_expiry_date = Column(Date, nullable=False)
    safety_score = Column(Integer, default=100)
    total_trips_completed = Column(Integer, default=0)
    total_distance_driven = Column(Float, default=0.0)
    harsh_braking_count = Column(Integer, default=0)
    harsh_acceleration_count = Column(Integer, default=0)
    speeding_events = Column(Integer, default=0)
    idling_time_minutes = Column(Integer, default=0)
    smooth_driving_score = Column(Float)
    fuel_efficiency_score = Column(Float)
    on_time_delivery_rate = Column(Float)
    last_performance_calculation = Column(Date)
    status = Column(String, default="Available") # Available, On Trip, Off Duty, Suspended
    hire_date = Column(Date)
    
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)
