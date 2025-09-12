from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Path, Body
from sqlalchemy.orm import Session
from sqlalchemy import func
import uuid

from ..db import get_db
from ..models import User, Delivery, Encounter, Baby
from ..schemas import (
    DeliveryCreate, 
    DeliveryStartResponse, 
    Delivery as DeliverySchema,
    DeliveryUpdate,
    BabyCreate,
    BabyUpdate,
    Baby as BabySchema,
    CompletionValidationResponse,
    CompletionSuccessResponse
)
from ..auth import get_current_user, require_write_access, require_admin
from ..services.audit import AuditService
from ..services.validation import ValidationService

router = APIRouter()


@router.post("/start", response_model=DeliveryStartResponse)
async def start_delivery(
    delivery_request: DeliveryCreate = Body(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_write_access)
):
    """Start a delivery for an encounter (idempotent)"""
    
    # Check if encounter exists
    encounter = db.query(Encounter).filter(
        Encounter.id == delivery_request.encounter_id
    ).first()
    
    if not encounter:
        raise HTTPException(status_code=404, detail="Encounter not found")
    
    # Check if delivery already exists
    existing_delivery = db.query(Delivery).filter(
        Delivery.encounter_id == delivery_request.encounter_id
    ).first()
    
    if existing_delivery:
        return DeliveryStartResponse(deliveryId=existing_delivery.id)
    
    # Create new delivery
    delivery = Delivery(
        encounter_id=delivery_request.encounter_id,
        # Initialize with defaults
        induction_methods=[],
        augmentation_methods=[],
        fetal_surveillance=[],
        pain_management=[],
        complications=[],
        other_staff=[],
        instruments_count=0,
        needles_count=0,
        sponges_count=0,
        completed=False
    )
    
    db.add(delivery)
    db.commit()
    db.refresh(delivery)
    
    # Log creation
    audit_service = AuditService(db)
    audit_service.log_action(
        user_id=str(current_user.id),
        action="create_delivery",
        resource_type="delivery",
        resource_id=str(delivery.id),
        payload={"encounter_id": str(delivery_request.encounter_id)}
    )
    
    return DeliveryStartResponse(deliveryId=delivery.id)


@router.get("/{delivery_id}", response_model=DeliverySchema)
async def get_delivery(
    delivery_id: uuid.UUID = Path(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get delivery details including babies"""
    
    delivery = db.query(Delivery).filter(Delivery.id == delivery_id).first()
    
    if not delivery:
        raise HTTPException(status_code=404, detail="Delivery not found")
    
    return delivery


@router.patch("/{delivery_id}", response_model=DeliverySchema)
async def update_delivery(
    delivery_id: uuid.UUID = Path(...),
    delivery_update: DeliveryUpdate = Body(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_write_access)
):
    """Update delivery details"""
    
    delivery = db.query(Delivery).filter(Delivery.id == delivery_id).first()
    
    if not delivery:
        raise HTTPException(status_code=404, detail="Delivery not found")
    
    # Check if delivery is completed and user is not admin
    if delivery.completed and current_user.role.value not in ["ADMIN"]:
        raise HTTPException(
            status_code=403, 
            detail="Cannot edit completed delivery. Admin access required."
        )
    
    # Store old data for audit
    old_data = {
        column.name: getattr(delivery, column.name) 
        for column in delivery.__table__.columns
        if column.name not in ['id', 'created_at', 'updated_at']
    }
    
    # Update fields
    update_data = delivery_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(delivery, field, value)
    
    delivery.updated_at = func.now()
    
    db.commit()
    db.refresh(delivery)
    
    # Store new data for audit
    new_data = {
        column.name: getattr(delivery, column.name) 
        for column in delivery.__table__.columns
        if column.name not in ['id', 'created_at', 'updated_at']
    }
    
    # Log update
    audit_service = AuditService(db)
    audit_service.log_delivery_update(
        user_id=str(current_user.id),
        delivery_id=str(delivery.id),
        old_data=old_data,
        new_data=new_data
    )
    
    return delivery


@router.post("/{delivery_id}/baby", response_model=BabySchema)
async def upsert_baby(
    delivery_id: uuid.UUID = Path(...),
    baby_data: BabyCreate = Body(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_write_access)
):
    """Create or update baby by label (A/B/C)"""
    
    delivery = db.query(Delivery).filter(Delivery.id == delivery_id).first()
    
    if not delivery:
        raise HTTPException(status_code=404, detail="Delivery not found")
    
    # Check if delivery is completed and user is not admin
    if delivery.completed and current_user.role.value not in ["ADMIN"]:
        raise HTTPException(
            status_code=403, 
            detail="Cannot edit completed delivery. Admin access required."
        )
    
    # Check for existing baby with same label
    existing_baby = db.query(Baby).filter(
        Baby.delivery_id == delivery_id,
        Baby.label == baby_data.label
    ).first()
    
    if existing_baby:
        # Update existing baby
        old_data = {
            column.name: getattr(existing_baby, column.name) 
            for column in existing_baby.__table__.columns
            if column.name not in ['id', 'created_at', 'updated_at']
        }
        
        update_data = baby_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(existing_baby, field, value)
        
        existing_baby.updated_at = func.now()
        
        db.commit()
        db.refresh(existing_baby)
        
        # Store new data for audit
        new_data = {
            column.name: getattr(existing_baby, column.name) 
            for column in existing_baby.__table__.columns
            if column.name not in ['id', 'created_at', 'updated_at']
        }
        
        # Log update
        audit_service = AuditService(db)
        audit_service.log_baby_update(
            user_id=str(current_user.id),
            baby_id=str(existing_baby.id),
            old_data=old_data,
            new_data=new_data
        )
        
        return existing_baby
    else:
        # Create new baby
        baby = Baby(
            delivery_id=delivery_id,
            **baby_data.model_dump()
        )
        
        db.add(baby)
        db.commit()
        db.refresh(baby)
        
        # Log creation
        audit_service = AuditService(db)
        audit_service.log_action(
            user_id=str(current_user.id),
            action="create_baby",
            resource_type="baby",
            resource_id=str(baby.id),
            payload=baby_data.model_dump()
        )
        
        return baby


@router.post("/{delivery_id}/complete")
async def complete_delivery(
    delivery_id: uuid.UUID = Path(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_write_access)
):
    """Complete delivery with validation"""
    
    delivery = db.query(Delivery).filter(Delivery.id == delivery_id).first()
    
    if not delivery:
        raise HTTPException(status_code=404, detail="Delivery not found")
    
    if delivery.completed:
        raise HTTPException(status_code=400, detail="Delivery already completed")
    
    # Validate delivery
    validation_service = ValidationService()
    validation_result = validation_service.validate_delivery_completion(delivery)
    
    if validation_result.missing:
        raise HTTPException(
            status_code=422, 
            detail=validation_result.model_dump()
        )
    
    # Mark as completed
    delivery.completed = True
    delivery.completed_by = current_user.display_name
    delivery.completed_ts = func.now()
    
    db.commit()
    db.refresh(delivery)
    
    # Log completion
    audit_service = AuditService(db)
    audit_service.log_action(
        user_id=str(current_user.id),
        action="complete_delivery",
        resource_type="delivery",
        resource_id=str(delivery.id),
        payload={
            "completed_by": delivery.completed_by,
            "completed_ts": delivery.completed_ts.isoformat() if delivery.completed_ts else None,
            "warnings": [w.model_dump() for w in validation_result.warnings]
        }
    )
    
    return CompletionSuccessResponse(
        completed=True,
        completed_by=delivery.completed_by,
        completed_ts=delivery.completed_ts
    )