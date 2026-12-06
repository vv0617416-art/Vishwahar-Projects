from io import BytesIO

from reportlab.lib.units import inch
from reportlab.pdfgen import canvas


def generate_booking_confirmation_pdf(booking):
    buffer = BytesIO()

    pdf = canvas.Canvas(buffer)

    pdf.setTitle("Booking Confirmation")

    pdf.setFont("Helvetica-Bold", 18)
    pdf.drawString(180, 800, "Booking Confirmation")

    pdf.setFont("Helvetica", 12)

    pdf.drawString(50, 750, f"Booking ID : {booking.id}")
    pdf.drawString(50, 725, f"Customer ID : {booking.customer_id}")
    pdf.drawString(50, 700, f"Package ID : {booking.package_id}")
    pdf.drawString(50, 675, f"Travelers : {booking.travelers_count}")
    pdf.drawString(50, 650, f"Total Amount : {booking.total_amount}")
    pdf.drawString(50, 625, f"Booking Status : {booking.booking_status}")
    pdf.drawString(50, 600, f"Payment Status : {booking.payment_status}")

    pdf.line(50, 580, 550, 580)

    pdf.drawString(
        50,
        550,
        "Thank you for booking with us."
    )

    pdf.save()

    buffer.seek(0)

    return buffer


def generate_payment_receipt_pdf(payment):
    buffer = BytesIO()

    pdf = canvas.Canvas(buffer)

    pdf.setTitle("Payment Receipt")

    pdf.setFont("Helvetica-Bold", 18)
    pdf.drawString(200, 800, "Payment Receipt")

    pdf.setFont("Helvetica", 12)

    pdf.drawString(50, 750, f"Payment ID : {payment.id}")
    pdf.drawString(50, 725, f"Booking ID : {payment.booking_id}")
    pdf.drawString(50, 700, f"Stripe ID : {payment.stripe_payment_id}")
    pdf.drawString(50, 675, f"Amount : {payment.amount}")
    pdf.drawString(50, 650, f"Status : {payment.status}")

    pdf.save()

    buffer.seek(0)

    return buffer


def generate_travel_itinerary_pdf(
    booking,
    package
):
    buffer = BytesIO()

    pdf = canvas.Canvas(buffer)

    pdf.setTitle("Travel Itinerary")

    pdf.setFont("Helvetica-Bold", 18)
    pdf.drawString(190, 800, "Travel Itinerary")

    pdf.setFont("Helvetica", 12)

    pdf.drawString(50, 750, f"Package : {package.title}")
    pdf.drawString(50, 725, f"Destination : {package.destination}")
    pdf.drawString(50, 700, f"Duration : {package.duration}")
    pdf.drawString(50, 675, f"Booking ID : {booking.id}")
    pdf.drawString(50, 650, f"Travelers : {booking.travelers_count}")

    pdf.save()

    buffer.seek(0)

    return buffer