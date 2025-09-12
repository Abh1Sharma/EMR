from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List, Any
from datetime import datetime
from decimal import Decimal
import uuid
from .models import EncounterStatus, StripStatus, DeliveryType, Sex, UserRole, PrenatalVisitType, RiskLevel, Trimester


# Base schemas
class BaseSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# User schemas
class UserBase(BaseSchema):
    email: str
    display_name: str
    role: UserRole


class UserCreate(UserBase):
    password: str


class User(UserBase):
    id: uuid.UUID
    is_active: bool
    created_at: datetime


class UserLogin(BaseModel):
    email: str
    password: str


class Token(BaseModel):
    token: str
    role: UserRole
    display_name: str
    exp: datetime


class TokenData(BaseModel):
    email: Optional[str] = None


# Patient schemas
class PatientBase(BaseSchema):
    mrn: str
    display_name: str
    dob: Optional[datetime] = None
    gp: Optional[str] = None
    ega_weeks: Optional[int] = None
    ega_days: Optional[int] = None


class PatientCreate(PatientBase):
    pass


class Patient(PatientBase):
    id: uuid.UUID
    created_at: datetime


# Board Card schema
class BoardCard(BaseSchema):
    encounter_id: uuid.UUID = Field(alias="encounterId")
    patient_id: uuid.UUID = Field(alias="patientId")
    mrn: str
    display_name: str = Field(alias="displayName")
    room: str
    status: EncounterStatus
    gp: Optional[str] = None
    ega_weeks: Optional[int] = Field(default=None, alias="egaWeeks")
    ega_days: Optional[int] = Field(default=None, alias="egaDays")
    dilation_cm: Optional[Decimal] = Field(default=None, alias="dilationCm")
    last_exam: Optional[datetime] = Field(default=None, alias="lastExam")
    membranes: Optional[str] = None
    mrp: Optional[str] = None
    nurse: Optional[str] = None
    gbs: Optional[str] = None
    strip_status: Optional[StripStatus] = Field(default=None, alias="stripStatus")
    flags: List[str] = Field(default_factory=list)


# Encounter schemas
class EncounterBase(BaseSchema):
    status: EncounterStatus
    room: str
    attending: Optional[str] = None
    nurse: Optional[str] = None
    last_exam_ts: Optional[datetime] = None
    dilation_cm: Optional[Decimal] = None
    membranes: Optional[str] = None
    gbs: Optional[str] = None
    strip_status: Optional[StripStatus] = None
    flags: List[str] = Field(default_factory=list)


class EncounterCreate(EncounterBase):
    patient_id: uuid.UUID


class Encounter(EncounterBase):
    id: uuid.UUID
    patient_id: uuid.UUID
    created_at: datetime
    updated_at: Optional[datetime] = None


class TransferRequest(BaseModel):
    encounter_id: uuid.UUID = Field(alias="encounterId")
    to_status: EncounterStatus = Field(alias="toStatus")
    room: Optional[str] = None


# Baby schemas
class BabyBase(BaseSchema):
    label: str
    sex: Optional[Sex] = None
    birth_datetime: Optional[datetime] = None
    ega_at_delivery_weeks: Optional[int] = None
    ega_at_delivery_days: Optional[int] = None
    weight_g: Optional[int] = None
    length_cm: Optional[Decimal] = None
    head_circum_cm: Optional[Decimal] = None
    presentation: Optional[str] = None
    assisted_delivery: Optional[bool] = None
    shoulder_dystocia: Optional[bool] = None
    dystocia_length_sec: Optional[int] = None
    dystocia_interventions: List[str] = Field(default_factory=list)
    dystocia_complications: List[str] = Field(default_factory=list)
    apgar_1: Optional[int] = None
    apgar_5: Optional[int] = None
    apgar_10: Optional[int] = None
    resus_steps: List[str] = Field(default_factory=list)
    delayed_cord_clamping: Optional[bool] = None
    dcc_duration_min: Optional[int] = None
    cord_gas_taken: Optional[bool] = None
    cord_gas_arterial_pH: Optional[Decimal] = None
    cord_gas_venous_pH: Optional[Decimal] = None
    positioned_to_breastfeed: Optional[bool] = None
    skin_to_skin: Optional[bool] = None
    neonatal_complications: List[str] = Field(default_factory=list)
    id_bands_verified: Optional[bool] = None
    id_bands_verified_by: Optional[str] = None
    transfer_to_nicu: Optional[bool] = None


class BabyCreate(BabyBase):
    pass


class BabyUpdate(BabyBase):
    pass


class Baby(BabyBase):
    id: uuid.UUID
    delivery_id: uuid.UUID
    created_at: datetime
    updated_at: Optional[datetime] = None


# Delivery schemas
class DeliveryBase(BaseSchema):
    delivery_type: Optional[DeliveryType] = None
    cs_stage: Optional[str] = None
    cs_dilation_cm: Optional[Decimal] = None
    cs_type: Optional[str] = None
    induction_methods: List[str] = Field(default_factory=list)
    induction_reason: Optional[str] = None
    augmentation_methods: List[str] = Field(default_factory=list)
    fetal_surveillance: List[str] = Field(default_factory=list)
    pain_management: List[str] = Field(default_factory=list)
    rom_type: Optional[str] = None
    rom_datetime: Optional[datetime] = None
    maternal_fever: Optional[bool] = None
    antibiotics_before_birth: Optional[bool] = None
    antibiotics_last_datetime: Optional[datetime] = None
    vbac_eligible: Optional[bool] = None
    vbac_attempted: Optional[bool] = None
    laceration: Optional[str] = None
    episiotomy: Optional[str] = None
    start_labor_ts: Optional[datetime] = None
    fully_dilated_ts: Optional[datetime] = None
    pushing_start_ts: Optional[datetime] = None
    placenta_datetime: Optional[datetime] = None
    complications: List[str] = Field(default_factory=list)
    instruments_count: int = 0
    needles_count: int = 0
    sponges_count: int = 0
    staff_caught_baby: Optional[str] = None
    other_staff: List[str] = Field(default_factory=list)


class DeliveryCreate(BaseModel):
    encounter_id: uuid.UUID = Field(alias="encounterId")


class DeliveryUpdate(DeliveryBase):
    pass


class Delivery(DeliveryBase):
    id: uuid.UUID
    encounter_id: uuid.UUID
    babies: List[Baby] = Field(default_factory=list)
    completed: bool = False
    completed_by: Optional[str] = None
    completed_ts: Optional[datetime] = None
    created_at: datetime
    updated_at: Optional[datetime] = None


class DeliveryStartResponse(BaseModel):
    delivery_id: uuid.UUID = Field(alias="deliveryId")


# Validation schemas
class ValidationError(BaseModel):
    path: str
    because: str


class ValidationWarning(BaseModel):
    path: str
    message: str


class CompletionValidationResponse(BaseModel):
    missing: List[ValidationError] = Field(default_factory=list)
    warnings: List[ValidationWarning] = Field(default_factory=list)


class CompletionSuccessResponse(BaseModel):
    completed: bool = True
    completed_by: str
    completed_ts: datetime


# Error schemas
class ErrorResponse(BaseModel):
    error: str
    details: Optional[Any] = None


# Audit schemas
class AuditEventCreate(BaseModel):
    user_id: str
    action: str
    resource_type: str
    resource_id: str
    payload: dict


class AuditEvent(BaseModel):
    id: int
    user_id: str
    action: str
    resource_type: str
    resource_id: str
    payload: dict
    payload_sha256: str
    timestamp: datetime

    model_config = ConfigDict(from_attributes=True)


# Prenatal Care Schemas
class PrenatalVitalsCreate(BaseModel):
    blood_pressure_systolic: Optional[int] = None
    blood_pressure_diastolic: Optional[int] = None
    weight: Optional[Decimal] = None
    weight_gain: Optional[Decimal] = None
    total_weight_gain: Optional[Decimal] = None
    temperature: Optional[Decimal] = None
    pulse: Optional[int] = None
    respiratory_rate: Optional[int] = None
    oxygen_saturation: Optional[int] = None


class PrenatalVitals(PrenatalVitalsCreate):
    id: uuid.UUID
    visit_id: uuid.UUID
    recorded_at: datetime


class ObstetricAssessmentCreate(BaseModel):
    fundal_height: Optional[int] = None
    fetal_heart_rate: Optional[int] = None
    fetal_position: Optional[str] = None
    fetal_presentation: Optional[str] = None
    cervical_exam: Optional[dict] = None
    contractions: Optional[dict] = None
    vaginal_bleeding: Optional[dict] = None
    fluid_leakage: Optional[dict] = None


class ObstetricAssessment(ObstetricAssessmentCreate):
    id: uuid.UUID
    visit_id: uuid.UUID
    recorded_at: datetime


class PrenatalLabsCreate(BaseModel):
    lab_type: str
    lab_data: Optional[dict] = None
    results: Optional[dict] = None
    ordered_date: Optional[datetime] = None
    result_date: Optional[datetime] = None
    status: str = "pending"


class PrenatalLabs(PrenatalLabsCreate):
    id: uuid.UUID
    visit_id: uuid.UUID
    created_at: datetime


class PrenatalMedicationsCreate(BaseModel):
    medication_name: str
    dosage: Optional[str] = None
    frequency: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    compliance: Optional[str] = None
    side_effects: Optional[str] = None


class PrenatalMedications(PrenatalMedicationsCreate):
    id: uuid.UUID
    visit_id: uuid.UUID
    created_at: datetime


class PrenatalVisitCreate(BaseModel):
    patient_id: uuid.UUID
    visit_date: datetime
    visit_type: PrenatalVisitType
    chief_complaint: Optional[str] = None
    assessment_data: Optional[dict] = None
    plan_data: Optional[dict] = None
    risk_level: Optional[RiskLevel] = None
    gestational_age_weeks: Optional[int] = None
    gestational_age_days: Optional[int] = None
    vitals: Optional[PrenatalVitalsCreate] = None
    obstetric_assessment: Optional[ObstetricAssessmentCreate] = None
    labs: Optional[List[PrenatalLabsCreate]] = None
    medications: Optional[List[PrenatalMedicationsCreate]] = None


class PrenatalVisitUpdate(BaseModel):
    chief_complaint: Optional[str] = None
    assessment_data: Optional[dict] = None
    plan_data: Optional[dict] = None
    risk_level: Optional[RiskLevel] = None
    gestational_age_weeks: Optional[int] = None
    gestational_age_days: Optional[int] = None


class PrenatalVisit(PrenatalVisitCreate):
    id: uuid.UUID
    provider_id: uuid.UUID
    created_at: datetime
    updated_at: Optional[datetime] = None
    vitals: Optional[PrenatalVitals] = None
    obstetric_assessment: Optional[ObstetricAssessment] = None
    labs: Optional[List[PrenatalLabs]] = None
    medications: Optional[List[PrenatalMedications]] = None


class PrenatalVisitSummary(BaseModel):
    id: uuid.UUID
    patient_id: uuid.UUID
    visit_date: datetime
    visit_type: PrenatalVisitType
    chief_complaint: Optional[str] = None
    risk_level: Optional[RiskLevel] = None
    gestational_age_weeks: Optional[int] = None
    gestational_age_days: Optional[int] = None
    provider_name: Optional[str] = None


class GestationalAgeCalculation(BaseModel):
    lmp: datetime
    edd: datetime
    ega_weeks: int
    ega_days: int
    trimester: Trimester
    weeks_remaining: int
    next_visit_due: Optional[datetime] = None


class RiskAssessment(BaseModel):
    risk_level: RiskLevel
    high_risk_factors: List[str]
    risk_score: int
    recommendations: List[str]
    follow_up_required: bool
    specialist_referral: bool