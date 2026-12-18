from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import get_optional_user
from app.database.session import get_session
from app.models.models import Event
from app.schemas.schemas import EventOut, SeatOut
from app.services.errors import NotFoundError
from app.services.seat_service import list_event_seats

router = APIRouter(prefix="/events", tags=["events"])


@router.get("", response_model=list[EventOut])
async def list_events(session: AsyncSession = Depends(get_session)) -> list[Event]:
    rows = await session.execute(select(Event).order_by(Event.starts_at))
    return list(rows.scalars().all())


@router.get("/{event_id}", response_model=EventOut)
async def get_event(event_id: UUID, session: AsyncSession = Depends(get_session)) -> Event:
    event = await session.get(Event, event_id)
    if event is None:
        raise NotFoundError("Event not found")
    return event


@router.get("/{event_id}/seats", response_model=list[SeatOut])
async def get_event_seats(
    event_id: UUID,
    session: AsyncSession = Depends(get_session),
    viewer_id: UUID | None = Depends(get_optional_user),
) -> list[SeatOut]:
    if await session.get(Event, event_id) is None:
        raise NotFoundError("Event not found")
    return await list_event_seats(session, event_id, viewer_id)