from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select

from app.database import get_session
from app.models import Team, Player, TeamMember
from app.schemas import TeamCreate, TeamJoin

from typing import List

router = APIRouter(prefix="/teams", tags=["Teams (تیم‌ها)"])

# ۱. ساخت تیم جدید و انتساب سازنده به عنوان کاپیتان
@router.post("/", response_model=Team, status_code=status.HTTP_201_CREATED)
def create_team(team_data: TeamCreate, session: Session = Depends(get_session)):
    # بررسی وجود بازیکنی که می‌خواهد کاپیتان شود
    captain = session.get(Player, team_data.captain_id)
    if not captain:
        raise HTTPException(status_code=404, detail="بازیکن (کاپیتان) یافت نشد")

    # ساخت تیم جدید
    new_team = Team(name=team_data.name)
    session.add(new_team)
    session.commit()
    session.refresh(new_team)

    # اضافه کردن سازنده به عنوان کاپیتان در جدول واسط
    team_member = TeamMember(team_id=new_team.id, player_id=captain.id, role="captain")
    session.add(team_member)
    session.commit()

    return new_team

# ۲. پیوستن به تیم با استفاده از کد دعوت
@router.post("/join", status_code=status.HTTP_200_OK)
def join_team(join_data: TeamJoin, session: Session = Depends(get_session)):
    # پیدا کردن تیم با کد دعوت
    statement = select(Team).where(Team.invite_code == join_data.invite_code)
    team = session.exec(statement).first()
    
    if not team:
        raise HTTPException(status_code=404, detail="کد دعوت نامعتبر است")

    # بررسی وجود بازیکن
    player = session.get(Player, join_data.player_id)
    if not player:
        raise HTTPException(status_code=404, detail="بازیکن یافت نشد")

    # بررسی اینکه آیا بازیکن قبلاً در تیم بوده یا خیر
    existing_member = session.get(TeamMember, (team.id, player.id))
    if existing_member:
        raise HTTPException(status_code=400, detail="بازیکن از قبل در این تیم حضور دارد")

    # اضافه کردن بازیکن به عنوان عضو ساده
    new_member = TeamMember(team_id=team.id, player_id=player.id, role="member")
    session.add(new_member)
    session.commit()

    return {"message": f"بازیکن با موفقیت به تیم {team.name} اضافه شد"}


@router.get("/{team_id}/players", response_model=List[Player], status_code=status.HTTP_200_OK)
def get_team_players(team_id: int, session: Session = Depends(get_session)):
    # بررسی وجود تیم
    team = session.get(Team, team_id)
    if not team:
        raise HTTPException(status_code=404, detail="تیم یافت نشد")
    
    # بازگرداندن لیست بازیکنانی که از طریق جدول واسط به این تیم متصل هستند
    return team.players