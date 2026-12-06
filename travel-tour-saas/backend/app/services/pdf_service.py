from io import BytesIO

from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas




def create_booking_pdf(
    booking_id: int,
    customer_name: str,
    tour_title: str,
    number_of_people: int,
    total_amount: float,
    paid_amount: float,
    remaining_amount: float
):
    buffer = BytesIO()

    pdf = canvas.Canvas(
        buffer,
        pagesize=A4
    )

    width, height = A4

    pdf.setTitle(
        f"Booking Confirmation - {booking_id}"
    )

    # Title
    pdf.setFont(
        "Helvetica-Bold",
        20
    )

    pdf.drawString(
        180,
        height - 80,
        "Booking Confirmation"
    )

    # Booking details
    pdf.setFont(
        "Helvetica",
        12
    )

    y = height - 140

    pdf.drawString(
        60,
        y,
        f"Booking ID: {booking_id}"
    )

    y -= 25

    pdf.drawString(
        60,
        y,
        f"Customer: {customer_name}"
    )

    y -= 25

    pdf.drawString(
        60,
        y,
        f"Tour: {tour_title}"
    )

    y -= 25

    pdf.drawString(
        60,
        y,
        f"Number of People: {number_of_people}"
    )

    y -= 40

    pdf.setFont(
        "Helvetica-Bold",
        13
    )

    pdf.drawString(
        60,
        y,
        "Payment Details"
    )

    pdf.setFont(
        "Helvetica",
        12
    )

    y -= 30

    pdf.drawString(
        60,
        y,
        f"Total Amount: Rs. {total_amount:.2f}"
    )

    y -= 25

    pdf.drawString(
        60,
        y,
        f"Paid Amount: Rs. {paid_amount:.2f}"
    )

    y -= 25

    pdf.drawString(
        60,
        y,
        f"Remaining Amount: Rs. {remaining_amount:.2f}"
    )

    y -= 50

    pdf.drawString(
        60,
        y,
        "Thank you for booking with us."
    )

    pdf.save()

    buffer.seek(0)

    return buffer



def create_itinerary_pdf(
    booking_id: int,
    customer_name: str,
    tour_title: str,
    days: list
):
    buffer = BytesIO()

    pdf = canvas.Canvas(
        buffer,
        pagesize=A4
    )

    width, height = A4

    pdf.setTitle(
        f"Tour Itinerary - {booking_id}"
    )

    # Title
    pdf.setFont(
        "Helvetica-Bold",
        20
    )

    pdf.drawString(
        190,
        height - 80,
        "Tour Itinerary"
    )

    # Booking information
    pdf.setFont(
        "Helvetica",
        12
    )

    y = height - 130

    pdf.drawString(
        60,
        y,
        f"Booking ID: {booking_id}"
    )

    y -= 25

    pdf.drawString(
        60,
        y,
        f"Customer: {customer_name}"
    )

    y -= 25

    pdf.drawString(
        60,
        y,
        f"Tour: {tour_title}"
    )

    y -= 40

    # Days
    for day in days:

        # New page when space is low
        if y < 120:
            pdf.showPage()

            pdf.setFont(
                "Helvetica",
                12
            )

            y = height - 60

        pdf.setFont(
            "Helvetica-Bold",
            14
        )

        pdf.drawString(
            60,
            y,
            f"Day {day['day_number']}: {day['title']}"
        )

        y -= 25

        if day.get("description"):

            pdf.setFont(
                "Helvetica",
                11
            )

            pdf.drawString(
                70,
                y,
                f"Description: {day['description']}"
            )

            y -= 25

        # Activities
        for activity in day.get("activities", []):

            if y < 120:
                pdf.showPage()

                pdf.setFont(
                    "Helvetica",
                    11
                )

                y = height - 60

            pdf.setFont(
                "Helvetica-Bold",
                11
            )

            pdf.drawString(
                80,
                y,
                f"Activity: {activity['activity_name']}"
            )

            y -= 20

            pdf.setFont(
                "Helvetica",
                10
            )

            pdf.drawString(
                80,
                y,
                f"Location: {activity['location']}"
            )

            y -= 18

            pdf.drawString(
                80,
                y,
                f"Start Time: {activity['start_time']}"
            )

            y -= 18

            pdf.drawString(
                80,
                y,
                f"End Time: {activity['end_time']}"
            )

            y -= 18

            if activity.get("description"):

                pdf.drawString(
                    80,
                    y,
                    f"Details: {activity['description']}"
                )

                y -= 22

            y -= 10

        y -= 15

    pdf.save()

    buffer.seek(0)

    return buffer




def create_invoice_pdf(
    booking_id: int,
    customer_name: str,
    tour_title: str,
    number_of_people: int,
    total_amount: float,
    paid_amount: float,
    remaining_amount: float
):
    buffer = BytesIO()

    pdf = canvas.Canvas(
        buffer,
        pagesize=A4
    )

    width, height = A4

    pdf.setTitle(
        f"Invoice - {booking_id}"
    )

    # Title
    pdf.setFont(
        "Helvetica-Bold",
        20
    )

    pdf.drawString(
        250,
        height - 80,
        "INVOICE"
    )

    # Customer details
    pdf.setFont(
        "Helvetica",
        12
    )

    y = height - 140

    pdf.drawString(
        60,
        y,
        f"Booking ID: {booking_id}"
    )

    y -= 25

    pdf.drawString(
        60,
        y,
        f"Customer: {customer_name}"
    )

    y -= 25

    pdf.drawString(
        60,
        y,
        f"Tour: {tour_title}"
    )

    y -= 25

    pdf.drawString(
        60,
        y,
        f"Number of People: {number_of_people}"
    )

    y -= 45

    # Invoice heading
    pdf.setFont(
        "Helvetica-Bold",
        13
    )

    pdf.drawString(
        60,
        y,
        "Payment Details"
    )

    y -= 30

    pdf.setFont(
        "Helvetica",
        12
    )

    pdf.drawString(
        60,
        y,
        f"Total Amount: Rs. {total_amount:.2f}"
    )

    y -= 25

    pdf.drawString(
        60,
        y,
        f"Paid Amount: Rs. {paid_amount:.2f}"
    )

    y -= 25

    pdf.drawString(
        60,
        y,
        f"Remaining Balance: Rs. {remaining_amount:.2f}"
    )

    y -= 50

    pdf.setFont(
        "Helvetica-Bold",
        13
    )

    pdf.drawString(
        60,
        y,
        f"Grand Total: Rs. {total_amount:.2f}"
    )

    y -= 50

    pdf.setFont(
        "Helvetica",
        11
    )

    pdf.drawString(
        60,
        y,
        "Thank you for choosing our travel services."
    )

    pdf.save()

    buffer.seek(0)

    return buffer



def create_voucher_pdf(
    booking_id: int,
    customer_name: str,
    tour_title: str,
    number_of_people: int
):
    buffer = BytesIO()

    pdf = canvas.Canvas(
        buffer,
        pagesize=A4
    )

    width, height = A4

    pdf.setTitle(
        f"Travel Voucher - {booking_id}"
    )

    # Title
    pdf.setFont(
        "Helvetica-Bold",
        20
    )

    pdf.drawString(
        200,
        height - 80,
        "TRAVEL VOUCHER"
    )

    # Booking details
    pdf.setFont(
        "Helvetica",
        12
    )

    y = height - 140

    pdf.drawString(
        60,
        y,
        f"Booking ID: {booking_id}"
    )

    y -= 30

    pdf.drawString(
        60,
        y,
        f"Customer: {customer_name}"
    )

    y -= 30

    pdf.drawString(
        60,
        y,
        f"Tour: {tour_title}"
    )

    y -= 30

    pdf.drawString(
        60,
        y,
        f"Number of People: {number_of_people}"
    )

    y -= 50

    pdf.setFont(
        "Helvetica-Bold",
        13
    )

    pdf.drawString(
        60,
        y,
        "Travel Details"
    )

    y -= 30

    pdf.setFont(
        "Helvetica",
        11
    )

    pdf.drawString(
        60,
        y,
        "This voucher confirms the travel booking."
    )

    y -= 25

    pdf.drawString(
        60,
        y,
        "Please present this voucher when required."
    )

    y -= 50

    pdf.setFont(
        "Helvetica-Bold",
        12
    )

    pdf.drawString(
        60,
        y,
        "Booking Status: Confirmed"
    )

    y -= 60

    pdf.setFont(
        "Helvetica",
        11
    )

    pdf.drawString(
        60,
        y,
        "Thank you for choosing our travel services."
    )

    pdf.save()

    buffer.seek(0)

    return buffer