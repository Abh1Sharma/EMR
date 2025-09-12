from sqlalchemy import (
    Column,
    String,
    Integer,
    Boolean,
    DateTime,
    Numeric,
    Text,
    ForeignKey,
    BigInteger,
    Date,
    Enum as SQLEnum,
    ARRAY,
)
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid
import enum
from .db import Base


class EncounterStatus(str, enum.Enum):
    TRIAGE = "triage"
    ADMITTED = "admitted"
    LD = "ld"
    OR = "or"
    RECOVERY = "recovery"
    POSTPARTUM = "postpartum"
    DISCHARGED = "discharged"


class StripStatus(str, enum.Enum):
    NORMAL = "normal"
    ATYPICAL = "atypical"
    ABNORMAL = "abnormal"


class DeliveryType(str, enum.Enum):
    VAGINAL = "vaginal"
    ASSISTED = "assisted"
    CS = "cs"


class Sex(str, enum.Enum):
    FEMALE = "female"
    MALE = "male"
    AMBIGUOUS = "ambiguous"


class UserRole(str, enum.Enum):
    RN = "RN"
    OB = "OB"
    CLERK = "CLERK"
    EDUCATOR = "EDUCATOR"
    ADMIN = "ADMIN"


class PrenatalVisitType(str, enum.Enum):
    INITIAL = "initial"
    ROUTINE = "routine"
    HIGH_RISK = "high_risk"
    CONSULTATION = "consultation"
    EMERGENCY = "emergency"


class RiskLevel(str, enum.Enum):
    LOW = "low"
    MODERATE = "moderate"
    HIGH = "high"


class Trimester(str, enum.Enum):
    FIRST = "first"
    SECOND = "second"
    THIRD = "third"


class Patient(Base):
    __tablename__ = "patient"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    mrn = Column(String, unique=True, nullable=False, index=True)
    display_name = Column(String, nullable=False)
    dob = Column(Date, nullable=True)
    gp = Column(String, nullable=True)  # e.g., "G2P1"
    ega_weeks = Column(Integer, nullable=True)
    ega_days = Column(Integer, nullable=True)
    
    # OPR Part 1 - Maternal Demographics & Medical History
    health_card_number = Column(String, nullable=True)
    phone_number = Column(String, nullable=True)
    email = Column(String, nullable=True)
    address = Column(Text, nullable=True)
    emergency_contact = Column(String, nullable=True)
    emergency_phone = Column(String, nullable=True)
    
    # Obstetric History
    gravida = Column(Integer, nullable=True)
    para = Column(Integer, nullable=True)
    abortions = Column(Integer, nullable=True)
    living_children = Column(Integer, nullable=True)
    previous_pregnancies = Column(JSONB, nullable=True)  # Array of previous pregnancy details
    previous_complications = Column(ARRAY(String), default=[])
    previous_delivery_modes = Column(ARRAY(String), default=[])
    
    # Medical History
    medical_conditions = Column(ARRAY(String), default=[])
    surgical_history = Column(ARRAY(String), default=[])
    allergies = Column(ARRAY(String), default=[])
    current_medications = Column(JSONB, nullable=True)
    
    # Family History
    family_genetic_history = Column(ARRAY(String), default=[])
    family_obstetric_history = Column(ARRAY(String), default=[])
    family_medical_history = Column(ARRAY(String), default=[])
    
    # Social History
    smoking_status = Column(String, nullable=True)  # never, former, current
    smoking_pack_years = Column(Numeric(4, 1), nullable=True)
    alcohol_use = Column(String, nullable=True)  # none, occasional, regular
    drug_use = Column(ARRAY(String), default=[])
    intimate_partner_violence = Column(Boolean, nullable=True)
    support_systems = Column(ARRAY(String), default=[])
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    encounters = relationship("Encounter", back_populates="patient")
    prenatal_visits = relationship("PrenatalVisit", back_populates="patient")


class Encounter(Base):
    __tablename__ = "encounter"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    patient_id = Column(UUID(as_uuid=True), ForeignKey("patient.id"), nullable=False)
    status = Column(SQLEnum(EncounterStatus), nullable=False)
    room = Column(String, nullable=False)
    attending = Column(String, nullable=True)  # MRP
    nurse = Column(String, nullable=True)
    last_exam_ts = Column(DateTime(timezone=True), nullable=True)
    dilation_cm = Column(Numeric(3, 1), nullable=True)
    membranes = Column(String, nullable=True)  # e.g., "SROM 08:21"
    gbs = Column(String, nullable=True)
    strip_status = Column(SQLEnum(StripStatus), nullable=True)
    flags = Column(ARRAY(String), default=[])
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    patient = relationship("Patient", back_populates="encounters")
    delivery = relationship("Delivery", back_populates="encounter", uselist=False)

    # Indexes
    __table_args__ = (
        {"schema": None},
    )


class Delivery(Base):
    __tablename__ = "delivery"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    encounter_id = Column(UUID(as_uuid=True), ForeignKey("encounter.id"), nullable=False, unique=True)
    
    # Delivery type and C-section details
    delivery_type = Column(SQLEnum(DeliveryType), nullable=True)
    cs_stage = Column(String, nullable=True)  # first/second
    cs_dilation_cm = Column(Numeric(3, 1), nullable=True)
    cs_type = Column(String, nullable=True)  # primary/repeat
    
    # Induction/Augmentation
    induction_methods = Column(ARRAY(String), default=[])
    induction_reason = Column(String, nullable=True)
    augmentation_methods = Column(ARRAY(String), default=[])
    
    # Surveillance and pain management
    fetal_surveillance = Column(ARRAY(String), default=[])
    pain_management = Column(ARRAY(String), default=[])
    
    # ROM details
    rom_type = Column(String, nullable=True)  # SROM/AROM/Intact
    rom_datetime = Column(DateTime(timezone=True), nullable=True)
    
    # Maternal condition
    maternal_fever = Column(Boolean, nullable=True)
    antibiotics_before_birth = Column(Boolean, nullable=True)
    antibiotics_last_datetime = Column(DateTime(timezone=True), nullable=True)
    
    # VBAC
    vbac_eligible = Column(Boolean, nullable=True)
    vbac_attempted = Column(Boolean, nullable=True)
    
    # Perineal trauma
    laceration = Column(String, nullable=True)
    episiotomy = Column(String, nullable=True)
    
    # Timing
    start_labor_ts = Column(DateTime(timezone=True), nullable=True)
    fully_dilated_ts = Column(DateTime(timezone=True), nullable=True)
    pushing_start_ts = Column(DateTime(timezone=True), nullable=True)
    placenta_datetime = Column(DateTime(timezone=True), nullable=True)
    
    # Complications and counts
    complications = Column(ARRAY(String), default=[])
    instruments_count = Column(Integer, default=0)
    needles_count = Column(Integer, default=0)
    sponges_count = Column(Integer, default=0)
    
    # Staff
    staff_caught_baby = Column(String, nullable=True)
    other_staff = Column(ARRAY(String), default=[])
    
    # Completion
    completed = Column(Boolean, default=False)
    completed_by = Column(String, nullable=True)
    completed_ts = Column(DateTime(timezone=True), nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    encounter = relationship("Encounter", back_populates="delivery")
    babies = relationship("Baby", back_populates="delivery", cascade="all, delete-orphan")


class Baby(Base):
    __tablename__ = "baby"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    delivery_id = Column(UUID(as_uuid=True), ForeignKey("delivery.id"), nullable=False)
    label = Column(String, nullable=False)  # A/B/C
    
    # Basic info
    sex = Column(SQLEnum(Sex), nullable=True)
    birth_datetime = Column(DateTime(timezone=True), nullable=True)
    ega_at_delivery_weeks = Column(Integer, nullable=True)
    ega_at_delivery_days = Column(Integer, nullable=True)
    
    # Measurements
    weight_g = Column(Integer, nullable=True)
    length_cm = Column(Numeric(4, 1), nullable=True)
    head_circum_cm = Column(Numeric(4, 1), nullable=True)
    presentation = Column(String, nullable=True)
    
    # Delivery details
    assisted_delivery = Column(Boolean, nullable=True)
    
    # Shoulder dystocia
    shoulder_dystocia = Column(Boolean, nullable=True)
    dystocia_length_sec = Column(Integer, nullable=True)
    dystocia_interventions = Column(ARRAY(String), default=[])
    dystocia_complications = Column(ARRAY(String), default=[])
    
    # APGAR scores
    apgar_1 = Column(Integer, nullable=True)
    apgar_5 = Column(Integer, nullable=True)
    apgar_10 = Column(Integer, nullable=True)
    
    # Resuscitation
    resus_steps = Column(ARRAY(String), default=[])
    
    # Cord management
    delayed_cord_clamping = Column(Boolean, nullable=True)
    dcc_duration_min = Column(Integer, nullable=True)
    cord_gas_taken = Column(Boolean, nullable=True)
    cord_gas_arterial_pH = Column(Numeric(3, 2), nullable=True)
    cord_gas_venous_pH = Column(Numeric(3, 2), nullable=True)
    
    # Initial care
    positioned_to_breastfeed = Column(Boolean, nullable=True)
    skin_to_skin = Column(Boolean, nullable=True)
    
    # Complications and transfers
    neonatal_complications = Column(ARRAY(String), default=[])
    id_bands_verified = Column(Boolean, nullable=True)
    id_bands_verified_by = Column(String, nullable=True)
    transfer_to_nicu = Column(Boolean, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    delivery = relationship("Delivery", back_populates="babies")

    # Unique constraint on delivery_id + label
    __table_args__ = (
        {"schema": None},
    )


class User(Base):
    __tablename__ = "user"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String, unique=True, nullable=False, index=True)
    hashed_password = Column(String, nullable=False)
    display_name = Column(String, nullable=False)
    role = Column(SQLEnum(UserRole), nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class AuditEvent(Base):
    __tablename__ = "audit_event"

    id = Column(BigInteger, primary_key=True, autoincrement=True)
    user_id = Column(String, nullable=False)
    action = Column(String, nullable=False)
    resource_type = Column(String, nullable=False)
    resource_id = Column(String, nullable=False)
    payload = Column(JSONB, nullable=False)
    payload_sha256 = Column(String, nullable=False)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())


class CurrentPregnancy(Base):
    __tablename__ = "current_pregnancy"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    patient_id = Column(UUID(as_uuid=True), ForeignKey("patient.id"), nullable=False, unique=True)
    
    # OPR Part 2 - Current Pregnancy
    lmp = Column(Date, nullable=True)  # Last Menstrual Period
    edd = Column(Date, nullable=True)  # Estimated Due Date
    edd_by_ultrasound = Column(Date, nullable=True)  # EDD based on ultrasound
    ultrasound_confirmation_date = Column(Date, nullable=True)
    
    # Blood Group & Rh
    blood_group = Column(String, nullable=True)  # A, B, AB, O
    rh_factor = Column(String, nullable=True)  # positive, negative
    antibody_screen = Column(String, nullable=True)  # positive, negative, pending
    
    # Prenatal Screening
    prenatal_screening_completed = Column(Boolean, default=False)
    screening_type = Column(ARRAY(String), default=[])  # NT, IPS, NIPT, etc.
    screening_results = Column(JSONB, nullable=True)
    
    # Infectious Disease Screen
    hiv_status = Column(String, nullable=True)  # positive, negative, pending
    hep_b_status = Column(String, nullable=True)
    syphilis_status = Column(String, nullable=True)
    rubella_status = Column(String, nullable=True)
    varicella_status = Column(String, nullable=True)
    gbs_status = Column(String, nullable=True)  # Group B Strep
    
    # Current Pregnancy Complications
    gestational_diabetes = Column(Boolean, default=False)
    preeclampsia = Column(Boolean, default=False)
    iugr = Column(Boolean, default=False)  # Intrauterine Growth Restriction
    multiple_pregnancy = Column(Boolean, default=False)
    pregnancy_complications = Column(ARRAY(String), default=[])
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    patient = relationship("Patient")


class PrenatalVisit(Base):
    __tablename__ = "prenatal_visit"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    patient_id = Column(UUID(as_uuid=True), ForeignKey("patient.id"), nullable=False)
    visit_date = Column(Date, nullable=False)
    visit_type = Column(SQLEnum(PrenatalVisitType), nullable=False)
    provider_id = Column(UUID(as_uuid=True), ForeignKey("user.id"), nullable=False)
    provider_discipline = Column(String, nullable=True)  # OB, RN, Midwife
    
    # OPR Part 3 - Ongoing Prenatal Visits
    chief_complaint = Column(Text, nullable=True)
    gestational_age_weeks = Column(Integer, nullable=True)
    gestational_age_days = Column(Integer, nullable=True)
    
    # Education & Counseling
    education_topics = Column(ARRAY(String), default=[])
    counseling_provided = Column(ARRAY(String), default=[])
    birth_plan_discussed = Column(Boolean, default=False)
    breastfeeding_counseling = Column(Boolean, default=False)
    
    # Risk Assessment
    risk_level = Column(SQLEnum(RiskLevel), nullable=True)
    risk_factors = Column(ARRAY(String), default=[])
    risk_assessment_notes = Column(Text, nullable=True)
    
    # Assessment & Plan
    assessment_data = Column(JSONB, nullable=True)
    plan_data = Column(JSONB, nullable=True)
    
    # Provider Signature
    provider_signature = Column(String, nullable=True)
    signature_date = Column(DateTime(timezone=True), nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    patient = relationship("Patient", back_populates="prenatal_visits")
    provider = relationship("User")


class PrenatalVitals(Base):
    __tablename__ = "prenatal_vitals"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    visit_id = Column(UUID(as_uuid=True), ForeignKey("prenatal_visit.id"), nullable=False)
    
    # OPR Part 3 - Maternal Vitals
    blood_pressure_systolic = Column(Integer, nullable=True)
    blood_pressure_diastolic = Column(Integer, nullable=True)
    heart_rate = Column(Integer, nullable=True)  # Maternal heart rate
    weight = Column(Numeric(5, 2), nullable=True)
    weight_gain = Column(Numeric(4, 2), nullable=True)
    total_weight_gain = Column(Numeric(4, 2), nullable=True)
    temperature = Column(Numeric(4, 2), nullable=True)
    respiratory_rate = Column(Integer, nullable=True)
    oxygen_saturation = Column(Integer, nullable=True)
    
    # Urine Dipstick
    urine_protein = Column(String, nullable=True)  # negative, trace, 1+, 2+, 3+
    urine_glucose = Column(String, nullable=True)  # negative, trace, 1+, 2+, 3+
    urine_ketones = Column(String, nullable=True)
    urine_blood = Column(String, nullable=True)
    urine_nitrites = Column(String, nullable=True)
    urine_leukocytes = Column(String, nullable=True)
    
    recorded_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    visit = relationship("PrenatalVisit")


class ObstetricAssessment(Base):
    __tablename__ = "obstetric_assessment"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    visit_id = Column(UUID(as_uuid=True), ForeignKey("prenatal_visit.id"), nullable=False)
    
    # OPR Part 3 - Obstetric Assessment
    fundal_height = Column(Integer, nullable=True)  # cm
    fetal_heart_rate = Column(Integer, nullable=True)  # bpm
    fetal_movements = Column(String, nullable=True)  # present, decreased, absent
    fetal_position = Column(String, nullable=True)  # LOA, ROA, etc.
    fetal_presentation = Column(String, nullable=True)  # cephalic, breech, transverse
    
    # Cervical Exam (if performed)
    cervical_exam = Column(JSONB, nullable=True)
    
    # Symptoms
    contractions = Column(JSONB, nullable=True)
    vaginal_bleeding = Column(JSONB, nullable=True)
    fluid_leakage = Column(JSONB, nullable=True)
    
    recorded_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    visit = relationship("PrenatalVisit")


class PrenatalLabs(Base):
    __tablename__ = "prenatal_labs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    visit_id = Column(UUID(as_uuid=True), ForeignKey("prenatal_visit.id"), nullable=False)
    lab_type = Column(String, nullable=False)
    lab_data = Column(JSONB, nullable=True)
    results = Column(JSONB, nullable=True)
    ordered_date = Column(Date, nullable=True)
    result_date = Column(Date, nullable=True)
    status = Column(String, default="pending")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    visit = relationship("PrenatalVisit")


class PrenatalMedications(Base):
    __tablename__ = "prenatal_medications"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    visit_id = Column(UUID(as_uuid=True), ForeignKey("prenatal_visit.id"), nullable=False)
    medication_name = Column(String, nullable=False)
    dosage = Column(String, nullable=True)
    frequency = Column(String, nullable=True)
    start_date = Column(Date, nullable=True)
    end_date = Column(Date, nullable=True)
    compliance = Column(String, nullable=True)
    side_effects = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    visit = relationship("PrenatalVisit")


class PrenatalImmunizations(Base):
    __tablename__ = "prenatal_immunizations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    visit_id = Column(UUID(as_uuid=True), ForeignKey("prenatal_visit.id"), nullable=False)
    immunization_type = Column(String, nullable=False)  # RhIg, Tdap, Flu, COVID-19
    dose = Column(String, nullable=True)
    lot_number = Column(String, nullable=True)
    administration_date = Column(Date, nullable=True)
    administered_by = Column(String, nullable=True)
    site = Column(String, nullable=True)  # Left arm, Right arm, etc.
    adverse_reactions = Column(Text, nullable=True)
    next_due_date = Column(Date, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    visit = relationship("PrenatalVisit")


class PrenatalUltrasounds(Base):
    __tablename__ = "prenatal_ultrasounds"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    patient_id = Column(UUID(as_uuid=True), ForeignKey("patient.id"), nullable=False)
    ultrasound_date = Column(Date, nullable=False)
    ultrasound_type = Column(String, nullable=False)  # dating, anatomy, growth, etc.
    gestational_age_at_scan = Column(Integer, nullable=True)  # weeks
    edd_by_ultrasound = Column(Date, nullable=True)
    findings = Column(JSONB, nullable=True)
    recommendations = Column(Text, nullable=True)
    performed_by = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    patient = relationship("Patient")