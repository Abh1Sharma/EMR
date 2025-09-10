"""Initial schema

Revision ID: 001
Revises: 
Create Date: 2025-09-10 12:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '001'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Create enum types
    encounter_status = postgresql.ENUM('triage', 'admitted', 'ld', 'or', 'recovery', 'postpartum', 'discharged', name='encounterstatus')
    encounter_status.create(op.get_bind())
    
    strip_status = postgresql.ENUM('normal', 'atypical', 'abnormal', name='stripstatus')
    strip_status.create(op.get_bind())
    
    delivery_type = postgresql.ENUM('vaginal', 'assisted', 'cs', name='deliverytype')
    delivery_type.create(op.get_bind())
    
    sex = postgresql.ENUM('female', 'male', 'ambiguous', name='sex')
    sex.create(op.get_bind())
    
    user_role = postgresql.ENUM('RN', 'OB', 'CLERK', 'EDUCATOR', 'ADMIN', name='userrole')
    user_role.create(op.get_bind())

    # Create patient table
    op.create_table('patient',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('mrn', sa.String(), nullable=False),
        sa.Column('display_name', sa.String(), nullable=False),
        sa.Column('dob', sa.Date(), nullable=True),
        sa.Column('gp', sa.String(), nullable=True),
        sa.Column('ega_weeks', sa.Integer(), nullable=True),
        sa.Column('ega_days', sa.Integer(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_patient_mrn'), 'patient', ['mrn'], unique=True)

    # Create encounter table
    op.create_table('encounter',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('patient_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('status', encounter_status, nullable=False),
        sa.Column('room', sa.String(), nullable=False),
        sa.Column('attending', sa.String(), nullable=True),
        sa.Column('nurse', sa.String(), nullable=True),
        sa.Column('last_exam_ts', sa.DateTime(timezone=True), nullable=True),
        sa.Column('dilation_cm', sa.Numeric(precision=3, scale=1), nullable=True),
        sa.Column('membranes', sa.String(), nullable=True),
        sa.Column('gbs', sa.String(), nullable=True),
        sa.Column('strip_status', strip_status, nullable=True),
        sa.Column('flags', postgresql.ARRAY(sa.String()), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(['patient_id'], ['patient.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('idx_encounter_status', 'encounter', ['status'])
    op.create_index('idx_encounter_room', 'encounter', ['room'])

    # Create user table
    op.create_table('user',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('email', sa.String(), nullable=False),
        sa.Column('hashed_password', sa.String(), nullable=False),
        sa.Column('display_name', sa.String(), nullable=False),
        sa.Column('role', user_role, nullable=False),
        sa.Column('is_active', sa.Boolean(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_user_email'), 'user', ['email'], unique=True)

    # Create delivery table
    op.create_table('delivery',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('encounter_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('delivery_type', delivery_type, nullable=True),
        sa.Column('cs_stage', sa.String(), nullable=True),
        sa.Column('cs_dilation_cm', sa.Numeric(precision=3, scale=1), nullable=True),
        sa.Column('cs_type', sa.String(), nullable=True),
        sa.Column('induction_methods', postgresql.ARRAY(sa.String()), nullable=True),
        sa.Column('induction_reason', sa.String(), nullable=True),
        sa.Column('augmentation_methods', postgresql.ARRAY(sa.String()), nullable=True),
        sa.Column('fetal_surveillance', postgresql.ARRAY(sa.String()), nullable=True),
        sa.Column('pain_management', postgresql.ARRAY(sa.String()), nullable=True),
        sa.Column('rom_type', sa.String(), nullable=True),
        sa.Column('rom_datetime', sa.DateTime(timezone=True), nullable=True),
        sa.Column('maternal_fever', sa.Boolean(), nullable=True),
        sa.Column('antibiotics_before_birth', sa.Boolean(), nullable=True),
        sa.Column('antibiotics_last_datetime', sa.DateTime(timezone=True), nullable=True),
        sa.Column('vbac_eligible', sa.Boolean(), nullable=True),
        sa.Column('vbac_attempted', sa.Boolean(), nullable=True),
        sa.Column('laceration', sa.String(), nullable=True),
        sa.Column('episiotomy', sa.String(), nullable=True),
        sa.Column('start_labor_ts', sa.DateTime(timezone=True), nullable=True),
        sa.Column('fully_dilated_ts', sa.DateTime(timezone=True), nullable=True),
        sa.Column('pushing_start_ts', sa.DateTime(timezone=True), nullable=True),
        sa.Column('placenta_datetime', sa.DateTime(timezone=True), nullable=True),
        sa.Column('complications', postgresql.ARRAY(sa.String()), nullable=True),
        sa.Column('instruments_count', sa.Integer(), nullable=True),
        sa.Column('needles_count', sa.Integer(), nullable=True),
        sa.Column('sponges_count', sa.Integer(), nullable=True),
        sa.Column('staff_caught_baby', sa.String(), nullable=True),
        sa.Column('other_staff', postgresql.ARRAY(sa.String()), nullable=True),
        sa.Column('completed', sa.Boolean(), nullable=True),
        sa.Column('completed_by', sa.String(), nullable=True),
        sa.Column('completed_ts', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(['encounter_id'], ['encounter.id'], ),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('encounter_id')
    )

    # Create baby table
    op.create_table('baby',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('delivery_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('label', sa.String(), nullable=False),
        sa.Column('sex', sex, nullable=True),
        sa.Column('birth_datetime', sa.DateTime(timezone=True), nullable=True),
        sa.Column('ega_at_delivery_weeks', sa.Integer(), nullable=True),
        sa.Column('ega_at_delivery_days', sa.Integer(), nullable=True),
        sa.Column('weight_g', sa.Integer(), nullable=True),
        sa.Column('length_cm', sa.Numeric(precision=4, scale=1), nullable=True),
        sa.Column('head_circum_cm', sa.Numeric(precision=4, scale=1), nullable=True),
        sa.Column('presentation', sa.String(), nullable=True),
        sa.Column('assisted_delivery', sa.Boolean(), nullable=True),
        sa.Column('shoulder_dystocia', sa.Boolean(), nullable=True),
        sa.Column('dystocia_length_sec', sa.Integer(), nullable=True),
        sa.Column('dystocia_interventions', postgresql.ARRAY(sa.String()), nullable=True),
        sa.Column('dystocia_complications', postgresql.ARRAY(sa.String()), nullable=True),
        sa.Column('apgar_1', sa.Integer(), nullable=True),
        sa.Column('apgar_5', sa.Integer(), nullable=True),
        sa.Column('apgar_10', sa.Integer(), nullable=True),
        sa.Column('resus_steps', postgresql.ARRAY(sa.String()), nullable=True),
        sa.Column('delayed_cord_clamping', sa.Boolean(), nullable=True),
        sa.Column('dcc_duration_min', sa.Integer(), nullable=True),
        sa.Column('cord_gas_taken', sa.Boolean(), nullable=True),
        sa.Column('cord_gas_arterial_pH', sa.Numeric(precision=3, scale=2), nullable=True),
        sa.Column('cord_gas_venous_pH', sa.Numeric(precision=3, scale=2), nullable=True),
        sa.Column('positioned_to_breastfeed', sa.Boolean(), nullable=True),
        sa.Column('skin_to_skin', sa.Boolean(), nullable=True),
        sa.Column('neonatal_complications', postgresql.ARRAY(sa.String()), nullable=True),
        sa.Column('id_bands_verified', sa.Boolean(), nullable=True),
        sa.Column('id_bands_verified_by', sa.String(), nullable=True),
        sa.Column('transfer_to_nicu', sa.Boolean(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(['delivery_id'], ['delivery.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('idx_baby_delivery_label', 'baby', ['delivery_id', 'label'], unique=True)

    # Create audit_event table
    op.create_table('audit_event',
        sa.Column('id', sa.BigInteger(), autoincrement=True, nullable=False),
        sa.Column('user_id', sa.String(), nullable=False),
        sa.Column('action', sa.String(), nullable=False),
        sa.Column('resource_type', sa.String(), nullable=False),
        sa.Column('resource_id', sa.String(), nullable=False),
        sa.Column('payload', postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column('payload_sha256', sa.String(), nullable=False),
        sa.Column('timestamp', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('idx_audit_user_timestamp', 'audit_event', ['user_id', 'timestamp'])
    op.create_index('idx_audit_resource', 'audit_event', ['resource_type', 'resource_id'])


def downgrade() -> None:
    # Drop tables
    op.drop_table('audit_event')
    op.drop_table('baby')
    op.drop_table('delivery')
    op.drop_table('user')
    op.drop_table('encounter')
    op.drop_table('patient')
    
    # Drop enum types
    op.execute('DROP TYPE userrole')
    op.execute('DROP TYPE sex')
    op.execute('DROP TYPE deliverytype')
    op.execute('DROP TYPE stripstatus')
    op.execute('DROP TYPE encounterstatus')