import io
from typing import Optional


def parse_pdf(file_bytes: bytes) -> str:
    """PDF 파일에서 텍스트를 추출한다."""
    try:
        import pypdf
        reader = pypdf.PdfReader(io.BytesIO(file_bytes))
        text = ""
        for page in reader.pages:
            text += page.extract_text() or ""
        return text.strip()
    except ImportError:
        raise RuntimeError("pypdf 패키지를 설치하세요: pip install pypdf")


def parse_docx(file_bytes: bytes) -> str:
    """DOCX 파일에서 텍스트를 추출한다."""
    try:
        import docx
        doc = docx.Document(io.BytesIO(file_bytes))
        text = "\n".join([para.text for para in doc.paragraphs])
        return text.strip()
    except ImportError:
        raise RuntimeError("python-docx 패키지를 설치하세요: pip install python-docx")


def parse_file(file_bytes: bytes, filename: str) -> Optional[str]:
    """파일 확장자에 따라 적절한 파서를 호출한다."""
    lower = filename.lower()
    if lower.endswith(".pdf"):
        return parse_pdf(file_bytes)
    elif lower.endswith(".docx"):
        return parse_docx(file_bytes)
    elif lower.endswith(".txt"):
        return file_bytes.decode("utf-8", errors="ignore")
    return None
