from sqlmodel import SQLModel, create_engine, Session

# نام فایل دیتابیس ما که در ریشه پروژه ساخته خواهد شد
sqlite_file_name = "volleyball.db"
sqlite_url = f"sqlite:///{sqlite_file_name}"

# تنظیمات اتصال (چون SQLite به صورت پیش‌فرض سینگل‌ترد است، این تنظیم برای FastAPI ضروری است)
connect_args = {"check_same_thread": False}
engine = create_engine(sqlite_url, echo=True, connect_args=connect_args)

# یک تابع کمکی برای ایجاد نشست (Session) با دیتابیس
def get_session():
    with Session(engine) as session:
        yield session