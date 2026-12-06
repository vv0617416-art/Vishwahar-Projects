
from io import BytesIO

from docx import Document as DocxDocument
from pypdf import PdfReader


def extract_text(file_content: bytes, file_type: str) -> str:
    file_type = file_type.lower().lstrip(".")

    if file_type == "txt":
        return file_content.decode("utf-8-sig")

    if file_type == "pdf":
        reader = PdfReader(BytesIO(file_content))
        return "\n".join(
            page.extract_text() or ""
            for page in reader.pages
        )

    if file_type == "docx":
        document = DocxDocument(BytesIO(file_content))
        return "\n".join(
            paragraph.text
            for paragraph in document.paragraphs
        )

    raise ValueError("Unsupported file type")
