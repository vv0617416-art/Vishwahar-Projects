from email.message import EmailMessage

import aiosmtplib

from app.core.config import settings




async def send_email(
    to_email: str,
    subject: str,
    body: str,
):
    message = EmailMessage()

    message["From"] = settings.SMTP_FROM
    message["To"] = to_email
    message["Subject"] = subject

    message.set_content(body)

    await aiosmtplib.send(
        message,
        hostname=settings.SMTP_HOST,
        port=settings.SMTP_PORT,
        username=settings.SMTP_USERNAME,
        password=settings.SMTP_PASSWORD,
        start_tls=True,
    )




async def send_payment_success_email(
    to_email: str,
    customer_name: str,
    amount: float,
):
    subject = "Payment Successful"

    body = f"""
Hello {customer_name},

Your payment of ₹{amount:.2f} has been received successfully.

Thank you for choosing our Smart Warehouse platform.

Regards,
Smart Warehouse Team
"""

    await send_email(
        to_email=to_email,
        subject=subject,
        body=body,
    )




async def send_purchase_order_email(
    to_email: str,
    supplier_name: str,
):
    subject = "New Purchase Order"

    body = f"""
Hello {supplier_name},

A new Purchase Order has been created for you.

Please login to the Smart Warehouse System to view the order details.

Regards,
Smart Warehouse Team
"""

    await send_email(
        to_email=to_email,
        subject=subject,
        body=body,
    )




async def send_low_stock_email(
    to_email: str,
    product_name: str,
    quantity: int,
):
    subject = "Low Stock Alert"

    body = f"""
Hello,

The product "{product_name}" is running low in stock.

Current Quantity: {quantity}

Please restock the item as soon as possible.

Regards,
Smart Warehouse Team
"""

    await send_email(
        to_email=to_email,
        subject=subject,
        body=body,
    )




async def send_stock_transfer_email(
    to_email: str,
    warehouse_name: str,
):
    subject = "Stock Transfer Completed"

    body = f"""
Hello,

Stock transfer has been completed successfully.

Destination Warehouse:
{warehouse_name}

Regards,
Smart Warehouse Team
"""

    await send_email(
        to_email=to_email,
        subject=subject,
        body=body,
    )
