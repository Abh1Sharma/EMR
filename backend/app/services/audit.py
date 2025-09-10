import hashlib
import json
from typing import Dict, Any
from sqlalchemy.orm import Session
from ..models import AuditEvent


class AuditService:
    """Service for audit logging"""
    
    def __init__(self, db: Session):
        self.db = db
    
    def log_action(
        self,
        user_id: str,
        action: str,
        resource_type: str,
        resource_id: str,
        payload: Dict[str, Any]
    ) -> AuditEvent:
        """Log an audit event"""
        
        # Serialize payload
        payload_json = json.dumps(payload, sort_keys=True, default=str)
        
        # Create hash of payload
        payload_hash = hashlib.sha256(payload_json.encode()).hexdigest()
        
        # Create audit event
        audit_event = AuditEvent(
            user_id=user_id,
            action=action,
            resource_type=resource_type,
            resource_id=resource_id,
            payload=payload,
            payload_sha256=payload_hash
        )
        
        self.db.add(audit_event)
        self.db.commit()
        self.db.refresh(audit_event)
        
        return audit_event
    
    def log_delivery_update(
        self,
        user_id: str,
        delivery_id: str,
        old_data: Dict[str, Any],
        new_data: Dict[str, Any]
    ) -> AuditEvent:
        """Log a delivery update with before/after data"""
        
        payload = {
            "before": old_data,
            "after": new_data,
            "changes": self._get_changes(old_data, new_data)
        }
        
        return self.log_action(
            user_id=user_id,
            action="update_delivery",
            resource_type="delivery",
            resource_id=delivery_id,
            payload=payload
        )
    
    def log_baby_update(
        self,
        user_id: str,
        baby_id: str,
        old_data: Dict[str, Any],
        new_data: Dict[str, Any]
    ) -> AuditEvent:
        """Log a baby update with before/after data"""
        
        payload = {
            "before": old_data,
            "after": new_data,
            "changes": self._get_changes(old_data, new_data)
        }
        
        return self.log_action(
            user_id=user_id,
            action="update_baby",
            resource_type="baby",
            resource_id=baby_id,
            payload=payload
        )
    
    def _get_changes(self, old_data: Dict[str, Any], new_data: Dict[str, Any]) -> Dict[str, Any]:
        """Get a dict of changed fields"""
        changes = {}
        
        all_keys = set(old_data.keys()) | set(new_data.keys())
        
        for key in all_keys:
            old_value = old_data.get(key)
            new_value = new_data.get(key)
            
            if old_value != new_value:
                changes[key] = {
                    "from": old_value,
                    "to": new_value
                }
        
        return changes