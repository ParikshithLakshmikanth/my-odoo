from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.core.database import engine, Base
from backend.api.routes import api_router

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="TransitOps API",
    description="Backend API for Driver Management, Trip Management, and Maintenance Management",
    version="1.0.0"
)

# CORS middleware for potential frontend
app.add_middleware(
    CORSMiddleware,
    # allow_origins=[
    #     "http://localhost:5173",
    #     "http://127.0.0.1:5173",
    #     "http://localhost:3000",
    #     "http://127.0.0.1:3000",
    #     "http://localhost:3001",
    #     "http://127.0.0.1:3001",
    #     ],
    allow_origin_regex=r"https?://(10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|localhost|127\.0\.0\.1):(5173|3000|3001)$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api/v1")

@app.get("/")
def read_root():
    return {"message": "Welcome to TransitOps API"}
