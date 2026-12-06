from dotenv import load_dotenv

load_dotenv()


from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from apscheduler.schedulers.background import BackgroundScheduler

from app.routes.auth import router as auth_router
from app.routes.organization import router as organization_router
from app.routes.client import router as client_router
from app.routes.campaign import router as campaign_router
from app.routes.campaign_approval import router as approval_router
from app.routes.user import router as user_router
from app.routes.social_account import router as social_account_router
from app.routes.social_post import router as social_post_router
from app.routes.subscription import router as subscription_router
from app.routes.dashboard import router as dashboard_router
from app.routes.analytics import router as analytics_router



from app.services.scheduler import publish_scheduled_posts

from app.routes.instagram_auth import router as instagram_auth_router
from app.routes.buffer import router as buffer_router

app = FastAPI(
    title="Digital Marketing Campaign Management SaaS"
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




app.include_router(auth_router)
app.include_router(organization_router)
app.include_router(client_router)
app.include_router(campaign_router)
app.include_router(approval_router)
app.include_router(user_router)
app.include_router(social_account_router)
app.include_router(social_post_router)
app.include_router(subscription_router)
app.include_router(dashboard_router)
app.include_router(analytics_router)


app.include_router(instagram_auth_router)
app.include_router(buffer_router)


scheduler = BackgroundScheduler()

scheduler.add_job(
    publish_scheduled_posts,
    "interval",
    minutes=1
)

scheduler.start()




@app.get("/")
def home():

    return {
        "message": "Digital Marketing SaaS API is running"
    }