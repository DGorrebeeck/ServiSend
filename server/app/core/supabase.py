from supabase import AsyncClient, Client, acreate_client, create_client

from app.core.config import settings


def get_supabase_sync() -> Client:
    """Sync client with service-role key — used for auth verification."""
    return create_client(settings.supabase_url, settings.supabase_service_role_key)


async def get_supabase() -> AsyncClient:
    """Async anon client — uses the user's JWT for RLS enforcement."""
    return await acreate_client(settings.supabase_url, settings.supabase_anon_key)


async def get_supabase_admin() -> AsyncClient:
    """Async service-role client — bypasses RLS. Use only for internal tasks."""
    return await acreate_client(settings.supabase_url, settings.supabase_service_role_key)
