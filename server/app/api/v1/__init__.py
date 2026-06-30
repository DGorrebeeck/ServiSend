from fastapi import APIRouter

from app.api.v1.routes import (
    auth, billing, businesses, chat, customers,
    jobs, messages, users, webhooks, website,
)

router = APIRouter(prefix="/v1")
router.include_router(auth.router)
router.include_router(billing.router)
router.include_router(businesses.router)
router.include_router(chat.router)
router.include_router(customers.router)
router.include_router(jobs.router)
router.include_router(messages.router)
router.include_router(users.router)
router.include_router(webhooks.router)
router.include_router(website.router)
