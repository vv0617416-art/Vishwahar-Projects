import os
import uuid

import barcode
import qrcode

from barcode.writer import ImageWriter


BARCODE_FOLDER = "static/barcodes"
QRCODE_FOLDER = "static/qrcodes"

os.makedirs(BARCODE_FOLDER, exist_ok=True)
os.makedirs(QRCODE_FOLDER, exist_ok=True)


def generate_barcode(sku: str) -> str:

    filename = str(uuid.uuid4())

    barcode_class = barcode.get_barcode_class("code128")

    barcode_image = barcode_class(
        sku,
        writer=ImageWriter()
    )

    path = os.path.join(
        BARCODE_FOLDER,
        filename
    )

    barcode_image.save(path)

    return f"{filename}.png"


def generate_qrcode(sku: str) -> str:

    filename = f"{uuid.uuid4()}.png"

    qr = qrcode.make(sku)

    path = os.path.join(
        QRCODE_FOLDER,
        filename
    )

    qr.save(path)

    return filename