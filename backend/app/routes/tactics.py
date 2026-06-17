from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from typing import List

from app.database import get_session
from app.models import Event, TacticPosition
from app.schemas import TacticBoardUpdate

router = APIRouter(prefix="/tactics", tags=["Tactics Board (تخته ترکیب‌چینی)"])

# ۱. ذخیره یا به‌روزرسانی گروهی موقعیت بازیکنان روی زمین برای یک بازی خاص
@router.put("/{event_id}/board", status_code=status.HTTP_200_OK)
def update_tactic_board(event_id: int, board_data: TacticBoardUpdate, session: Session = Depends(get_session)):
    # بررسی وجود بازی
    event = session.get(Event, event_id)
    if not event:
        raise HTTPException(status_code=404, detail="بازی یافت نشد")

    # به‌روزرسانی موقعیت هر بازیکن در حلقه
    for pos in board_data.positions:
        statement = select(TacticPosition).where(
            TacticPosition.event_id == event_id, 
            TacticPosition.player_id == pos.player_id
        )
        existing_pos = session.exec(statement).first()

        if existing_pos:
            # اگر بازیکن قبلاً روی تخته بوده، فقط مختصاتش آپدیت می‌شود
            existing_pos.x = pos.x
            existing_pos.y = pos.y
            session.add(existing_pos)
        else:
            # اگر بازیکن تازه به ترکیب اضافه شده، رکورد جدید ساخته می‌شود
            new_pos = TacticPosition(
                event_id=event_id, 
                player_id=pos.player_id, 
                x=pos.x, 
                y=pos.y
            )
            session.add(new_pos)

    session.commit()
    return {"message": "ترکیب تیم با موفقیت روی تخته ذخیره شد"}

# ۲. دریافت چیدمان فعلی زمین برای یک بازی
@router.get("/{event_id}/board", status_code=status.HTTP_200_OK)
def get_tactic_board(event_id: int, session: Session = Depends(get_session)):
    statement = select(TacticPosition).where(TacticPosition.event_id == event_id)
    positions = session.exec(statement).all()
    return positions