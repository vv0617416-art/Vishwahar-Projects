from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.candidate_profile import router as candidate_profile_router
from app.routes.auth import router as auth_router
from app.routes.organization import router as organization_router
from app.routes.job import router as job_router
from app.routes.job_application import router as job_application_router
from app.routes.interview import router as interview_router
from app.routes.offer_letter import router as offer_letter_router
from app.routes.subscription import router as subscription_router
from app.routes.payment import router as payment_router
from app.routes.analytics import router as analytics_router


app = FastAPI(
    title="HR Recruitment & Applicant Tracking SaaS API",
    version="1.0.0",
)




origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)




app.include_router(auth_router)
app.include_router(organization_router)
app.include_router(job_router)
app.include_router(candidate_profile_router)
app.include_router(job_application_router)
app.include_router(interview_router)
app.include_router(offer_letter_router)
app.include_router(subscription_router)
app.include_router(payment_router)
app.include_router(analytics_router)



@app.get("/")
def root():
    return {
        "message": "Welcome to HR Recruitment SaaS API"
    }




@app.get("/health")
def health():
    return {
        "status": "Healthy"
    }