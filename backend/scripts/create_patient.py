import httpx
import asyncio


async def create_patient(
    base_url: str,
    patient_data: dict,
):
    async with httpx.AsyncClient(base_url=base_url) as client:
        response = await client.post("/api/v1/patients/create", json=patient_data)
        response.raise_for_status()
        return response.json()


async def main():
    base_url = "http://localhost:8000"
    patient_data = {
        "first_name": "John",
        "last_name": "Doe",
        "phone": "123-456-7890"
    }

    patient = await create_patient(base_url, patient_data)
    print("Created patient:", patient)

if __name__ == "__main__":
    asyncio.run(main())
