from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import get_current_user
from app.database.session import get_session
from app.schemas.schemas import BookingOut, HoldRequest
from app.services.booking_service import cancel_booking, get_owned_booking, hold_seats, load_booking_out

router = APIRouter(prefix="/bookings", tags=["bookings"])


@router.post("/hold", response_model=BookingOut, status_code=status.HTTP_201_CREATED)
async def hold(
    body: HoldRequest,
    session: AsyncSession = Depends(get_session),
    user