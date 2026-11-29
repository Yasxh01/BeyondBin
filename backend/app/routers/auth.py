import uuid
import datetime
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, Dict, Any, List

from app.models.database import create_user, get_user_by_email, authenticate_user

router = APIRouter(prefix="/auth", tags=["Authentication & User Management"])

class UserRegisterInput(BaseModel):
    name: str = Field(..., min_length=2, max_length=80, description="Full Name of User")
    email: str = Field(..., description="Corporate or Personal Email Address")
    password: str = Field(..., min_length=6, description="Password (at least 6 characters)")
    role: str = Field("buyer", description="seller | buyer | technician | admin")
    company: str = Field("Industrial Facility", description="Factory / Company Name")
    location: str = Field("Pithampur Industrial Corridor", description="Physical Plant Location / Sector")
    phone: Optional[str] = None

class UserLoginInput(BaseModel):
    email: str = Field(..., description="Registered Email Address")
    password: str = Field(..., description="User Password")

class AuthResponse(BaseModel):
    success: bool
    message: str
    user: Dict[str, Any]
    token: str

@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
async def register(payload: UserRegisterInput):
    """
    Registers a new industrial user account into the SYMBIOMESH SQLite database.
    Checks for email uniqueness, securely hashes password, and returns authenticated profile.
    """
    email_clean = payload.email.strip().lower()
    if not email_clean or "@" not in email_clean:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please provide a valid email address."
        )

    existing = get_user_by_email(email_clean)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"An account with email '{email_clean}' already exists. Please sign in instead."
        )

    # Valid role verification
    valid_roles = ["seller", "buyer", "technician", "admin"]
    role_normalized = payload.role.strip().lower()
    if role_normalized not in valid_roles:
        role_normalized = "buyer"

    user_dict = {
        "id": f"usr-{uuid.uuid4().hex[:8]}",
        "name": payload.name.strip(),
        "email": email_clean,
        "password": payload.password,
        "role": role_normalized,
        "company": payload.company.strip() or "Pithampur Manufacturing Facility",
        "location": payload.location.strip() or "Pithampur Sector 1, Indore",
        "phone": (payload.phone or "").strip()
    }

    try:
        created = create_user(user_dict)
        mock_token = f"jwt-symbiomesh-{uuid.uuid4().hex}"
        return AuthResponse(
            success=True,
            message="Account registered successfully. Welcome to SYMBIOMESH!",
            user=created,
            token=mock_token
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to register account: {str(e)}"
        )

@router.post("/login", response_model=AuthResponse)
async def login(payload: UserLoginInput):
    """
    Authenticates user credentials against the SQLite database.
    Validates SHA-256 hashed password and returns active role profile.
    """
    email_clean = payload.email.strip().lower()
    user = authenticate_user(email_clean, payload.password)
    
    if not user:
        # Check if email exists to give a clear, helpful message
        existing = get_user_by_email(email_clean)
        if not existing:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No account found with this email. Please register first."
            )
        else:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect password. Please verify your credentials and try again."
            )

    mock_token = f"jwt-symbiomesh-{uuid.uuid4().hex}"
    return AuthResponse(
        success=True,
        message=f"Welcome back, {user['name']}!",
        user=user,
        token=mock_token
    )
