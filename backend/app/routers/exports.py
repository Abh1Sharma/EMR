from fastapi import APIRouter, Depends, HTTPException, Response, Path
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
import uuid
import io

from ..db import get_db
from ..models import User, Delivery
from ..auth import get_current_user, require_export_access
from ..services.pdf_generator import PDFGenerator
from ..services.born_exporter import BORNExporter

router = APIRouter()


@router.get("/pdf/delivery/{delivery_id}")
async def download_delivery_pdf(
    delivery_id: uuid.UUID = Path(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_export_access)
):
    """Generate and download delivery summary PDF"""
    
    delivery = db.query(Delivery).filter(Delivery.id == delivery_id).first()
    
    if not delivery:
        raise HTTPException(status_code=404, detail="Delivery not found")
    
    # Generate PDF
    pdf_generator = PDFGenerator()
    pdf_bytes = pdf_generator.generate_delivery_summary(delivery, current_user)
    
    # Create filename
    encounter = delivery.encounter
    patient = encounter.patient
    filename = f"Delivery_Summary_{patient.mrn}_{delivery_id}.pdf"
    
    # Return as streaming response
    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )


@router.get("/born/{delivery_id}/csv")
async def download_born_csv(
    delivery_id: uuid.UUID = Path(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_export_access)
):
    """Generate and download BORN CSV export"""
    
    delivery = db.query(Delivery).filter(Delivery.id == delivery_id).first()
    
    if not delivery:
        raise HTTPException(status_code=404, detail="Delivery not found")
    
    # Generate CSV
    born_exporter = BORNExporter()
    csv_content = born_exporter.export_delivery(delivery)
    
    # Create filename
    encounter = delivery.encounter
    patient = encounter.patient
    from datetime import datetime
    timestamp = datetime.now().strftime("%Y%m%d_%H%M")
    filename = f"BORN_Export_{patient.mrn}_{timestamp}.csv"
    
    # Return as streaming response
    return StreamingResponse(
        io.StringIO(csv_content),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )