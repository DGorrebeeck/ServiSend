import uuid

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import current_user
from app.models.customer import Customer
from app.schemas.customer import CustomerCreate, CustomerRead, CustomerUpdate

router = APIRouter(prefix="/customers", tags=["customers"])


def _business_id(user: dict) -> uuid.UUID:
    bid = user.get("app_metadata", {}).get("business_id")
    if not bid:
        raise HTTPException(status_code=403, detail="No business associated with this account")
    return uuid.UUID(bid)


@router.get("/", response_model=list[CustomerRead])
async def list_customers(
    search: str | None = None,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(current_user),
):
    business_id = _business_id(user)
    q = select(Customer).where(Customer.business_id == business_id)
    if search:
        q = q.where(Customer.name.ilike(f"%{search}%"))
    result = await db.execute(q)
    return result.scalars().all()


@router.post("/", response_model=CustomerRead, status_code=201)
async def create_customer(
    body: CustomerCreate,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(current_user),
):
    business_id = _business_id(user)
    data = body.model_dump()
    data["business_id"] = business_id
    customer = Customer(**data)
    db.add(customer)
    await db.flush()
    await db.refresh(customer)
    return customer


@router.get("/{customer_id}", response_model=CustomerRead)
async def get_customer(
    customer_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(current_user),
):
    business_id = _business_id(user)
    result = await db.execute(
        select(Customer).where(Customer.id == customer_id, Customer.business_id == business_id)
    )
    customer = result.scalar_one_or_none()
    if customer is None:
        raise HTTPException(status_code=404, detail="Customer not found")
    return customer


@router.patch("/{customer_id}", response_model=CustomerRead)
async def update_customer(
    customer_id: uuid.UUID,
    body: CustomerUpdate,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(current_user),
):
    business_id = _business_id(user)
    result = await db.execute(
        select(Customer).where(Customer.id == customer_id, Customer.business_id == business_id)
    )
    customer = result.scalar_one_or_none()
    if customer is None:
        raise HTTPException(status_code=404, detail="Customer not found")
    for field, value in body.model_dump(exclude_unset=True).items():
        setattr(customer, field, value)
    await db.flush()
    await db.refresh(customer)
    return customer
