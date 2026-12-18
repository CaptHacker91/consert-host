from collections.abc import AsyncIterator

from sqlalchemy.ext.asyncio import AsyncEngine, AsyncSession, async_sessionmaker, create_async_engine

from app.core.config import get_settings


def build_engine() -> AsyncEngine:
    s = get_settings()
    connect_args: dict = {}
    if s.db_statement_cache_disabled:
        # Required behind Supabase's transaction pooler (PgBouncer), which cannot reuse prepared statements.
        connect_args["statement_cache_size"] = 0
    return create_async_engine(
        s.database_url,
        pool_size=s.db_pool_size,
        max_overflow=s.db_max_overflow,
        pool_pre_ping=True,
        connect_args=connect_args,
    )


engine: AsyncEngine = build_engine()
SessionLocal = async_sessionmaker(engine, expire_on_commit=False, autoflush=False)


async def get_session() -> AsyncIterator[AsyncSession]:
    async with SessionLocal() as session:
        yield session