
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.auth import router as auth_router
from routes.customers import router as customers_router
from routes.activities import router as activities_router

app = FastAPI(
    title="CRM API Gateway",
    description="Central gateway for CRM microservices",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register microservice routers.
app.include_router(auth_router)
app.include_router(customers_router)
app.include_router(activities_router)


@app.get("/", tags=["General"])
def root():
    return {
        "message": "CRM API Gateway is running",
    }


@app.get("/health", tags=["General"])
def health_check():
    return {
        "status": "healthy",
        "service": "api_gateway",
    }
