from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import current_user
from app.models.business import Business
from app.services.billing import (
    SUBSCRIPTION_PLANS,
    WEBSITE_PACKAGES,
    create_subscription_checkout,
    create_website_checkout,
)

router = APIRouter(prefix="/billing", tags=["billing"])


class WebsiteCheckoutRequest(BaseModel):
    business_id: str
    website_tier: str
    success_url: str
    cancel_url: str


class SubscriptionCheckoutRequest(BaseModel):
    business_id: str
    plan_key: str
    success_url: str
    cancel_url: str


@router.get("/plans")
async def list_plans():
    return {
        "subscriptions": {
            k: {k2: v2 for k2, v2 in v.items()}
            for k, v in SUBSCRIPTION_PLANS.items()
        },
        "website_packages": WEBSITE_PACKAGES,
    }


@router.post("/website-checkout")
async def website_checkout(
    body: WebsiteCheckoutRequest,
    db: AsyncSession = Depends(get_db),
    _user: dict = Depends(current_user),
):
    if body.website_tier not in WEBSITE_PACKAGES:
        raise HTTPException(status_code=400, detail=f"Unknown website tier: {body.website_tier}")

    url = await create_website_checkout(
        business_id=body.business_id,
        website_tier=body.website_tier,
        success_url=body.success_url,
        cancel_url=body.cancel_url,
    )
    return {"checkout_url": url}


@router.post("/subscription-checkout")
async def subscription_checkout(
    body: SubscriptionCheckoutRequest,
    db: AsyncSession = Depends(get_db),
    _user: dict = Depends(current_user),
):
    if body.plan_key not in SUBSCRIPTION_PLANS:
        raise HTTPException(status_code=400, detail=f"Unknown plan: {body.plan_key}")

    result = await db.execute(select(Business).where(Business.id == body.business_id))
    business = result.scalar_one_or_none()
    if business is None:
        raise HTTPException(status_code=404, detail="Business not found")

    url = await create_subscription_checkout(
        business_id=body.business_id,
        plan_key=body.plan_key,
        stripe_customer_id=business.stripe_customer_id,
        success_url=body.success_url,
        cancel_url=body.cancel_url,
    )
    return {"checkout_url": url}
