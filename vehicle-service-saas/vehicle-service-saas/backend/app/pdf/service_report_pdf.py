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


def generate_service_report_pdf(
    vehicle,
    customer,
    appointment,
    work_order,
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

    title = Paragraph(
        "<b>Vehicle Service Report</b>",
        styles["Title"],
    )

    elements.append(title)
    elements.append(Spacer(1, 20))

    data = [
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
        ["Technician Notes", work_order.notes or "-"],
    ]

    table = Table(data, colWidths=[170, 280])

    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (0, -1), HexColor("#7C3AED")),
                ("TEXTCOLOR", (0, 0), (0, -1), "white"),
                ("BACKGROUND", (1, 0), (1, -1), HexColor("#F8FAFC")),
                ("GRID", (0, 0), (-1, -1), 1, HexColor("#D1D5DB")),
                ("FONTNAME", (0, 0), (-1, -1), "Helvetica"),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
            ]
        )
    )

    elements.append(table)
    elements.append(Spacer(1, 25))

    recommendations = Paragraph(
        """
        <b>Service Recommendations</b><br/><br/>
        • Check engine oil regularly.<br/>
        • Inspect tyre pressure every month.<br/>
        • Check brake condition before long trips.<br/>
        • Follow the recommended service schedule.<br/>
        """,
        styles["BodyText"],
    )

    elements.append(recommendations)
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