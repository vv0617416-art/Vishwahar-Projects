from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.db.database import Base, engine

from app.models.user import User
from app.models.freelancer import FreelancerProfile
from app.models.skill import Skill
from app.models.freelancer_skill import FreelancerSkill
from app.models.portfolio import Portfolio
from app.models.project import Project
from app.models.project_skill import ProjectSkill
from app.models.project_attachment import ProjectAttachment
from app.models.proposal import Proposal
from app.models.contract import Contract
from app.models.milestone import Milestone
from app.models.payment import Payment
from app.models.deliverable import Deliverable
from app.models.conversation import Conversation
from app.models.message import Message
from app.models.review import Review

from app.routes import admin
from app.routes import client
from app.routes import chat
from app.routes import reviews

from app.routes.auth import router as auth_router
from app.routes.users import router as users_router
from app.routes.freelancer import router as freelancer_router
from app.routes.proposals import router as proposal_router
from app.routes.projects import router as project_router
from app.routes.contracts import router as contract_router
from app.routes.milestones import router as milestone_router
from app.routes.payments import router as payment_router
from app.routes.deliverables import router as deliverable_router


Base.metadata.create_all(bind=engine)

app = FastAPI()


# CORS Middleware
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


# Routers
app.include_router(auth_router)
app.include_router(users_router)
app.include_router(freelancer_router)
app.include_router(proposal_router)
app.include_router(project_router)
app.include_router(contract_router)
app.include_router(milestone_router)
app.include_router(payment_router)
app.include_router(deliverable_router)
app.include_router(admin.router)
app.include_router(client.router)
app.include_router(chat.router)
app.include_router(reviews.router)


@app.get("/")
def home():
    return {
        "message": "Freelancer SaaS Backend Running"
    }