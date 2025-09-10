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


class Patient(Base):
    __tablename__ = "patient"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    mrn = Column(String, unique=True, nullable=False, index=True)
    display_name = Column(String, nullable=False)
    dob = Column(Date, nullable=True)
    gp = Column(String, nullable=True)  # e.g., "G2P1"
    ega_weeks = Column(Integer, nullable=True)
    ega_days = Column(Integer, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    encounters = relationship("Encounter", back_populates="patient")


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