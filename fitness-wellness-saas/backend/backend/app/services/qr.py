import qrcode


def generate_qr_code(member_id: int):

    qr_data = f"member:{member_id}"

    qr = qrcode.make(qr_data)

    file_path = f"qr_member_{member_id}.png"

    qr.save(file_path)

    return file_path