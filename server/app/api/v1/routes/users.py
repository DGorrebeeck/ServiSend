"""Team / user management endpoints."""
import uuid

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, EmailStr
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import current_user
from app.core.supabase import get_supabase_admin
from app.models.user import User

router = APIRouter(prefix="/users", tags=["users"])


class InviteRequest(BaseModel):
    email: EmailStr


@router.get("/")
async def list_users(
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(current_user),
):
    business_id = user.get("app_metadata", {}).get("business_id")
    if not business_id:
        raise HTTPException(status_code=403, detail="No business associated with this account")

    result = await db.execute(
        select(User).where(User.business_id == uuid.UUID(business_id))
    )
    users = result.scalars().all()
    return [
        {
            "id": str(u.id),
            "business_id": str(u.business_id),
            "name": u.name,
            "phone": u.phone,
            "email": u.email,
            "role": u.role,
            "language_pref": u.language_pref,
            "invited_at": u.invited_at.isoformat() if u.invited_at else None,
            "joined_at": u.joined_at.isoformat() if u.joined_at else None,
        }
        for u in users
    ]


@router.post("/invite")
async def invite_user(
    body: InviteRequest,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(current_user),
):
    business_id = user.get("app_metadata", {}).get("business_id")
    if not business_id:
        raise HTTPException(status_code=403, detail="No business associated")

    admin = get_supabase_admin()
    response = admin.auth.admin.invite_user_by_email(
        body.email,
        options={"data": {"business_id": business_id, "role": "tech"}},
    )
    if hasattr(response, "error") and response.error:
        raise HTTPException(status_code=400, detail=str(response.error))

    return {"success": True, "email": body.email}
