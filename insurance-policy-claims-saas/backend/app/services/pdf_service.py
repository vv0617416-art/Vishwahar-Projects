from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas

import os


PDF_FOLDER = "generated_pdfs"

os.makedirs(
    PDF_FOLDER,
    exist_ok=True
)




def generate_policy_certificate(
    customer_name,
    policy_id,
    policy_name,
    category,
    premium_amount,
    coverage_amount,
    start_date,
    expiry_date
):

    file_path = os.path.join(
        PDF_FOLDER,
        f"policy_certificate_{policy_id}.pdf"
    )

    pdf = canvas.Canvas(
        file_path,
        pagesize=A4
    )

    width, height = A4

    pdf.setFont(
        "Helvetica-Bold",
        18
    )

    pdf.drawCentredString(
        width / 2,
        height - 70,
        "INSURANCE POLICY CERTIFICATE"
    )

    pdf.setFont(
        "Helvetica",
        11
    )

    y = height - 130

    details = [
        f"Customer Name: {customer_name}",
        f"Policy ID: {policy_id}",
        f"Policy Name: {policy_name}",
        f"Category: {category}",
        f"Premium Amount: Rs. {premium_amount}",
        f"Coverage Amount: Rs. {coverage_amount}",
        f"Start Date: {start_date}",
        f"Expiry Date: {expiry_date}"
    ]

    for detail in details:

        pdf.drawString(
            70,
            y,
            detail
        )

        y -= 30

    pdf.setFont(
        "Helvetica-Bold",
        11
    )

    pdf.drawString(
        70,
        y - 20,
        "Status: Active"
    )

    pdf.save()

    return file_path




def generate_premium_receipt(
    customer_name,
    payment_id,
    stripe_payment_id,
    policy_id,
    amount,
    payment_date,
    status
):

    file_path = os.path.join(
        PDF_FOLDER,
        f"premium_receipt_{payment_id}.pdf"
    )

    pdf = canvas.Canvas(
        file_path,
        pagesize=A4
    )

    width, height = A4

    pdf.setFont(
        "Helvetica-Bold",
        18
    )

    pdf.drawCentredString(
        width / 2,
        height - 70,
        "PREMIUM PAYMENT RECEIPT"
    )

    pdf.setFont(
        "Helvetica",
        11
    )

    y = height - 130

    details = [
        f"Customer Name: {customer_name}",
        f"Payment ID: {payment_id}",
        f"Stripe Payment ID: {stripe_payment_id}",
        f"Policy ID: {policy_id}",
        f"Amount Paid: Rs. {amount}",
        f"Payment Date: {payment_date}",
        f"Payment Status: {status}"
    ]

    for detail in details:

        pdf.drawString(
            70,
            y,
            detail
        )

        y -= 30

    pdf.setFont(
        "Helvetica-Bold",
        11
    )

    pdf.drawString(
        70,
        y - 20,
        "Payment Successful"
    )

    pdf.save()

    return file_path



def generate_settlement_letter(
    customer_name,
    settlement_id,
    claim_id,
    claim_amount,
    settlement_amount,
    settlement_date,
    claim_status
):

    file_path = os.path.join(
        PDF_FOLDER,
        f"claim_settlement_{settlement_id}.pdf"
    )

    pdf = canvas.Canvas(
        file_path,
        pagesize=A4
    )

    width, height = A4

    pdf.setFont(
        "Helvetica-Bold",
        18
    )

    pdf.drawCentredString(
        width / 2,
        height - 70,
        "CLAIM SETTLEMENT LETTER"
    )

    pdf.setFont(
        "Helvetica",
        11
    )

    y = height - 130

    details = [
        f"Customer Name: {customer_name}",
        f"Settlement ID: {settlement_id}",
        f"Claim ID: {claim_id}",
        f"Claim Amount: Rs. {claim_amount}",
        f"Settlement Amount: Rs. {settlement_amount}",
        f"Settlement Date: {settlement_date}",
        f"Claim Status: {claim_status}"
    ]

    for detail in details:

        pdf.drawString(
            70,
            y,
            detail
        )

        y -= 30

    pdf.setFont(
        "Helvetica-Bold",
        11
    )

    pdf.drawString(
        70,
        y - 20,
        "Settlement Completed Successfully"
    )

    pdf.save()

    return file_path