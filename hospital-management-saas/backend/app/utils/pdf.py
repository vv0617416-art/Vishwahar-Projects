from io import BytesIO

from reportlab.pdfgen import canvas


def generate_invoice_pdf(invoice, patient):

    buffer = BytesIO()

    pdf = canvas.Canvas(buffer)

    pdf.setFont("Helvetica-Bold", 18)
    pdf.drawString(180, 800, "Patient Invoice")

    pdf.setFont("Helvetica", 12)

    pdf.drawString(
        50,
        750,
        f"Patient : {patient.full_name}"
    )

    pdf.drawString(
        50,
        725,
        f"Email : {patient.email}"
    )

    pdf.drawString(
        50,
        700,
        f"Invoice ID : {invoice.id}"
    )

    pdf.drawString(
        50,
        675,
        f"Amount : ₹{invoice.total_amount}"
    )

    pdf.drawString(
        50,
        650,
        f"Payment Status : {invoice.payment_status}"
    )

    pdf.drawString(
        50,
        600,
        "Thank you for choosing our hospital."
    )

    pdf.save()

    buffer.seek(0)

    return buffer


def generate_prescription_pdf(
    prescription,
    patient,
    doctor
):

    buffer = BytesIO()

    pdf = canvas.Canvas(buffer)

    pdf.setFont("Helvetica-Bold", 18)
    pdf.drawString(
        160,
        800,
        "Medical Prescription"
    )

    pdf.setFont("Helvetica", 12)

    pdf.drawString(
        50,
        760,
        f"Patient : {patient.full_name}"
    )

    pdf.drawString(
        50,
        735,
        f"Doctor : {doctor.full_name}"
    )

    pdf.drawString(
        50,
        710,
        f"Medicine : {prescription.medicine_name}"
    )

    pdf.drawString(
        50,
        685,
        f"Dosage : {prescription.dosage}"
    )

    pdf.drawString(
        50,
        660,
        f"Instructions : {prescription.instructions}"
    )

    pdf.drawString(
        50,
        610,
        "Get Well Soon!"
    )

    pdf.save()

    buffer.seek(0)

    return buffer


def generate_medical_report_pdf(
    medical_record,
    patient,
    doctor
):

    buffer = BytesIO()

    pdf = canvas.Canvas(buffer)

    pdf.setFont("Helvetica-Bold", 18)
    pdf.drawString(
        170,
        800,
        "Medical Report"
    )

    pdf.setFont("Helvetica", 12)

    pdf.drawString(
        50,
        760,
        f"Patient : {patient.full_name}"
    )

    pdf.drawString(
        50,
        735,
        f"Doctor : {doctor.full_name}"
    )

    pdf.drawString(
        50,
        710,
        f"Diagnosis : {medical_record.diagnosis}"
    )

    pdf.drawString(
        50,
        685,
        f"Treatment : {medical_record.treatment}"
    )

    pdf.drawString(
        50,
        660,
        f"Notes : {medical_record.notes}"
    )

    pdf.drawString(
        50,
        610,
        "Thank you for choosing our hospital."
    )

    pdf.save()

    buffer.seek(0)

    return buffer


def generate_discharge_summary_pdf(
    medical_record,
    patient,
    doctor
):

    buffer = BytesIO()

    pdf = canvas.Canvas(buffer)

    pdf.setFont("Helvetica-Bold", 18)
    pdf.drawString(
        150,
        800,
        "Discharge Summary"
    )

    pdf.setFont("Helvetica", 12)

    pdf.drawString(
        50,
        760,
        f"Patient : {patient.full_name}"
    )

    pdf.drawString(
        50,
        735,
        f"Doctor : {doctor.full_name}"
    )

    pdf.drawString(
        50,
        710,
        f"Diagnosis : {medical_record.diagnosis}"
    )

    pdf.drawString(
        50,
        685,
        f"Treatment : {medical_record.treatment}"
    )

    pdf.drawString(
        50,
        660,
        f"Notes : {medical_record.notes}"
    )

    pdf.drawString(
        50,
        610,
        "Patient has been discharged successfully."
    )

    pdf.drawString(
        50,
        585,
        "Please follow the prescribed medications."
    )

    pdf.drawString(
        50,
        560,
        "Attend follow-up appointments if advised."
    )

    pdf.save()

    buffer.seek(0)

    return buffer