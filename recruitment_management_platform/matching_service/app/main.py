from fastapi import FastAPI

from app.routes.matching import router as matching_router

app = FastAPI(
    title="Matching Service",
    description="Compare candidate skills with job requirements",
    version="1.0.0",
)

app.include_router(matching_router)


@app.get("/health")
def health_check():
    return {"status": "healthy"}