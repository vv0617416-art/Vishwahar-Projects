import os

from reportlab.lib.units import inch
from reportlab.pdfgen import canvas


def generate_offer_letter_pdf(
    candidate_name,
    company_name,
    job_title,
    salary,
    joining_date,
):
    folder = "generated_pdfs/offer_letters"

    os.makedirs(folder, exist_ok=True)

    filename = (
        f"{candidate_name.replace(' ', '_')}_offer_letter.pdf"
    )

    filepath = os.path.join(folder, filename)

    pdf = canvas.Canvas(filepath)

    pdf.setFont("Helvetica-Bold", 18)
    pdf.drawString(
        1 * inch,
        10 * inch,
        "OFFER LETTER",
    )

    pdf.setFont("Helvetica", 12)

    pdf.drawString(
        1 * inch,
        9 * inch,
        f"Candidate : {candidate_name}",
    )

    pdf.drawString(
        1 * inch,
        8.5 * inch,
        f"Company : {company_name}",
    )

    pdf.drawString(
        1 * inch,
        8 * inch,
        f"Job Title : {job_title}",
    )

    pdf.drawString(
        1 * inch,
        7.5 * inch,
        f"Salary : {salary}",
    )

    pdf.drawString(
        1 * inch,
        7 * inch,
        f"Joining Date : {joining_date}",
    )

    pdf.drawString(
        1 * inch,
        6 * inch,
        "Congratulations!",
    )

    pdf.save()

    return filepath