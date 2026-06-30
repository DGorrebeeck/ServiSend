import uuid

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import current_user
from app.core.supabase import get_supabase_sync
from app.models.business import Business
from app.models.website import WebsiteContent
from app.schemas.business import BusinessCreate, BusinessRead, BusinessUpdate

router = APIRouter(prefix="/businesses", tags=["businesses"])


def _business_id_from_token(user: dict) -> uuid.UUID:
    bid = user.get("app_metadata", {}).get("business_id")
    if not bid:
        raise HTTPException(status_code=403, detail="No business associated with this account")
    return uuid.UUID(bid)


# ─── Onboarding ───────────────────────────────────────────────────────────────

class OnboardRequest(BaseModel):
    name: str
    trade_type: str
    slug: str
    owner_phone: str | None = None
    owner_email: str | None = None


@router.post("/onboard", response_model=BusinessRead, status_code=201)
async def onboard(
    body: OnboardRequest,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(current_user),
):
    """Create a business for this user and stamp their Supabase app_metadata."""
    # Prevent double-onboarding
    if user.get("app_metadata", {}).get("business_id"):
        existing_id = uuid.UUID(user["app_metadata"]["business_id"])
        result = await db.execute(select(Business).where(Business.id == existing_id))
        biz = result.scalar_one_or_none()
        if biz:
            return biz

    business = Business(
        name=body.name,
        trade_type=body.trade_type,
        slug=body.slug,
        plan="starter",
        owner_phone=body.owner_phone or None,
        owner_email=body.owner_email or None,
    )
    db.add(business)
    await db.flush()
    await db.refresh(business)

    # Stamp the Supabase user's app_metadata so every future JWT carries business_id
    admin = get_supabase_sync()
    admin.auth.admin.update_user_by_id(
        user["sub"],
        {"app_metadata": {"business_id": str(business.id), "role": "owner"}},
    )

    await db.commit()
    return business


# ─── /me shortcuts ────────────────────────────────────────────────────────────

@router.get("/me", response_model=BusinessRead)
async def get_my_business(
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(current_user),
):
    business_id = _business_id_from_token(user)
    result = await db.execute(select(Business).where(Business.id == business_id))
    business = result.scalar_one_or_none()
    if business is None:
        raise HTTPException(status_code=404, detail="Business not found")
    return business


@router.patch("/me", response_model=BusinessRead)
async def update_my_business(
    body: BusinessUpdate,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(current_user),
):
    business_id = _business_id_from_token(user)
    result = await db.execute(select(Business).where(Business.id == business_id))
    business = result.scalar_one_or_none()
    if business is None:
        raise HTTPException(status_code=404, detail="Business not found")
    for field, value in body.model_dump(exclude_unset=True).items():
        setattr(business, field, value)
    await db.flush()
    await db.refresh(business)
    return business


@router.get("/me/website")
async def get_my_website(
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(current_user),
):
    business_id = _business_id_from_token(user)
    result = await db.execute(
        select(WebsiteContent).where(WebsiteContent.business_id == business_id)
    )
    content = result.scalar_one_or_none()
    if content is None:
        raise HTTPException(status_code=404, detail="Website content not found")
    return _serialize_content(content)


@router.patch("/me/website")
async def update_my_website(
    body: dict,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(current_user),
):
    business_id = _business_id_from_token(user)
    result = await db.execute(
        select(WebsiteContent).where(WebsiteContent.business_id == business_id)
    )
    content = result.scalar_one_or_none()

    if content is None:
        # Create it if it doesn't exist yet
        biz_result = await db.execute(select(Business).where(Business.id == business_id))
        biz = biz_result.scalar_one_or_none()
        content = WebsiteContent(
            business_id=business_id,
            business_name=biz.name if biz else "",
            services=[],
        )
        db.add(content)

    allowed = {"business_name", "tagline", "phone", "email", "address", "services",
               "about", "logo_url", "color_primary"}
    for field, value in body.items():
        if field in allowed:
            setattr(content, field, value)

    await db.flush()
    await db.refresh(content)
    return _serialize_content(content)


# ─── Admin: all clients ───────────────────────────────────────────────────────

@router.get("/", response_model=list[BusinessRead])
async def list_businesses(
    db: AsyncSession = Depends(get_db),
    _user: dict = Depends(current_user),
):
    result = await db.execute(select(Business).order_by(Business.created_at.desc()))
    return result.scalars().all()


@router.post("/", response_model=BusinessRead, status_code=201)
async def create_business(
    body: BusinessCreate,
    db: AsyncSession = Depends(get_db),
    _user: dict = Depends(current_user),
):
    business = Business(**body.model_dump())
    db.add(business)
    await db.flush()
    await db.refresh(business)
    return business


@router.get("/{business_id}", response_model=BusinessRead)
async def get_business(
    business_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    _user: dict = Depends(current_user),
):
    result = await db.execute(select(Business).where(Business.id == business_id))
    business = result.scalar_one_or_none()
    if business is None:
        raise HTTPException(status_code=404, detail="Business not found")
    return business


@router.patch("/{business_id}", response_model=BusinessRead)
async def update_business(
    business_id: uuid.UUID,
    body: BusinessUpdate,
    db: AsyncSession = Depends(get_db),
    _user: dict = Depends(current_user),
):
    result = await db.execute(select(Business).where(Business.id == business_id))
    business = result.scalar_one_or_none()
    if business is None:
        raise HTTPException(status_code=404, detail="Business not found")
    for field, value in body.model_dump(exclude_unset=True).items():
        setattr(business, field, value)
    await db.flush()
    await db.refresh(business)
    return business


@router.get("/{business_id}/website")
async def get_business_website(
    business_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    _user: dict = Depends(current_user),
):
    result = await db.execute(
        select(WebsiteContent).where(WebsiteContent.business_id == business_id)
    )
    content = result.scalar_one_or_none()
    if content is None:
        return None
    return _serialize_content(content)


@router.patch("/{business_id}/website")
async def update_business_website(
    business_id: uuid.UUID,
    body: dict,
    db: AsyncSession = Depends(get_db),
    _user: dict = Depends(current_user),
):
    result = await db.execute(
        select(WebsiteContent).where(WebsiteContent.business_id == business_id)
    )
    content = result.scalar_one_or_none()

    if content is None:
        biz_result = await db.execute(select(Business).where(Business.id == business_id))
        biz = biz_result.scalar_one_or_none()
        if biz is None:
            raise HTTPException(status_code=404, detail="Business not found")
        content = WebsiteContent(
            business_id=business_id,
            business_name=biz.name,
            services=[],
        )
        db.add(content)

    allowed = {"business_name", "tagline", "phone", "email", "address",
               "services", "about", "logo_url", "color_primary"}
    for field, value in body.items():
        if field in allowed:
            setattr(content, field, value)

    await db.flush()
    await db.refresh(content)
    return _serialize_content(content)


@router.post("/{business_id}/go-live", response_model=BusinessRead)
async def toggle_go_live(
    business_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    _user: dict = Depends(current_user),
):
    result = await db.execute(select(Business).where(Business.id == business_id))
    business = result.scalar_one_or_none()
    if business is None:
        raise HTTPException(status_code=404, detail="Business not found")
    business.is_one_time_client = not business.is_one_time_client
    await db.flush()
    await db.refresh(business)
    return business


def _serialize_content(c: WebsiteContent) -> dict:
    return {
        "id": str(c.id),
        "business_id": str(c.business_id),
        "business_name": c.business_name,
        "tagline": c.tagline,
        "phone": c.phone,
        "email": c.email,
        "address": c.address,
        "services": c.services,
        "about": c.about,
        "logo_url": c.logo_url,
        "color_primary": c.color_primary,
        "created_at": c.created_at.isoformat(),
    }
