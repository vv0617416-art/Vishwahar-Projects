from io import BytesIO

from reportlab.lib.enums import TA_CENTER
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
)
from reportlab.lib.colors import darkblue


def generate_certificate_pdf(
    student_name: str,
    course_name: str,
    certificate_number: str,
    issued_at: str,
):
    buffer = BytesIO()

    doc = SimpleDocTemplate(buffer)

    styles = getSampleStyleSheet()

    title_style = styles["Heading1"]
    title_style.alignment = TA_CENTER
    title_style.textColor = darkblue

    normal_style = styles["BodyText"]
    normal_style.alignment = TA_CENTER

    elements = []

    elements.append(
        Paragraph(
            "CERTIFICATE OF COMPLETION",
            title_style,
        )
    )

    elements.append(Spacer(1, 20))

    elements.append(
        Paragraph(
            f"This certificate is proudly presented to",
            normal_style,
        )
    )

    elements.append(Spacer(1, 12))

    elements.append(
        Paragraph(
            f"<b>{student_name}</b>",
            styles["Title"],
        )
    )

    elements.append(Spacer(1, 20))

    elements.append(
        Paragraph(
            f"For successfully completing the course",
            normal_style,
        )
    )

    elements.append(Spacer(1, 12))

    elements.append(
        Paragraph(
            f"<b>{course_name}</b>",
            styles["Heading2"],
        )
    )

    elements.append(Spacer(1, 25))

    elements.append(
        Paragraph(
            f"Certificate Number : <b>{certificate_number}</b>",
            normal_style,
        )
    )

    elements.append(
        Paragraph(
            f"Issue Date : <b>{issued_at}</b>",
            normal_style,
        )
    )

    elements.append(Spacer(1, 30))

    elements.append(
        Paragraph(
            "Smart Learning & Examination Management SaaS",
            normal_style,
        )
    )

    doc.build(elements)

    buffer.seek(0)

    return buffer