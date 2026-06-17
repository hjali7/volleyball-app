from fastapi import APIRouter, Depends, HTTPException, Query
from sqlmodel import Session, select
from typing import List

from app.database import get_session
from app.models import Player
from app.schemas import PlayerCreate

# ایجاد روتر اختصاصی برای بازیکنان
router = APIRouter(prefix="/players", tags=["Players (بازیکنان)"])

# ۱. اندپوینت ثبت‌نام / ورود اولیه بازیکن
@router.post("/", response_model=Player, status_code=201)
def create_player(player_data: PlayerCreate, session: Session = Depends(get_session)):
    # تبدیل داده‌های ورودی به مدل دیتابیس
    db_player = Player.model_validate(player_data)
    
    session.add(db_player)
    session.commit()
    session.refresh(db_player) # گرفتن داده‌های به‌روزشده همراه با ID از دیتابیس
    return db_player

# ۲. اندپوینت جستجوی بازیکن بر اساس نام یا لقب
@router.get("/search", response_model=List[Player])
def search_players(
    q: str = Query(..., min_length=1, description="متن جستجو برای نام یا لقب"),
    session: Session = Depends(get_session)
):
    # کوئری جستجو با استفاده از LIKE برای پیدا کردن موارد مشابه
    statement = select(Player).where(
        (Player.name.contains(q)) | (Player.nickname.contains(q))
    )
    results = session.exec(statement).all()
    return results