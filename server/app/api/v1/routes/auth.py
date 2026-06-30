from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr

from app.core.supabase import get_supabase

router = APIRouter(prefix="/auth", tags=["auth"])


class SignUpRequest(BaseModel):
    email: EmailStr
    password: str
    name: str


class SignInRequest(BaseModel):
    email: EmailStr
    password: str


@router.post("/signup")
async def sign_up(body: SignUpRequest):
    client = await get_supabase()
    response = await client.auth.sign_up({"email": body.email, "password": body.password})
    if response.user is None:
        raise HTTPException(status_code=400, detail="Sign-up failed")
    return {"user_id": response.user.id, "email": response.user.email}


@router.post("/signin")
async def sign_in(body: SignInRequest):
    client = await get_supabase()
    response = await client.auth.sign_in_with_password({"email": body.email, "password": body.password})
    if response.session is None:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return {
        "access_token": response.session.access_token,
        "refresh_token": response.session.refresh_token,
        "expires_in": response.session.expires_in,
    }


@router.post("/signout")
async def sign_out(token: str):
    client = await get_supabase()
    await client.auth.sign_out()
    return {"message": "Signed out"}
