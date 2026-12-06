import os
import uuid

import qrcode


QR_FOLDER = "qr_codes"

os.makedirs(QR_FOLDER, exist_ok=True)


def generate_qr(ticket_id: int):

    qr_data = f"TICKET-{ticket_id}-{uuid.uuid4()}"

    filename = f"{ticket_id}.png"

    filepath = os.path.join(
        QR_FOLDER,
        filename
    )

    image = qrcode.make(qr_data)

    image.save(filepath)

    return filepath