
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.gateway import router as gateway_router

app = FastAPI(
    title="Subscription Management API Gateway",
    description="Central API Gateway for all six microservices",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(gateway_router)


@app.get("/")
def home():
    return {
        "message": "Subscription Management API Gateway is running",
        "port": 8007
    }
