import asyncio
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.core.config import settings
from app.core import security
from app.core.database import get_db, SessionLocal
from app.schemas import user as schemas
from app.models import user as models


async def create_user_direct(
    db: AsyncSession,
    username: str,
    email: str,
    password: str
) -> models.User:
    result = await db.execute(select(models.User).filter(
        (models.User.username == username) | (models.User.email == email)
    ))
    if result.scalars().first():
        raise ValueError("User exists")

    hashed = security.get_password_hash(password)
    user = models.User(username=username, email=email,
                       hashed_password=hashed, is_active=True)
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user


async def main():
    async with SessionLocal() as db:
        await create_user_direct(db, "test", "test@test.com", "testpassword")
        print("User created")

if __name__ == "__main__":
    asyncio.run(main())
