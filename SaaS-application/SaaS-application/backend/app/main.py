from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer
from app.core.config import settings
from app.db.database import Base, engine
from app.routes import auth, course, enrollment, subscription, webhook, admin as instructor_routes, lesson

from app.models import user as user_model  
from app.models import course as course_model  
from app.models import enrollment as enrollment_model 
from app.models import subscription as subscription_model  
from app.models import lesson as lesson_model 

# DB tables create
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Course SaaS Platform",
    description="Online Learning SaaS platform",
    version="1.0.0",
    swagger_ui_init_oauth={},
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL, "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routes
app.include_router(auth.router)
app.include_router(course.router)
app.include_router(enrollment.router)
app.include_router(subscription.router)
app.include_router(webhook.router)
app.include_router(lesson.router)
app.include_router(instructor_routes.router)


@app.get("/", tags=["Health"])
def health():
    return {"status":"Course SaaS API Running"}
