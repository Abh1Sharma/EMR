from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from ..db import get_db
from ..models import Patient, Encounter, User, EncounterStatus
from ..schemas import BoardCard, TransferRequest, ErrorResponse
from ..auth import get_current_user, require_write_access
from ..services.transfer import TransferService
from ..services.audit import AuditService

router = APIRouter()


@router.get("/board", response_model=List[BoardCard])
async def get_board(
    status: Optional[EncounterStatus] = Query(None, description="Filter by encounter status"),
    search: Optional[str] = Query(None, description="Search by MRN or patient name"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get unit board with all patient cards"""
    
    query = db.query(Encounter).join(Patient)
    
    # Apply status filter
    if status:
        query = query.filter(Encounter.status == status)
    
    # Apply search filter
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            or_(
                Patient.mrn.ilike(search_term),
                Patient.display_name.ilike(search_term)
            )
        )
    
    # Order by status (column order) then room
    status_order = {
        EncounterStatus.TRIAGE: 1,
        EncounterStatus.ADMITTED: 2,
        EncounterStatus.LD: 3,
        EncounterStatus.OR: 4,
        EncounterStatus.RECOVERY: 5,
        EncounterStatus.POSTPARTUM: 6,
        EncounterStatus.DISCHARGED: 7,
    }
    
    encounters = query.all()
    
    # Convert to board cards
    board_cards = []
    for encounter in encounters:
        card = BoardCard(
            encounterId=encounter.id,
            patientId=encounter.patient_id,
            mrn=encounter.patient.mrn,
            displayName=encounter.patient.display_name,
            room=encounter.room,
            status=encounter.status,
            gp=encounter.patient.gp,
            egaWeeks=encounter.patient.ega_weeks,
            egaDays=encounter.patient.ega_days,
            dilationCm=encounter.dilation_cm,
            lastExam=encounter.last_exam_ts,
            membranes=encounter.membranes,
            mrp=encounter.attending,
            nurse=encounter.nurse,
            gbs=encounter.gbs,
            stripStatus=encounter.strip_status,
            flags=encounter.flags or []
        )
        board_cards.append(card)
    
    # Sort by status order then room
    board_cards.sort(key=lambda x: (status_order.get(x.status, 999), x.room))
    
    return board_cards


@router.post("/transfer", response_model=BoardCard)
async def transfer_patient(
    transfer_request: TransferRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_write_access)
):
    """Transfer a patient to a new status/room"""
    
    transfer_service = TransferService(db)
    audit_service = AuditService(db)
    
    try:
        # Perform the transfer
        encounter = transfer_service.transfer_patient(
            encounter_id=transfer_request.encounter_id,
            to_status=transfer_request.to_status,
            room=transfer_request.room,
            user_id=str(current_user.id)
        )
        
        # Log the transfer
        audit_service.log_action(
            user_id=str(current_user.id),
            action="transfer",
            resource_type="encounter",
            resource_id=str(encounter.id),
            payload={
                "from_status": encounter.status.value,
                "to_status": transfer_request.to_status.value,
                "room": transfer_request.room,
                "encounter_id": str(transfer_request.encounter_id)
            }
        )
        
        # Return updated board card
        return BoardCard(
            encounterId=encounter.id,
            patientId=encounter.patient_id,
            mrn=encounter.patient.mrn,
            displayName=encounter.patient.display_name,
            room=encounter.room,
            status=encounter.status,
            gp=encounter.patient.gp,
            egaWeeks=encounter.patient.ega_weeks,
            egaDays=encounter.patient.ega_days,
            dilationCm=encounter.dilation_cm,
            lastExam=encounter.last_exam_ts,
            membranes=encounter.membranes,
            mrp=encounter.attending,
            nurse=encounter.nurse,
            gbs=encounter.gbs,
            stripStatus=encounter.strip_status,
            flags=encounter.flags or []
        )
        
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=404, detail="Encounter not found")