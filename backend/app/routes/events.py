from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from typing import List

from app.database import get_session
from app.models import Event, RSVP, Team, Player
from app.schemas import EventCreate, RSVPUpdate

router = APIRouter(prefix="/events", tags=["Events (بازی‌ها و تمرین‌ها)"])

# ۱. ایجاد یک بازی/رویداد جدید برای یک تیم
@router.post("/", response_model=Event, status_code=status.HTTP_201_CREATED)
def create_event(event_data: EventCreate, session: Session = Depends(get_session)):
    # بررسی اینکه آیا تیم وجود دارد یا خیر
    team = session.get(Team, event_data.team_id)
    if not team:
        raise HTTPException(status_code=404, detail="تیم یافت نشد")
    
    # ساخت رویداد
    new_event = Event.model_validate(event_data)
    session.add(new_event)
    session.commit()
    session.refresh(new_event)
    
    return new_event

# ۲. ثبت یا به‌روزرسانی وضعیت حضور یک بازیکن در یک بازی
@router.put("/{event_id}/rsvp", status_code=status.HTTP_200_OK)
def update_rsvp(event_id: int, rsvp_data: RSVPUpdate, session: Session = Depends(get_session)):
    # بررسی وجود بازی
    event = session.get(Event, event_id)
    if not event:
        raise HTTPException(status_code=404, detail="بازی/رویداد یافت نشد")
        
    # بررسی وجود بازیکن
    player = session.get(Player, rsvp_data.player_id)
    if not player:
        raise HTTPException(status_code=404, detail="بازیکن یافت نشد")

    # بررسی اینکه آیا قبلاً رکوردی برای این شخص در این بازی ثبت شده است؟
    statement = select(RSVP).where(RSVP.event_id == event_id, RSVP.player_id == rsvp_data.player_id)
    existing_rsvp = session.exec(statement).first()
    
    if existing_rsvp:
        # اگر رکورد بود، فقط وضعیت را آپدیت می‌کنیم (مثلاً از pending به going)
        existing_rsvp.status = rsvp_data.status
        session.add(existing_rsvp)
    else:
        # اگر نبود، یک رکورد جدید می‌سازیم
        new_rsvp = RSVP(event_id=event_id, player_id=rsvp_data.player_id, status=rsvp_data.status)
        session.add(new_rsvp)
        
    session.commit()
    return {"message": f"وضعیت حضور بازیکن در این رویداد به '{rsvp_data.status}' تغییر یافت"}

# ۳. دریافت لیست حضور و غیاب‌های یک بازی خاص
@router.get("/{event_id}/rsvps", status_code=status.HTTP_200_OK)
def get_event_rsvps(event_id: int, session: Session = Depends(get_session)):
    statement = select(RSVP).where(RSVP.event_id == event_id)
    results = session.exec(statement).all()
    return results