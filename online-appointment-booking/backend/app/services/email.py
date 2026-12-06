import smtplib
from email.message import EmailMessage

from app.core.config import settings


def send_payment_success_email(
    customer_email: str,
    customer_name: str,
    service_name: str,
    appointment_date: str,
    appointment_time: str,
    appointment_id: int,
    payment_status: str,
):
    message = EmailMessage()

    message["Subject"] = "Appointment Payment Successful"
    message["From"] = settings.SMTP_USERNAME
    message["To"] = customer_email

    message.set_content(
        f"""
Hello {customer_name},

Your appointment payment was successful.

Appointment Details
-------------------
Appointment ID : {appointment_id}
Service        : {service_name}
Date           : {appointment_date}
Time           : {appointment_time}
Payment Status : {payment_status}

Thank you for using our Online Appointment & Service Booking System.

Regards,
Online Appointment & Service Booking System
"""
    )

    with smtplib.SMTP(
        settings.SMTP_HOST,
        settings.SMTP_PORT,
    ) as server:

        server.starttls()

        server.login(
            settings.SMTP_USERNAME,
            settings.SMTP_PASSWORD,
        )

        server.send_message(message)