import pytest
import pytest_asyncio
import asyncio
from fastapi import status
from fastapi.testclient import TestClient
from httpx import ASGITransport, AsyncClient
from app.main import app
from app.core import database


@pytest_asyncio.fixture(autouse=True)
async def _reset_db():

    from app.core.config import settings
    database.engine = database.create_async_engine(
        settings.DATABASE_URL, echo=False, future=True
    )
    database.SessionLocal = database.async_sessionmaker(
        bind=database.engine, expire_on_commit=False
    )
    yield
    await database.engine.dispose()


@pytest.mark.asyncio
async def test_login_success():
    """A correct username/password should return an access token."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.post("/api/v1/users/login", data={
            "username": "test",
            "password": "testpassword",
        })

    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    (print(data))
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert len(data["access_token"].split(".")) == 3  # JWT has 3 parts


@pytest.mark.asyncio
async def test_login_wrong_credentials():

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.post("/api/v1/users/login", data={
            "username": "doesnotexist",
            "password": "bad",
        })

    assert response.status_code == 401
    assert response.json().get("detail") == "Incorrect username or password"
