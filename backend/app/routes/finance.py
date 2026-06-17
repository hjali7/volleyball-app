from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from app.database import get_session
from app.models import Event, RSVP, Payment, Player
from app.schemas import EventFinanceSubmit, PaymentStatusUpdate

router = APIRouter(prefix="/finance", tags=["Finance (مدیریت مالی)"])

# ۱. محاسبه و تقسیم دُنگ سالن بین بازیکنانی که وضعیت حضورشان going است
@router.post("/{event_id}/calculate", status_code=status.HTTP_200_OK)
def calculate_dongs(event_id: int, finance_data: EventFinanceSubmit, session: Session = Depends(get_session)):
    event = session.get(Event, event_id)
    if not event:
        raise HTTPException(status_code=404, detail="بازی یافت نشد")
    
    # پیدا کردن بازیکنانی که دکمه «میام» را زده‌اند
    going_members = session.exec(select(RSVP).where(RSVP.event_id == event_id, RSVP.status == "going")).all()
    
    if not going_members:
        raise HTTPException(status_code=400, detail="هیچ بازیکنی برای این بازی اعلام حضور نکرده است")
    
    # محاسبه سهم هر نفر
    dong_amount = finance_data.total_cost / len(going_members)
    
    # حذف محاسبات قبلی این بازی (در صورت وجود) برای جلوگیری از تداخل
    old_payments = session.exec(select(Payment).where(Payment.event_id == event_id)).all()
    for old_p in old_payments:
        session.delete(old_p)
        
    # ثبت دُنگ جدید برای هر بازیکن حاضر
    for member in going_members:
        new_payment = Payment(
            event_id=event_id,
            player_id=member.player_id,
            amount_due=round(dong_amount, -2), # گرد کردن مبلغ
            is_paid=False
        )
        session.add(new_payment)
        
    session.commit()
    return {"message": f"هزینه سالن تقسیم شد. سهم هر نفر: {dong_amount} تومان"}

# ۲. دریافت لیست وضعیت مالی یک بازی (کی داده کی نداده)
@router.get("/{event_id}/status", status_code=status.HTTP_200_OK)
def get_finance_status(event_id: int, session: Session = Depends(get_session)):
    # دریافت اطلاعات پرداخت‌ها به همراه نام بازیکن
    statement = select(Payment, Player).join(Player, Payment.player_id == Player.id).where(Payment.event_id == event_id)
    results = session.exec(statement).all()
    
    return [
        {
            "player_id": player.id,
            "name": player.name,
            "nickname": player.nickname,
            "amount_due": payment.amount_due,
            "is_paid": payment.is_paid
        } for payment, player in results
    ]

# ۳. تغییر وضعیت پرداخت دُنگ یک بازیکن توسط کاپیتان
@router.put("/{event_id}/toggle-paid", status_code=status.HTTP_200_OK)
def toggle_payment_status(event_id: int, update_data: PaymentStatusUpdate, session: Session = Depends(get_session)):
    payment = session.get(Payment, (event_id, update_data.player_id))
    if not payment:
        raise HTTPException(status_code=404, detail="رکورد پرداخت یافت نشد")
        
    payment.is_paid = update_data.is_paid
    session.add(payment)
    session.commit()
    return {"message": "وضعیت پرداخت بازیکن به‌روزرسانی شد"}