from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.auth import router as auth_router
from app.routes.companies import router as company_router
from app.routes.users import router as user_router
from app.routes.policies import router as policy_router

from app.routes.customer_policies import (
    router as customer_policy_router
)

from app.routes.payments import (
    router as payment_router
)

from app.routes.claims import (
    router as claim_router
)

from app.routes.surveys import (
    router as survey_router
)

from app.routes.settlements import (
    router as settlement_router
)

from app.routes.documents import (
    router as document_router
)

from app.routes.agent import (
    router as agent_router
)

from app.routes.agent_documents import (
    router as agent_documents_router
)

from app.services.scheduler import (
    start_scheduler,
    stop_scheduler
)



@asynccontextmanager
async def lifespan(app: FastAPI):


    start_scheduler()

    yield


    stop_scheduler()




app = FastAPI(
    title="Insurance Policy & Claims Management SaaS",
    version="1.0.0",
    lifespan=lifespan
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



app.include_router(
    auth_router
)


app.include_router(
    company_router
)


app.include_router(
    user_router
)

app.include_router(
    policy_router
)


app.include_router(
    customer_policy_router
)


app.include_router(
    payment_router
)


app.include_router(
    claim_router
)


app.include_router(
    survey_router
)

app.include_router(
    settlement_router
)

app.include_router(
    document_router
)


app.include_router(
    agent_router
)


app.include_router(
    agent_documents_router
)



@app.get("/")
def root():

    return {
        "message": "Insurance SaaS API is running"
    }