from io import BytesIO
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import SimpleDocTemplate, Paragraph


def generate_report_pdf(report):
    buffer = BytesIO()

    doc = SimpleDocTemplate(buffer)

    styles = getSampleStyleSheet()

    elements = []

    elements.append(
        Paragraph(
            "<b>Vehicle Service & Garage Report</b>",
            styles["Title"],
        )
    )

    elements.append(
        Paragraph(
            f"Total Vehicles : {report['total_vehicles']}",
            styles["Normal"],
        )
    )

    elements.append(
        Paragraph(
            f"Total Services : {report['total_services']}",
            styles["Normal"],
        )
    )

    elements.append(
        Paragraph(
            f"Completed Services : {report['completed_services']}",
            styles["Normal"],
        )
    )

    elements.append(
        Paragraph(
            f"Pending Services : {report['pending_services']}",
            styles["Normal"],
        )
    )

    elements.append(
        Paragraph(
            f"Total Invoices : {report['total_invoices']}",
            styles["Normal"],
        )
    )

    elements.append(
        Paragraph(
            f"Total Payments : {report['total_payments']}",
            styles["Normal"],
        )
    )

    elements.append(
        Paragraph(
            f"Total Revenue : ₹{report['total_revenue']}",
            styles["Normal"],
        )
    )

    doc.build(elements)

    pdf = buffer.getvalue()

    buffer.close()

    return pdf