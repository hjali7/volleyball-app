from typing import Optional, List
from sqlmodel import Field, SQLModel, Relationship
from datetime import datetime, timezone
import uuid

# ۱. جدول واسط برای ارتباط چند‌به‌چند (تعیین نقش بازیکن در تیم)
class TeamMember(SQLModel, table=True):
    team_id: int = Field(foreign_key="team.id", primary_key=True)
    player_id: int = Field(foreign_key="player.id", primary_key=True)
    role: str = Field(default="member")  # می‌تواند "captain" یا "member" باشد
    joined_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# ۲. جدول تیم‌ها
class Team(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(index=True)
    # تولید یک کد دعوت یکتای ۸ کاراکتری برای هر تیم به صورت خودکار
    invite_code: str = Field(default_factory=lambda: uuid.uuid4().hex[:8], unique=True, index=True)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    
    # تعریف رابطه با بازیکنان از طریق جدول واسط
    players: List["Player"] = Relationship(back_populates="teams", link_model=TeamMember)

# ۳. جدول بازیکنان (به‌روزشده)
class Player(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(index=True)
    nickname: Optional[str] = Field(default=None, index=True)
    position: Optional[str] = Field(default=None)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    
    # تعریف رابطه با تیم‌ها از طریق جدول واسط
    teams: List["Team"] = Relationship(back_populates="players", link_model=TeamMember)


# ۴. جدول رویدادها (بازی‌ها یا تمرین‌ها)
class Event(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    team_id: int = Field(foreign_key="team.id", index=True)
    title: str = Field(description="عنوان رویداد. مثلاً: تمرین سه‌شنبه یا بازی با عقاب‌ها")
    location: Optional[str] = Field(default=None, description="نام یا آدرس سالن")
    event_date: datetime = Field(description="تاریخ و ساعت شروع بازی")
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    # رابطه یک به چند: هر رویداد می‌تواند چندین وضعیت حضور و غیاب داشته باشد
    rsvps: List["RSVP"] = Relationship(back_populates="event")

# ۵. جدول وضعیت حضور و غیاب (RSVP)
class RSVP(SQLModel, table=True):
    event_id: int = Field(foreign_key="event.id", primary_key=True)
    player_id: int = Field(foreign_key="player.id", primary_key=True)
    
    # وضعیت‌های مجاز: "going" (میام)، "not_going" (نمیام)، "pending" (هنوز مشخص نیست)
    status: str = Field(default="pending", index=True)
    
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    # برقراری ارتباط با جدول رویدادها برای دسترسی آسان
    event: "Event" = Relationship(back_populates="rsvps")

# ۶. جدول موقعیت بازیکنان در زمین (تخته تاکتیک)
class TacticPosition(SQLModel, table=True):
    event_id: int = Field(foreign_key="event.id", primary_key=True)
    player_id: int = Field(foreign_key="player.id", primary_key=True)
    
    # مختصات اعشاری برای دقت بالا در فرانت‌اند (درصد یا پیکسل)
    x: float = Field(default=0.0, description="مختصات محور افقی")
    y: float = Field(default=0.0, description="مختصات محور عمودی")
    
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# ۷. جدول مدیریت مالی و پرداخت دُنگ
class Payment(SQLModel, table=True):
    event_id: int = Field(foreign_key="event.id", primary_key=True)
    player_id: int = Field(foreign_key="player.id", primary_key=True)
    amount_due: float = Field(default=0.0, description="مبلغ دُنگ شخص")
    is_paid: bool = Field(default=False, description="وضعیت پرداخت")
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))