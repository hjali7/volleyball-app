from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from typing import List

# اسکیمای ورودی برای ساخت بازیکن جدید
class PlayerCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=50, description="نام بازیکن")
    nickname: Optional[str] = Field(default=None, max_length=50, description="لقب بازیکن")
    position: Optional[str] = Field(default=None, description="پست تخصصی")

    class Config:
        json_schema_extra = {
            "example": {
                "name": "متین",
                "nickname": "کاپیتان",
                "position": "پاسور"
            }
        }

# اسکیمای ورودی برای ساخت تیم جدید
class TeamCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100, description="نام تیم")
    captain_id: int = Field(..., description="آیدی بازیکنی که تیم را می‌سازد (کاپیتان)")

    class Config:
        json_schema_extra = {
            "example": {
                "name": "تیم والیبال عقاب‌ها",
                "captain_id": 1
            }
        }

# اسکیمای ورودی برای پیوستن به تیم با کد دعوت
class TeamJoin(BaseModel):
    player_id: int = Field(..., description="آیدی بازیکنی که قصد ورود دارد")
    invite_code: str = Field(..., description="کد دعوت ۸ کاراکتری تیم")


class EventCreate(BaseModel):
    team_id: int = Field(..., description="آیدی تیمی که بازی برای آن تنظیم می‌شود")
    title: str = Field(..., description="عنوان بازی")
    location: Optional[str] = Field(default=None, description="محل برگزاری")
    event_date: datetime = Field(..., description="تاریخ و زمان بازی")

# اسکیمای ورودی برای ثبت وضعیت حضور و غیاب
class RSVPUpdate(BaseModel):
    player_id: int = Field(..., description="آیدی بازیکن")
    status: str = Field(..., description="وضعیت: going, not_going, pending")

class PositionUpdate(BaseModel):
    player_id: int
    x: float
    y: float

# اسکیمای دریافت لیست موقعیت‌ها (به‌روزرسانی گروهی تخته)
class TacticBoardUpdate(BaseModel):
    positions: List[PositionUpdate] = Field(..., description="لیست مختصات جدید بازیکنان در زمین")

# اسکیمای ثبت هزینه کل سالن برای یک بازی
class EventFinanceSubmit(BaseModel):
    total_cost: float = Field(..., description="هزینه کل اجاره سالن")

# اسکیمای آپدیت وضعیت پرداخت یک بازیکن
class PaymentStatusUpdate(BaseModel):
    player_id: int
    is_paid: bool