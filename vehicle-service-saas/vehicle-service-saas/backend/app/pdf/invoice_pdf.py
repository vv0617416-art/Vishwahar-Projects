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


def generate_invoice_pdf(invoice, work_order, vehicle, customer):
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

    title = Paragraph("<b>Garage Service Invoice</b>", styles["Title"])
    elements.append(title)
    elements.append(Spacer(1, 20))

    data = [
    ["Invoice ID", str(invoice.id)],
    ["Customer", customer.full_name],
    ["Customer Email", customer.email],
    ["Vehicle Number", vehicle.vehicle_number],
    ["Manufacturer", vehicle.manufacturer],
    ["Model", vehicle.model],
    ["Year", str(vehicle.year)],
    ["Mileage", str(vehicle.mileage)],
    ["Work Order ID", str(work_order.id)],
    ["Estimated Cost", f"₹ {work_order.estimated_cost}"],
    ["Actual Cost", f"₹ {work_order.actual_cost or 0}"],
    ["Invoice Amount", f"₹ {invoice.total_amount}"],
    ["Payment Status", invoice.payment_status],
]
    table = Table(data, colWidths=[170, 280])

    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (0, -1), HexColor("#2563eb")),
                ("TEXTCOLOR", (0, 0), (0, -1), "white"),
                ("BACKGROUND", (1, 0), (1, -1), HexColor("#f8fafc")),
                ("GRID", (0, 0), (-1, -1), 1, HexColor("#d1d5db")),
                ("FONTNAME", (0, 0), (-1, -1), "Helvetica"),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
            ]
        )
    )

    elements.append(table)
    elements.append(Spacer(1, 30))

    footer = Paragraph(
        "Thank you for choosing our Garage Service.",
        styles["Heading3"],
    )

    elements.append(footer)

    doc.build(elements)

    pdf = buffer.getvalue()
    buffer.close()

    return pdf