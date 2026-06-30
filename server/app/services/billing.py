import stripe
from sqlalchemy import select

from app.core.config import settings
from app.core.database import AsyncSessionLocal
from app.models.business import Business
from app.models.subscription import Subscription

stripe.api_key = settings.stripe_secret_key

# ─── Plan catalogue ───────────────────────────────────────────────────────────

SUBSCRIPTION_PLANS: dict[str, dict] = {
    "solo_ai":    {"name": "Solo + AI Chat",       "monthly_price": 149, "setup_fee": 299, "seat_limit": 1,  "has_chatbot": True},
    "crew_ai":    {"name": "Small Crew + AI Chat",  "monthly_price": 199, "setup_fee": 399, "seat_limit": 5,  "has_chatbot": True},
    "growth_ai":  {"name": "Growth + AI Chat",      "monthly_price": 249, "setup_fee": 499, "seat_limit": 15, "has_chatbot": True},
    # Legacy plans kept for existing subscribers
    "starter":    {"name": "Starter",               "monthly_price": 99,  "setup_fee": 199, "seat_limit": 1,  "has_chatbot": False},
    "growth":     {"name": "Growth",                "monthly_price": 149, "setup_fee": 299, "seat_limit": 5,  "has_chatbot": False},
    "pro":        {"name": "Pro",                   "monthly_price": 199, "setup_fee": 399, "seat_limit": 15, "has_chatbot": False},
}

WEBSITE_PACKAGES: dict[str, dict] = {
    "simple":   {"name": "Simple Website",   "price": 500},
    "complex":  {"name": "Complex Website",  "price": 1000},
    "bespoke":  {"name": "Bespoke Website",  "price": 2000},
}


# ─── Checkout session creators ────────────────────────────────────────────────

async def create_website_checkout(
    business_id: str,
    website_tier: str,
    success_url: str,
    cancel_url: str,
) -> str:
    """Returns a Stripe checkout URL for a one-time website package."""
    pkg = WEBSITE_PACKAGES[website_tier]
    session = stripe.checkout.Session.create(
        mode="payment",
        line_items=[{
            "price_data": {
                "currency": "usd",
                "product_data": {"name": pkg["name"]},
                "unit_amount": pkg["price"] * 100,
            },
            "quantity": 1,
        }],
        metadata={"business_id": business_id, "website_tier": website_tier, "type": "website"},
        success_url=success_url,
        cancel_url=cancel_url,
    )
    return session.url


async def create_subscription_checkout(
    business_id: str,
    plan_key: str,
    stripe_customer_id: str | None,
    success_url: str,
    cancel_url: str,
) -> str:
    """Returns a Stripe checkout URL for a recurring subscription + setup fee."""
    plan = SUBSCRIPTION_PLANS[plan_key]
    line_items = [
        {
            "price_data": {
                "currency": "usd",
                "product_data": {"name": plan["name"]},
                "unit_amount": plan["monthly_price"] * 100,
                "recurring": {"interval": "month"},
            },
            "quantity": 1,
        },
    ]
    if plan["setup_fee"]:
        line_items.append({
            "price_data": {
                "currency": "usd",
                "product_data": {"name": f"{plan['name']} — Setup Fee"},
                "unit_amount": plan["setup_fee"] * 100,
            },
            "quantity": 1,
        })

    kwargs = dict(
        mode="subscription",
        line_items=line_items,
        metadata={"business_id": business_id, "plan_key": plan_key, "type": "subscription"},
        success_url=success_url,
        cancel_url=cancel_url,
    )
    if stripe_customer_id:
        kwargs["customer"] = stripe_customer_id

    session = stripe.checkout.Session.create(**kwargs)
    return session.url


# ─── Webhook handlers ─────────────────────────────────────────────────────────

async def handle_stripe_event(event: dict) -> None:
    event_type = event["type"]

    if event_type == "checkout.session.completed":
        await _handle_checkout_completed(event["data"]["object"])
    elif event_type == "invoice.payment_succeeded":
        await _mark_subscription_active(event["data"]["object"])
    elif event_type == "invoice.payment_failed":
        await _mark_subscription_past_due(event["data"]["object"])
    elif event_type == "customer.subscription.deleted":
        await _cancel_subscription(event["data"]["object"])


async def _handle_checkout_completed(session: dict) -> None:
    meta = session.get("metadata", {})
    business_id = meta.get("business_id")
    if not business_id:
        return

    async with AsyncSessionLocal() as db:
        result = await db.execute(select(Business).where(Business.id == business_id))
        business = result.scalar_one_or_none()
        if business is None:
            return

        if meta.get("type") == "website":
            business.website_tier = meta["website_tier"]
            business.is_one_time_client = True
            if session.get("customer"):
                business.stripe_customer_id = session["customer"]

        elif meta.get("type") == "subscription":
            plan_key = meta["plan_key"]
            plan = SUBSCRIPTION_PLANS[plan_key]
            business.plan = plan_key
            business.has_chatbot = plan["has_chatbot"]
            business.setup_fee_paid = True
            if session.get("customer"):
                business.stripe_customer_id = session["customer"]
            if session.get("subscription"):
                business.stripe_subscription_id = session["subscription"]

            sub = Subscription(
                business_id=business.id,
                plan=plan_key,
                seat_limit=plan["seat_limit"],
                monthly_price=plan["monthly_price"],
                setup_fee=plan["setup_fee"],
                status="active",
            )
            db.add(sub)

        await db.commit()


async def _mark_subscription_active(invoice: dict) -> None:
    async with AsyncSessionLocal() as db:
        sub = await _get_sub_by_stripe_id(db, invoice.get("subscription"))
        if sub:
            sub.status = "active"
            await db.commit()


async def _mark_subscription_past_due(invoice: dict) -> None:
    async with AsyncSessionLocal() as db:
        sub = await _get_sub_by_stripe_id(db, invoice.get("subscription"))
        if sub:
            sub.status = "past_due"
            await db.commit()


async def _cancel_subscription(stripe_sub: dict) -> None:
    async with AsyncSessionLocal() as db:
        result = await db.execute(
            select(Business).where(Business.stripe_subscription_id == stripe_sub["id"])
        )
        business = result.scalar_one_or_none()
        if business:
            business.stripe_subscription_id = None
            sub = await _get_sub_by_stripe_id(db, stripe_sub["id"])
            if sub:
                sub.status = "cancelled"
            await db.commit()


async def _get_sub_by_stripe_id(db, stripe_sub_id: str | None) -> Subscription | None:
    if not stripe_sub_id:
        return None
    result = await db.execute(
        select(Business).where(Business.stripe_subscription_id == stripe_sub_id)
    )
    business = result.scalar_one_or_none()
    if not business:
        return None
    result = await db.execute(
        select(Subscription)
        .where(Subscription.business_id == business.id, Subscription.status != "cancelled")
        .limit(1)
    )
    return result.scalar_one_or_none()
