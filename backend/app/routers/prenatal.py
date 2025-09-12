from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, Path
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, desc
from datetime import datetime, date, timedelta
import uuid

from ..db import get_db
from ..models import (
    User, Patient, PrenatalVisit, PrenatalVitals, ObstetricAssessment, 
    PrenatalLabs, PrenatalMedications, PrenatalVisitType, RiskLevel, Trimester
)
from ..schemas import (
    PrenatalVisitCreate, PrenatalVisitUpdate, PrenatalVisit, PrenatalVisitSummary,
    PrenatalVitalsCreate, PrenatalVitals, ObstetricAssessmentCreate, ObstetricAssessment,
    PrenatalLabsCreate, PrenatalLabs, PrenatalMedicationsCreate, PrenatalMedications,
    GestationalAgeCalculation, RiskAssessment
)
from ..auth import get_current_user, require_write_access
from ..services.audit import AuditService

router = APIRouter()


def calculate_gestational_age(lmp: date) -> GestationalAgeCalculation:
    """Calculate gestational age from LMP"""
    today = date.today()
    days_since_lmp = (today - lmp).days
    weeks = days_since_lmp // 7
    days = days_since_lmp % 7
    
    # Calculate EDD (280 days from LMP)
    edd = lmp + timedelta(days=280)
    
    # Determine trimester
    if weeks < 14:
        trimester = Trimester.FIRST
    elif weeks < 28:
        trimester = Trimester.SECOND
    else:
        trimester = Trimester.THIRD
    
    weeks_remaining = max(0, 40 - weeks)
    
    return GestationalAgeCalculation(
        lmp=lmp,
        edd=edd,
        ega_weeks=weeks,
        ega_days=days,
        trimester=trimester,
        weeks_remaining=weeks_remaining,
        next_visit_due=None  # Will be calculated based on visit schedule
    )


def assess_risk_level(visit_data: dict, patient_history: dict) -> RiskAssessment:
    """Assess pregnancy risk level based on visit data and patient history"""
    high_risk_factors = []
    risk_score = 0
    
    # Age factors
    if patient_history.get('age', 0) < 18 or patient_history.get('age', 0) > 35:
        high_risk_factors.append("Maternal age risk")
        risk_score += 2
    
    # Medical history
    if patient_history.get('diabetes', False):
        high_risk_factors.append("Diabetes")
        risk_score += 3
    
    if patient_history.get('hypertension', False):
        high_risk_factors.append("Hypertension")
        risk_score += 2
    
    if patient_history.get('previous_cs', False):
        high_risk_factors.append("Previous C-section")
        risk_score += 1
    
    # Current visit factors
    if visit_data.get('blood_pressure_systolic', 0) > 140:
        high_risk_factors.append("Elevated blood pressure")
        risk_score += 2
    
    if visit_data.get('weight_gain', 0) > 2:  # More than 2kg in a week
        high_risk_factors.append("Excessive weight gain")
        risk_score += 1
    
    # Determine risk level
    if risk_score >= 5:
        risk_level = RiskLevel.HIGH
    elif risk_score >= 2:
        risk_level = RiskLevel.MODERATE
    else:
        risk_level = RiskLevel.LOW
    
    recommendations = []
    if risk_level == RiskLevel.HIGH:
        recommendations.extend([
            "Consider high-risk pregnancy consultation",
            "Increased monitoring frequency",
            "Consider genetic counseling"
        ])
    elif risk_level == RiskLevel.MODERATE:
        recommendations.extend([
            "Monitor closely",
            "Consider additional testing"
        ])
    
    return RiskAssessment(
        risk_level=risk_level,
        high_risk_factors=high_risk_factors,
        risk_score=risk_score,
        recommendations=recommendations,
        follow_up_required=risk_level != RiskLevel.LOW,
        specialist_referral=risk_level == RiskLevel.HIGH
    )


@router.post("/visits", response_model=PrenatalVisit)
async def create_prenatal_visit(
    visit_data: PrenatalVisitCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_write_access)
):
    """Create a new prenatal visit"""
    
    # Verify patient exists
    patient = db.query(Patient).filter(Patient.id == visit_data.patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    # Calculate gestational age if LMP is available
    if patient.dob:  # Using DOB as LMP for demo - in real system, LMP would be separate field
        lmp = patient.dob
        ga_calc = calculate_gestational_age(lmp)
        visit_data.gestational_age_weeks = ga_calc.ega_weeks
        visit_data.gestational_age_days = ga_calc.ega_days
    
    # Create visit
    visit = PrenatalVisit(
        patient_id=visit_data.patient_id,
        visit_date=visit_data.visit_date,
        visit_type=visit_data.visit_type,
        provider_id=current_user.id,
        chief_complaint=visit_data.chief_complaint,
        assessment_data=visit_data.assessment_data,
        plan_data=visit_data.plan_data,
        risk_level=visit_data.risk_level,
        gestational_age_weeks=visit_data.gestational_age_weeks,
        gestational_age_days=visit_data.gestational_age_days
    )
    
    db.add(visit)
    db.commit()
    db.refresh(visit)
    
    # Add vitals if provided
    if visit_data.vitals:
        vitals = PrenatalVitals(
            visit_id=visit.id,
            **visit_data.vitals.model_dump()
        )
        db.add(vitals)
    
    # Add obstetric assessment if provided
    if visit_data.obstetric_assessment:
        assessment = ObstetricAssessment(
            visit_id=visit.id,
            **visit_data.obstetric_assessment.model_dump()
        )
        db.add(assessment)
    
    # Add labs if provided
    if visit_data.labs:
        for lab_data in visit_data.labs:
            lab = PrenatalLabs(
                visit_id=visit.id,
                **lab_data.model_dump()
            )
            db.add(lab)
    
    # Add medications if provided
    if visit_data.medications:
        for med_data in visit_data.medications:
            medication = PrenatalMedications(
                visit_id=visit.id,
                **med_data.model_dump()
            )
            db.add(medication)
    
    db.commit()
    db.refresh(visit)
    
    # Log creation
    audit_service = AuditService(db)
    audit_service.log_action(
        user_id=str(current_user.id),
        action="create_prenatal_visit",
        resource_type="prenatal_visit",
        resource_id=str(visit.id),
        payload=visit_data.model_dump()
    )
    
    return visit


@router.get("/visits", response_model=List[PrenatalVisitSummary])
async def get_prenatal_visits(
    patient_id: Optional[uuid.UUID] = Query(None, description="Filter by patient ID"),
    visit_type: Optional[PrenatalVisitType] = Query(None, description="Filter by visit type"),
    start_date: Optional[date] = Query(None, description="Filter by start date"),
    end_date: Optional[date] = Query(None, description="Filter by end date"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get prenatal visits with optional filters"""
    
    query = db.query(PrenatalVisit).join(Patient)
    
    # Apply filters
    if patient_id:
        query = query.filter(PrenatalVisit.patient_id == patient_id)
    
    if visit_type:
        query = query.filter(PrenatalVisit.visit_type == visit_type)
    
    if start_date:
        query = query.filter(PrenatalVisit.visit_date >= start_date)
    
    if end_date:
        query = query.filter(PrenatalVisit.visit_date <= end_date)
    
    # Order by visit date descending
    visits = query.order_by(desc(PrenatalVisit.visit_date)).all()
    
    # Convert to summary format
    visit_summaries = []
    for visit in visits:
        summary = PrenatalVisitSummary(
            id=visit.id,
            patient_id=visit.patient_id,
            visit_date=visit.visit_date,
            visit_type=visit.visit_type,
            chief_complaint=visit.chief_complaint,
            risk_level=visit.risk_level,
            gestational_age_weeks=visit.gestational_age_weeks,
            gestational_age_days=visit.gestational_age_days,
            provider_name=visit.provider.display_name if visit.provider else None
        )
        visit_summaries.append(summary)
    
    return visit_summaries


@router.get("/visits/{visit_id}", response_model=PrenatalVisit)
async def get_prenatal_visit(
    visit_id: uuid.UUID = Path(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a specific prenatal visit with all details"""
    
    visit = db.query(PrenatalVisit).filter(PrenatalVisit.id == visit_id).first()
    if not visit:
        raise HTTPException(status_code=404, detail="Prenatal visit not found")
    
    return visit


@router.patch("/visits/{visit_id}", response_model=PrenatalVisit)
async def update_prenatal_visit(
    visit_id: uuid.UUID = Path(...),
    visit_update: PrenatalVisitUpdate = ...,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_write_access)
):
    """Update a prenatal visit"""
    
    visit = db.query(PrenatalVisit).filter(PrenatalVisit.id == visit_id).first()
    if not visit:
        raise HTTPException(status_code=404, detail="Prenatal visit not found")
    
    # Store old data for audit
    old_data = {
        column.name: getattr(visit, column.name) 
        for column in visit.__table__.columns
        if column.name not in ['id', 'created_at', 'updated_at']
    }
    
    # Update fields
    update_data = visit_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(visit, field, value)
    
    visit.updated_at = datetime.utcnow()
    
    db.commit()
    db.refresh(visit)
    
    # Log update
    audit_service = AuditService(db)
    audit_service.log_action(
        user_id=str(current_user.id),
        action="update_prenatal_visit",
        resource_type="prenatal_visit",
        resource_id=str(visit.id),
        payload={
            "old_data": old_data,
            "new_data": update_data
        }
    )
    
    return visit


@router.post("/visits/{visit_id}/vitals", response_model=PrenatalVitals)
async def add_prenatal_vitals(
    visit_id: uuid.UUID = Path(...),
    vitals_data: PrenatalVitalsCreate = ...,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_write_access)
):
    """Add or update vitals for a prenatal visit"""
    
    visit = db.query(PrenatalVisit).filter(PrenatalVisit.id == visit_id).first()
    if not visit:
        raise HTTPException(status_code=404, detail="Prenatal visit not found")
    
    # Check if vitals already exist for this visit
    existing_vitals = db.query(PrenatalVitals).filter(
        PrenatalVitals.visit_id == visit_id
    ).first()
    
    if existing_vitals:
        # Update existing vitals
        update_data = vitals_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(existing_vitals, field, value)
        db.commit()
        db.refresh(existing_vitals)
        return existing_vitals
    else:
        # Create new vitals
        vitals = PrenatalVitals(
            visit_id=visit_id,
            **vitals_data.model_dump()
        )
        db.add(vitals)
        db.commit()
        db.refresh(vitals)
        return vitals


@router.post("/visits/{visit_id}/assessment", response_model=ObstetricAssessment)
async def add_obstetric_assessment(
    visit_id: uuid.UUID = Path(...),
    assessment_data: ObstetricAssessmentCreate = ...,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_write_access)
):
    """Add or update obstetric assessment for a prenatal visit"""
    
    visit = db.query(PrenatalVisit).filter(PrenatalVisit.id == visit_id).first()
    if not visit:
        raise HTTPException(status_code=404, detail="Prenatal visit not found")
    
    # Check if assessment already exists for this visit
    existing_assessment = db.query(ObstetricAssessment).filter(
        ObstetricAssessment.visit_id == visit_id
    ).first()
    
    if existing_assessment:
        # Update existing assessment
        update_data = assessment_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(existing_assessment, field, value)
        db.commit()
        db.refresh(existing_assessment)
        return existing_assessment
    else:
        # Create new assessment
        assessment = ObstetricAssessment(
            visit_id=visit_id,
            **assessment_data.model_dump()
        )
        db.add(assessment)
        db.commit()
        db.refresh(assessment)
        return assessment


@router.get("/patients/{patient_id}/gestational-age", response_model=GestationalAgeCalculation)
async def calculate_gestational_age_for_patient(
    patient_id: uuid.UUID = Path(...),
    lmp: Optional[date] = Query(None, description="Last Menstrual Period date"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Calculate gestational age for a patient"""
    
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    # Use provided LMP or fallback to patient DOB (for demo purposes)
    if not lmp and patient.dob:
        lmp = patient.dob
    elif not lmp:
        raise HTTPException(status_code=400, detail="LMP date required for gestational age calculation")
    
    return calculate_gestational_age(lmp)


@router.get("/patients/{patient_id}/risk-assessment", response_model=RiskAssessment)
async def assess_patient_risk(
    patient_id: uuid.UUID = Path(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Assess pregnancy risk level for a patient"""
    
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    # Get latest visit data
    latest_visit = db.query(PrenatalVisit).filter(
        PrenatalVisit.patient_id == patient_id
    ).order_by(desc(PrenatalVisit.visit_date)).first()
    
    if not latest_visit:
        raise HTTPException(status_code=404, detail="No prenatal visits found for patient")
    
    # Get patient history (simplified for demo)
    patient_history = {
        'age': 28,  # Would be calculated from DOB
        'diabetes': False,
        'hypertension': False,
        'previous_cs': False
    }
    
    # Get visit data
    visit_data = {
        'blood_pressure_systolic': 120,
        'weight_gain': 1.5
    }
    
    return assess_risk_level(visit_data, patient_history)
