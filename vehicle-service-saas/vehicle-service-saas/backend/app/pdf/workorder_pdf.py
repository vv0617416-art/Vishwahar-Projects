from io import BytesIO

from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import (
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)


def generate_workorder_pdf(work_order, appointment, vehicle, customer):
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

    title = Paragraph("<b>Garage Work Order</b>", styles["Title"])
    elements.append(title)
    elements.append(Spacer(1, 20))

    data = [
        ["Work Order ID", str(work_order.id)],
        ["Customer Name", customer.full_name],
        ["Customer Email", customer.email],
        ["Vehicle Number", vehicle.vehicle_number],
        ["Manufacturer", vehicle.manufacturer],
        ["Model", vehicle.model],
        ["Year", str(vehicle.year)],
        ["Mileage", str(vehicle.mileage)],
        ["Appointment Date", str(appointment.appointment_date)],
        ["Service Type", appointment.service_type],
        ["Appointment Status", appointment.status],
        ["Work Order Status", work_order.status],
        ["Estimated Cost", f"₹ {work_order.estimated_cost}"],
        ["Actual Cost", f"₹ {work_order.actual_cost or 0}"],
        ["Mechanic Notes", work_order.notes or "-"],
    ]

    table = Table(data, colWidths=[170, 280])

    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (0, -1), HexColor("#0F766E")),
                ("TEXTCOLOR", (0, 0), (0, -1), "white"),
                ("BACKGROUND", (1, 0), (1, -1), HexColor("#F8FAFC")),
                ("GRID", (0, 0), (-1, -1), 1, HexColor("#D1D5DB")),
                ("FONTNAME", (0, 0), (-1, -1), "Helvetica"),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
            ]
        )
    )

    elements.append(table)
    elements.append(Spacer(1, 30))

    footer = Paragraph(
        "<b>Authorized Garage Signature</b>",
        styles["Heading2"],
    )

    elements.append(footer)

    doc.build(elements)

    pdf = buffer.getvalue()
    buffer.close()

    return pdf