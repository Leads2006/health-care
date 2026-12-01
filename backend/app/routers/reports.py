from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import Response
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.auth.dependencies import get_current_user
from app.services.health_service import get_record_by_id
from app.reports.pdf_generator import generate_health_pdf_report

router = APIRouter(prefix="/health-report", tags=["Reports"])

@router.get("/{record_id}")
def download_pdf_report(
    record_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Dynamically generates and returns a clinical-grade PDF health report
    for the specified health record, verifying patient ownership.
    """
    record = get_record_by_id(db, record_id, current_user.id)
    if not record.analysis:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot generate report: record has not been analyzed yet."
        )

    pdf_buffer = generate_health_pdf_report(current_user, record, record.analysis)
    pdf_bytes = pdf_buffer.getvalue()

    filename = f"Health_Report_Record_{record_id}_{current_user.name.replace(' ', '_')}.pdf"

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'inline; filename="{filename}"',
            "Cache-Control": "no-cache"
        }
    )
