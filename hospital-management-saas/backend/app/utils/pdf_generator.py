from io import BytesIO

from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
)


def create_pdf(title: str, data: dict):

    buffer = BytesIO()

    doc = SimpleDocTemplate(buffer)

    styles = getSampleStyleSheet()

    elements = []

    elements.append(
        Paragraph(
            f"<b>{title}</b>",
            styles["Title"],
        )
    )

    elements.append(
        Spacer(1, 20)
    )

    for key, value in data.items():

        text = (
            f"<b>{key.replace('_', ' ').title()}:</b> "
            f"{value}"
        )

        elements.append(
            Paragraph(
                text,
                styles["BodyText"],
            )
        )

        elements.append(
            Spacer(1, 10)
        )

    doc.build(elements)

    buffer.seek(0)

    return buffer