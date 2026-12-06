from datetime import date, timedelta

from app.db.database import SessionLocal

from app.models.customer_policy import CustomerPolicy
from app.models.user import User

from app.services.email_service import send_email


async def send_premium_due_reminders():

    db = SessionLocal()

    try:

        today = date.today()

        reminder_date = today + timedelta(days=7)

        policies = (
            db.query(CustomerPolicy)
            .filter(
                CustomerPolicy.status == "Active",
                CustomerPolicy.expiry_date == reminder_date
            )
            .all()
        )

        for policy in policies:

            customer = (
                db.query(User)
                .filter(
                    User.id == policy.customer_id
                )
                .first()
            )

            if not customer:
                continue

            await send_email(
                recipient=customer.email,
                subject="Premium Due Reminder",
                body=f"""
Hello {customer.full_name},

This is a reminder that your insurance premium is due soon.

Policy Details
--------------

Policy ID: {policy.id}

Premium Due Date:
{policy.expiry_date}

Please make your premium payment before the due date to keep your policy active.

Thank you.

Regards,
Insurance Company
"""
            )

    finally:

        db.close()
        
async def send_policy_renewal_reminders():

    db = SessionLocal()

    try:

        today = date.today()

        renewal_date = today + timedelta(days=30)

        policies = (
            db.query(CustomerPolicy)
            .filter(
                CustomerPolicy.status == "Active",
                CustomerPolicy.expiry_date == renewal_date
            )
            .all()
        )

        for policy in policies:

            customer = (
                db.query(User)
                .filter(
                    User.id == policy.customer_id
                )
                .first()
            )

            if not customer:
                continue

            await send_email(
                recipient=customer.email,
                subject="Insurance Policy Renewal Reminder",
                body=f"""
Hello {customer.full_name},

Your insurance policy is approaching its expiry date.

Policy Details
--------------

Policy ID: {policy.id}

Policy Expiry Date:
{policy.expiry_date}

Your policy will expire in approximately 30 days.

Please renew your insurance policy before the expiry date to continue your coverage without interruption.

Thank you.

Regards,
Insurance Company
"""
            )

    finally:

        db.close()