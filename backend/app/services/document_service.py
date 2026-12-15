import fitz
from fastapi import HTTPException, UploadFile

async def extract_pdf_text(file: UploadFile, max_bytes: int) -> tuple[str, str, int]:
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(400, "Only PDF files are supported")
    content = await file.read(max_bytes + 1)
    if len(content) > max_bytes:
        raise HTTPException(413, "PDF exceeds upload size limit")
    if not content.startswith(b"%PDF"):
        raise HTTPException(400, "The uploaded file is not a valid PDF")
    try:
        with fitz.open(stream=content, filetype="pdf") as doc:
            text = "\n".join(page.get_text() for page in doc)
    except Exception as exc:
        raise HTTPException(400, f"Could not read PDF: {exc}")
    if not text.strip():
        raise HTTPException(422, "No selectable text found. Scanned PDFs need OCR, which is not included yet.")
    return file.filename, text[:30000], len(content)
