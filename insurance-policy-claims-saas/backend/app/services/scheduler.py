from apscheduler.schedulers.asyncio import AsyncIOScheduler

from app.services.reminder_service import (
    send_premium_due_reminders,
    send_policy_renewal_reminders
)


scheduler = AsyncIOScheduler()


def start_scheduler():

    scheduler.add_job(
        send_premium_due_reminders,
        "interval",
        days=1,
        id="premium_due_reminder",
        replace_existing=True
    )

    scheduler.add_job(
        send_policy_renewal_reminders,
        "interval",
        days=1,
        id="policy_renewal_reminder",
        replace_existing=True
    )

    scheduler.start()


def stop_scheduler():

    scheduler.shutdown()