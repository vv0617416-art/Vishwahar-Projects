from io import BytesIO

from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import SimpleDocTemplate, Paragraph


def generate_report(title: str, rows: list[str]):
    buffer = BytesIO()

    doc = SimpleDocTemplate(buffer)

    styles = getSampleStyleSheet()

    elements = []

    elements.append(
        Paragraph(f"<b>{title}</b>", styles["Heading1"])
    )

    elements.append(
        Paragraph("<br/>", styles["Normal"])
    )

    for row in rows:
        elements.append(
            Paragraph(row, styles["BodyText"])
        )

    doc.build(elements)

    buffer.seek(0)

    return buffer