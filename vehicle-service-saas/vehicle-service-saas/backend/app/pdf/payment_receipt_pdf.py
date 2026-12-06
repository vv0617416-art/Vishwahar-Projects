from io import BytesIO
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from reportlab.platypus import (
    SimpleDocTemplate,
    Table,
    TableStyle,
    Paragraph,
    Spacer,
)
from reportlab.lib.styles import getSampleStyleSheet


def generate_payment_receipt_pdf(
    payment,
    invoice,
    customer,
    vehicle,
):
    buffer = BytesIO()

    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=30,
        leftMargin=30,
        topMargin=30,
        bottomMargin=30,
    )

    styles = getSampleStyleSheet()
    elements = []

    elements.append(
        Paragraph(
            "<b>Garage Payment Receipt</b>",
            styles["Title"],
        )
    )

    elements.append(Spacer(1, 20))

    data = [
        ["Receipt ID", str(payment.id)],
        ["Invoice ID", str(invoice.id)],
        ["Customer", customer.full_name],
        ["Vehicle Number", vehicle.vehicle_number],
        ["Amount", f"₹ {payment.amount}"],
        ["Payment Status", payment.status],
        ["Stripe Payment ID", payment.stripe_payment_id],
    ]

    table = Table(data, colWidths=[170, 280])

    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (0, -1), HexColor("#2563eb")),
                ("TEXTCOLOR", (0, 0), (0, -1), "white"),
                ("BACKGROUND", (1, 0), (1, -1), HexColor("#f8fafc")),
                ("GRID", (0, 0), (-1, -1), 1, HexColor("#d1d5db")),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
            ]
        )
    )

    elements.append(table)
    elements.append(Spacer(1, 30))

    elements.append(
        Paragraph(
            "Thank you for your payment.",
            styles["Heading3"],
        )
    )

    doc.build(elements)

    pdf = buffer.getvalue()
    buffer.close()

    return pdf