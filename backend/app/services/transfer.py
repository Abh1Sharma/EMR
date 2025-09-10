from typing import Optional
from sqlalchemy.orm import Session
from sqlalchemy import func
from ..models import Encounter, Patient, EncounterStatus
import uuid


class TransferService:
    """Service for handling patient transfers between statuses"""
    
    def __init__(self, db: Session):
        self.db = db
        
        # Define allowed transitions
        self.allowed_transitions = {
            EncounterStatus.TRIAGE: [
                EncounterStatus.ADMITTED,
                EncounterStatus.OR,  # Emergency C/S
                EncounterStatus.DISCHARGED
            ],
            EncounterStatus.ADMITTED: [
                EncounterStatus.LD,
                EncounterStatus.OR,
                EncounterStatus.DISCHARGED
            ],
            EncounterStatus.LD: [
                EncounterStatus.OR,
                EncounterStatus.RECOVERY,
                EncounterStatus.POSTPARTUM,  # No OR needed
                EncounterStatus.DISCHARGED
            ],
            EncounterStatus.OR: [
                EncounterStatus.RECOVERY,
                EncounterStatus.DISCHARGED
            ],
            EncounterStatus.RECOVERY: [
                EncounterStatus.POSTPARTUM,
                EncounterStatus.DISCHARGED
            ],
            EncounterStatus.POSTPARTUM: [
                EncounterStatus.DISCHARGED
            ],
            EncounterStatus.DISCHARGED: []  # Terminal state
        }
    
    def is_valid_transition(self, from_status: EncounterStatus, to_status: EncounterStatus) -> bool:
        """Check if a status transition is allowed"""
        return to_status in self.allowed_transitions.get(from_status, [])
    
    def transfer_patient(
        self,
        encounter_id: uuid.UUID,
        to_status: EncounterStatus,
        room: Optional[str] = None,
        user_id: str = None
    ) -> Encounter:
        """Transfer a patient to a new status and optionally new room"""
        
        # Get the encounter
        encounter = self.db.query(Encounter).join(Patient).filter(
            Encounter.id == encounter_id
        ).first()
        
        if not encounter:
            raise ValueError("Encounter not found")
        
        # Validate transition
        if not self.is_valid_transition(encounter.status, to_status):
            raise ValueError(
                f"Invalid transition from {encounter.status.value} to {to_status.value}"
            )
        
        # Generate room if not provided
        if not room:
            room = self._generate_room_for_status(to_status)
        
        # Update encounter
        encounter.status = to_status
        encounter.room = room
        encounter.updated_at = func.now()
        
        self.db.commit()
        self.db.refresh(encounter)
        
        return encounter
    
    def _generate_room_for_status(self, status: EncounterStatus) -> str:
        """Generate a default room assignment for a status"""
        
        # Find next available room for the status
        room_prefixes = {
            EncounterStatus.TRIAGE: "W01TRIAGE",
            EncounterStatus.ADMITTED: "W02ADM",
            EncounterStatus.LD: "W04BUNB",
            EncounterStatus.OR: "OR",
            EncounterStatus.RECOVERY: "W05REC",
            EncounterStatus.POSTPARTUM: "W06PP",
            EncounterStatus.DISCHARGED: "DISCHARGED"
        }
        
        prefix = room_prefixes.get(status, "UNKNOWN")
        
        if status == EncounterStatus.DISCHARGED:
            return "DISCHARGED"
        
        # Find next available room number
        existing_rooms = self.db.query(Encounter.room).filter(
            Encounter.status == status,
            Encounter.room.like(f"{prefix}%")
        ).all()
        
        existing_numbers = []
        for (room,) in existing_rooms:
            try:
                if status == EncounterStatus.OR:
                    # OR rooms are like "OR-1", "OR-2"
                    number = int(room.split("-")[1])
                else:
                    # Other rooms are like "W04BUNB-A", "W04BUNB-B"
                    suffix = room.split("-")[1]
                    if suffix.isdigit():
                        number = int(suffix)
                    else:
                        # Convert A/B/C to numbers
                        number = ord(suffix) - ord('A') + 1
                existing_numbers.append(number)
            except (IndexError, ValueError):
                continue
        
        # Find next available number
        next_number = 1
        while next_number in existing_numbers:
            next_number += 1
        
        if status == EncounterStatus.OR:
            return f"{prefix}-{next_number}"
        else:
            # Use letters for most rooms
            if next_number <= 26:
                suffix = chr(ord('A') + next_number - 1)
                return f"{prefix}-{suffix}"
            else:
                return f"{prefix}-{next_number}"