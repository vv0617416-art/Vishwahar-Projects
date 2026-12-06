import os

from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph
from reportlab.lib.styles import getSampleStyleSheet

PDF_FOLDER = "pdf_tickets"

os.makedirs(PDF_FOLDER, exist_ok=True)


def generate_ticket_pdf(ticket):

    filename = f"ticket_{ticket.id}.pdf"

    filepath = os.path.join(
        PDF_FOLDER,
        filename
    )

    doc = SimpleDocTemplate(filepath)

    styles = getSampleStyleSheet()

    story = []

    story.append(
        Paragraph("<b>Event Ticket</b>", styles["Title"])
    )

    story.append(
        Paragraph(f"Ticket ID : {ticket.id}", styles["Normal"])
    )

    story.append(
        Paragraph(f"Booking ID : {ticket.booking_id}", styles["Normal"])
    )

    story.append(
        Paragraph(f"Ticket Type ID : {ticket.ticket_type_id}", styles["Normal"])
    )

    story.append(
        Paragraph(f"QR Code : {ticket.qr_code}", styles["Normal"])
    )

    story.append(
        Paragraph(f"Used : {ticket.is_used}", styles["Normal"])
    )

    doc.build(story)

    return filepath