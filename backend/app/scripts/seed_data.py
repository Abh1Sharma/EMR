#!/usr/bin/env python3
"""
Seed script to populate the database with demo data
"""
import json
import uuid
from datetime import datetime, timedelta
from pathlib import Path
from sqlalchemy.orm import sessionmaker
from sqlalchemy import create_engine

from app.models import User, Patient, Encounter, UserRole, EncounterStatus, StripStatus
from app.auth import get_password_hash
from app.settings import settings

# Create engine and session
engine = create_engine(settings.database_url)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def seed_users():
    """Create demo users for each role"""
    db = SessionLocal()
    
    demo_users = [
        {
            "email": "rn@test.com",
            "password": "rn123",
            "display_name": "RN Demo User",
            "role": UserRole.RN
        },
        {
            "email": "ob@test.com", 
            "password": "ob123",
            "display_name": "Dr. OB Demo",
            "role": UserRole.OB
        },
        {
            "email": "clerk@test.com",
            "password": "clerk123", 
            "display_name": "Clerk Demo User",
            "role": UserRole.CLERK
        },
        {
            "email": "educator@test.com",
            "password": "edu123",
            "display_name": "Educator Demo User", 
            "role": UserRole.EDUCATOR
        },
        {
            "email": "admin@test.com",
            "password": "admin123",
            "display_name": "Admin Demo User",
            "role": UserRole.ADMIN
        }
    ]
    
    for user_data in demo_users:
        # Check if user already exists
        existing_user = db.query(User).filter(User.email == user_data["email"]).first()
        if existing_user:
            print(f"User {user_data['email']} already exists, skipping...")
            continue
            
        user = User(
            email=user_data["email"],
            hashed_password=get_password_hash(user_data["password"]),
            display_name=user_data["display_name"],
            role=user_data["role"],
            is_active=True
        )
        
        db.add(user)
        print(f"Created user: {user_data['email']} ({user_data['role']})")
    
    db.commit()
    db.close()


def seed_patients_and_encounters():
    """Load patients and encounters from JSON files"""
    db = SessionLocal()
    
    # Load patients
    patients_file = Path(__file__).parent.parent.parent.parent / "seed" / "patients.json"
    encounters_file = Path(__file__).parent.parent.parent.parent / "seed" / "encounters.json"
    
    with open(patients_file) as f:
        patients_data = json.load(f)
    
    with open(encounters_file) as f:
        encounters_data = json.load(f)
    
    # Create patients
    for patient_data in patients_data:
        # Check if patient already exists
        existing_patient = db.query(Patient).filter(Patient.mrn == patient_data["mrn"]).first()
        if existing_patient:
            print(f"Patient {patient_data['mrn']} already exists, skipping...")
            continue
            
        patient = Patient(
            id=uuid.UUID(patient_data["id"]),
            mrn=patient_data["mrn"],
            display_name=patient_data["display_name"],
            dob=datetime.fromisoformat(patient_data["dob"]) if patient_data.get("dob") else None,
            gp=patient_data.get("gp"),
            ega_weeks=patient_data.get("ega_weeks"),
            ega_days=patient_data.get("ega_days")
        )
        
        db.add(patient)
        print(f"Created patient: {patient_data['mrn']} - {patient_data['display_name']}")
    
    db.commit()
    
    # Create encounters
    for encounter_data in encounters_data:
        # Check if encounter already exists
        existing_encounter = db.query(Encounter).filter(Encounter.id == uuid.UUID(encounter_data["id"])).first()
        if existing_encounter:
            print(f"Encounter {encounter_data['id']} already exists, skipping...")
            continue
            
        # Parse last_exam_ts
        last_exam_ts = None
        if encounter_data.get("last_exam_ts"):
            last_exam_ts = datetime.fromisoformat(encounter_data["last_exam_ts"].replace('Z', '+00:00'))
        
        encounter = Encounter(
            id=uuid.UUID(encounter_data["id"]),
            patient_id=uuid.UUID(encounter_data["patient_id"]),
            status=EncounterStatus(encounter_data["status"]),
            room=encounter_data["room"],
            attending=encounter_data.get("attending"),
            nurse=encounter_data.get("nurse"),
            last_exam_ts=last_exam_ts,
            dilation_cm=encounter_data.get("dilation_cm"),
            membranes=encounter_data.get("membranes"),
            gbs=encounter_data.get("gbs"),
            strip_status=StripStatus(encounter_data["strip_status"]) if encounter_data.get("strip_status") else None,
            flags=encounter_data.get("flags", [])
        )
        
        db.add(encounter)
        print(f"Created encounter: {encounter_data['id']} - {encounter_data['status']} in {encounter_data['room']}")
    
    db.commit()
    db.close()


def main():
    """Main seeding function"""
    print("Starting database seeding...")
    
    try:
        seed_users()
        print("✓ Users seeded successfully")
        
        seed_patients_and_encounters()
        print("✓ Patients and encounters seeded successfully")
        
        print("\n🎉 Database seeding completed!")
        print("\nDemo users created:")
        print("- RN: rn@test.com / rn123")
        print("- OB: ob@test.com / ob123") 
        print("- Clerk: clerk@test.com / clerk123")
        print("- Educator: educator@test.com / edu123")
        print("- Admin: admin@test.com / admin123")
        
    except Exception as e:
        print(f"❌ Seeding failed: {e}")
        raise


if __name__ == "__main__":
    main()