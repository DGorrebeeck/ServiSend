import uuid

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import current_user
from app.models.job import Job
from app.schemas.job import JobCreate, JobRead, JobUpdate
from app.tasks.messages import schedule_message_sequence

router = APIRouter(prefix="/jobs", tags=["jobs"])


def _business_id(user: dict) -> uuid.UUID:
    bid = user.get("app_metadata", {}).get("business_id")
    if not bid:
        raise HTTPException(status_code=403, detail="No business associated with this account")
    return uuid.UUID(bid)


@router.get("/", response_model=list[JobRead])
async def list_jobs(
    status: str | None = None,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(current_user),
):
    business_id = _business_id(user)
    q = select(Job).where(Job.business_id == business_id)
    if status and status != "all":
        q = q.where(Job.status == status)
    result = await db.execute(q)
    return result.scalars().all()


@router.post("/", response_model=JobRead, status_code=201)
async def create_job(
    body: JobCreate,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(current_user),
):
    business_id = _business_id(user)
    data = body.model_dump()
    data["business_id"] = business_id
    job = Job(**data)
    db.add(job)
    await db.flush()
    await db.refresh(job)
    await schedule_message_sequence(str(job.id), "quote_sent")
    return job


@router.get("/{job_id}", response_model=JobRead)
async def get_job(
    job_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(current_user),
):
    business_id = _business_id(user)
    result = await db.execute(
        select(Job).where(Job.id == job_id, Job.business_id == business_id)
    )
    job = result.scalar_one_or_none()
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found")
    return job


@router.patch("/{job_id}", response_model=JobRead)
async def update_job(
    job_id: uuid.UUID,
    body: JobUpdate,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(current_user),
):
    business_id = _business_id(user)
    result = await db.execute(
        select(Job).where(Job.id == job_id, Job.business_id == business_id)
    )
    job = result.scalar_one_or_none()
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found")

    prev_status = job.status
    for field, value in body.model_dump(exclude_unset=True).items():
        setattr(job, field, value)
    await db.flush()
    await db.refresh(job)

    if prev_status != "completed" and job.status == "completed":
        await schedule_message_sequence(str(job.id), "job_completed")

    return job
