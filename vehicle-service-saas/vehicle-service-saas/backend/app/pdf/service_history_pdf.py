from io import BytesIO

from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
)


def generate_service_history_pdf(vehicle, appointments):
    buffer = BytesIO()

    doc = SimpleDocTemplate(buffer)

    styles = getSampleStyleSheet()

    elements = []

   

    elements.append(
        Paragraph(
            "Vehicle Service History Report",
            styles["Title"],
        )
    )

    elements.append(Spacer(1, 15))

   

    elements.append(
        Paragraph(
            f"<b>Vehicle Number:</b> {vehicle.vehicle_number}",
            styles["Normal"],
        )
    )

    elements.append(
        Paragraph(
            f"<b>Manufacturer:</b> {vehicle.manufacturer}",
            styles["Normal"],
        )
    )

    elements.append(
        Paragraph(
            f"<b>Model:</b> {vehicle.model}",
            styles["Normal"],
        )
    )

    elements.append(
        Paragraph(
            f"<b>Year:</b> {vehicle.year}",
            styles["Normal"],
        )
    )

    elements.append(
        Paragraph(
            f"<b>Mileage:</b> {vehicle.mileage}",
            styles["Normal"],
        )
    )

    elements.append(Spacer(1, 20))

 

    data = [[
        "Appointment ID",
        "Date",
        "Service",
        "Status",
    ]]

    for appointment in appointments:
        data.append([
            str(appointment.id),
            str(appointment.appointment_date),
            appointment.service_type,
            appointment.status,
        ])

    table = Table(data)

    table.setStyle(
        TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.darkblue),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),

            ("GRID", (0, 0), (-1, -1), 1, colors.black),

            ("BACKGROUND", (0, 1), (-1, -1), colors.beige),

            ("ALIGN", (0, 0), (-1, -1), "CENTER"),

            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),

            ("BOTTOMPADDING", (0, 0), (-1, 0), 10),
        ])
    )

    elements.append(table)

    doc.build(elements)

    pdf = buffer.getvalue()

    buffer.close()

    return pdf