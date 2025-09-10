from typing import List, Optional
from ..models import Delivery, Baby, DeliveryType
from ..schemas import ValidationError, ValidationWarning, CompletionValidationResponse


class ValidationService:
    """Service for validating delivery completion"""
    
    def validate_delivery_completion(self, delivery: Delivery) -> CompletionValidationResponse:
        """Validate a delivery for completion"""
        missing: List[ValidationError] = []
        warnings: List[ValidationWarning] = []
        
        # Maternal & Labor validation
        missing.extend(self._validate_maternal_fields(delivery))
        
        # Baby validation
        for baby in delivery.babies:
            baby_errors = self._validate_baby_fields(baby)
            missing.extend(baby_errors)
        
        # Cross-field validation
        missing.extend(self._validate_cross_field_logic(delivery))
        
        # Generate warnings
        warnings.extend(self._generate_warnings(delivery))
        
        return CompletionValidationResponse(missing=missing, warnings=warnings)
    
    def _validate_maternal_fields(self, delivery: Delivery) -> List[ValidationError]:
        """Validate maternal & labor fields"""
        errors = []
        
        # Required boolean fields
        if delivery.maternal_fever is None:
            errors.append(ValidationError(
                path="maternal_fever", 
                because="required"
            ))
        
        if delivery.antibiotics_before_birth is None:
            errors.append(ValidationError(
                path="antibiotics_before_birth", 
                because="required"
            ))
        elif delivery.antibiotics_before_birth and not delivery.antibiotics_last_datetime:
            errors.append(ValidationError(
                path="antibiotics_last_datetime",
                because="antibiotics_before_birth=true"
            ))
        
        if delivery.vbac_eligible is None:
            errors.append(ValidationError(
                path="vbac_eligible", 
                because="required"
            ))
        elif delivery.vbac_eligible and delivery.vbac_attempted is None:
            errors.append(ValidationError(
                path="vbac_attempted",
                because="vbac_eligible=true"
            ))
        
        # Induction validation
        if delivery.induction_methods and not delivery.induction_reason:
            errors.append(ValidationError(
                path="induction_reason",
                because="induction_methods not empty"
            ))
        
        # Required arrays with minimum values
        if not delivery.fetal_surveillance:
            errors.append(ValidationError(
                path="fetal_surveillance",
                because="at least 1 method required"
            ))
        
        if not delivery.pain_management:
            errors.append(ValidationError(
                path="pain_management", 
                because="at least 1 method required"
            ))
        
        # ROM validation
        if not delivery.rom_type:
            errors.append(ValidationError(
                path="rom_type",
                because="required"
            ))
        elif delivery.rom_type != 'Intact' and not delivery.rom_datetime:
            errors.append(ValidationError(
                path="rom_datetime",
                because="rom_type != 'Intact'"
            ))
        
        # Timing fields
        if not delivery.start_labor_ts:
            errors.append(ValidationError(
                path="start_labor_ts",
                because="required"
            ))
        
        # Delivery type specific validation
        if delivery.delivery_type in [DeliveryType.VAGINAL, DeliveryType.ASSISTED]:
            if not delivery.fully_dilated_ts:
                errors.append(ValidationError(
                    path="fully_dilated_ts",
                    because="required for vaginal/assisted delivery"
                ))
            if not delivery.pushing_start_ts:
                errors.append(ValidationError(
                    path="pushing_start_ts", 
                    because="required for vaginal/assisted delivery"
                ))
        elif delivery.delivery_type == DeliveryType.CS:
            if not delivery.cs_stage:
                errors.append(ValidationError(
                    path="cs_stage",
                    because="required for C-section"
                ))
            if delivery.cs_dilation_cm is None:
                errors.append(ValidationError(
                    path="cs_dilation_cm",
                    because="required for C-section"
                ))
            if not delivery.cs_type:
                errors.append(ValidationError(
                    path="cs_type",
                    because="required for C-section"
                ))
        
        # Staff and counts
        if not delivery.staff_caught_baby:
            errors.append(ValidationError(
                path="staff_caught_baby",
                because="required"
            ))
        
        if not delivery.other_staff:
            errors.append(ValidationError(
                path="other_staff",
                because="at least 1 staff member required"
            ))
        
        if delivery.instruments_count is None:
            errors.append(ValidationError(
                path="instruments_count",
                because="required"
            ))
        
        if delivery.needles_count is None:
            errors.append(ValidationError(
                path="needles_count", 
                because="required"
            ))
        
        if delivery.sponges_count is None:
            errors.append(ValidationError(
                path="sponges_count",
                because="required"
            ))
        
        if not delivery.complications:
            errors.append(ValidationError(
                path="complications",
                because="required (use 'None' if no complications)"
            ))
        
        return errors
    
    def _validate_baby_fields(self, baby: Baby) -> List[ValidationError]:
        """Validate baby fields"""
        errors = []
        prefix = f"baby[{baby.label}]"
        
        # Required fields
        if not baby.birth_datetime:
            errors.append(ValidationError(
                path=f"{prefix}.birth_datetime",
                because="required"
            ))
        
        if baby.ega_at_delivery_weeks is None:
            errors.append(ValidationError(
                path=f"{prefix}.ega_at_delivery_weeks",
                because="required"
            ))
        elif not (20 <= baby.ega_at_delivery_weeks <= 45):
            errors.append(ValidationError(
                path=f"{prefix}.ega_at_delivery_weeks",
                because="must be 20-45 weeks"
            ))
        
        if baby.ega_at_delivery_days is None:
            errors.append(ValidationError(
                path=f"{prefix}.ega_at_delivery_days",
                because="required"
            ))
        elif not (0 <= baby.ega_at_delivery_days <= 6):
            errors.append(ValidationError(
                path=f"{prefix}.ega_at_delivery_days", 
                because="must be 0-6 days"
            ))
        
        if not baby.sex:
            errors.append(ValidationError(
                path=f"{prefix}.sex",
                because="required"
            ))
        
        if baby.weight_g is None:
            errors.append(ValidationError(
                path=f"{prefix}.weight_g",
                because="required"
            ))
        elif not (300 <= baby.weight_g <= 7000):
            errors.append(ValidationError(
                path=f"{prefix}.weight_g",
                because="must be 300-7000g"
            ))
        
        if baby.length_cm is None:
            errors.append(ValidationError(
                path=f"{prefix}.length_cm",
                because="required"
            ))
        elif not (20 <= baby.length_cm <= 70):
            errors.append(ValidationError(
                path=f"{prefix}.length_cm",
                because="must be 20-70cm"
            ))
        
        if baby.head_circum_cm is None:
            errors.append(ValidationError(
                path=f"{prefix}.head_circum_cm",
                because="required"
            ))
        elif not (25 <= baby.head_circum_cm <= 45):
            errors.append(ValidationError(
                path=f"{prefix}.head_circum_cm",
                because="must be 25-45cm"
            ))
        
        if baby.assisted_delivery is None:
            errors.append(ValidationError(
                path=f"{prefix}.assisted_delivery",
                because="required"
            ))
        
        if baby.apgar_1 is None:
            errors.append(ValidationError(
                path=f"{prefix}.apgar_1",
                because="required"
            ))
        elif not (0 <= baby.apgar_1 <= 10):
            errors.append(ValidationError(
                path=f"{prefix}.apgar_1",
                because="must be 0-10"
            ))
        
        if baby.apgar_5 is None:
            errors.append(ValidationError(
                path=f"{prefix}.apgar_5",
                because="required"
            ))
        elif not (0 <= baby.apgar_5 <= 10):
            errors.append(ValidationError(
                path=f"{prefix}.apgar_5", 
                because="must be 0-10"
            ))
        
        if baby.shoulder_dystocia is None:
            errors.append(ValidationError(
                path=f"{prefix}.shoulder_dystocia",
                because="required"
            ))
        elif baby.shoulder_dystocia:
            if baby.dystocia_length_sec is None:
                errors.append(ValidationError(
                    path=f"{prefix}.dystocia_length_sec",
                    because="required when shoulder_dystocia=true"
                ))
            if not baby.dystocia_interventions:
                errors.append(ValidationError(
                    path=f"{prefix}.dystocia_interventions",
                    because="at least 1 intervention required when shoulder_dystocia=true"
                ))
            if baby.dystocia_complications is None:
                errors.append(ValidationError(
                    path=f"{prefix}.dystocia_complications",
                    because="required when shoulder_dystocia=true (use 'None' if none)"
                ))
        
        if baby.resus_steps is None:
            errors.append(ValidationError(
                path=f"{prefix}.resus_steps",
                because="required"
            ))
        
        if baby.delayed_cord_clamping is None:
            errors.append(ValidationError(
                path=f"{prefix}.delayed_cord_clamping",
                because="required"
            ))
        elif baby.delayed_cord_clamping and baby.dcc_duration_min is None:
            errors.append(ValidationError(
                path=f"{prefix}.dcc_duration_min",
                because="required when delayed_cord_clamping=true"
            ))
        
        if baby.cord_gas_taken is None:
            errors.append(ValidationError(
                path=f"{prefix}.cord_gas_taken",
                because="required"
            ))
        
        if baby.positioned_to_breastfeed is None:
            errors.append(ValidationError(
                path=f"{prefix}.positioned_to_breastfeed",
                because="required"
            ))
        
        if baby.skin_to_skin is None:
            errors.append(ValidationError(
                path=f"{prefix}.skin_to_skin",
                because="required"
            ))
        
        if not baby.neonatal_complications:
            errors.append(ValidationError(
                path=f"{prefix}.neonatal_complications",
                because="required (use 'None' if no complications)"
            ))
        
        if baby.id_bands_verified is None:
            errors.append(ValidationError(
                path=f"{prefix}.id_bands_verified",
                because="required"
            ))
        elif baby.id_bands_verified and not baby.id_bands_verified_by:
            errors.append(ValidationError(
                path=f"{prefix}.id_bands_verified_by",
                because="required when id_bands_verified=true"
            ))
        
        if baby.transfer_to_nicu is None:
            errors.append(ValidationError(
                path=f"{prefix}.transfer_to_nicu",
                because="required"
            ))
        
        return errors
    
    def _validate_cross_field_logic(self, delivery: Delivery) -> List[ValidationError]:
        """Validate cross-field logic"""
        errors = []
        
        # Timing validation
        if delivery.start_labor_ts:
            if delivery.fully_dilated_ts and delivery.fully_dilated_ts < delivery.start_labor_ts:
                errors.append(ValidationError(
                    path="fully_dilated_ts",
                    because="cannot be before start_labor_ts"
                ))
            
            if delivery.pushing_start_ts and delivery.pushing_start_ts < delivery.start_labor_ts:
                errors.append(ValidationError(
                    path="pushing_start_ts",
                    because="cannot be before start_labor_ts"
                ))
            
            if delivery.rom_datetime and delivery.rom_datetime < delivery.start_labor_ts:
                # Allow PROM (premature rupture of membranes)
                pass
        
        if delivery.fully_dilated_ts and delivery.pushing_start_ts:
            if delivery.pushing_start_ts < delivery.fully_dilated_ts:
                errors.append(ValidationError(
                    path="pushing_start_ts",
                    because="cannot be before fully_dilated_ts"
                ))
        
        # Baby birth times
        for baby in delivery.babies:
            if baby.birth_datetime and delivery.start_labor_ts:
                if baby.birth_datetime < delivery.start_labor_ts:
                    errors.append(ValidationError(
                        path=f"baby[{baby.label}].birth_datetime",
                        because="cannot be before start_labor_ts"
                    ))
            
            if baby.birth_datetime and delivery.pushing_start_ts:
                if baby.birth_datetime < delivery.pushing_start_ts:
                    errors.append(ValidationError(
                        path=f"baby[{baby.label}].birth_datetime",
                        because="cannot be before pushing_start_ts"
                    ))
        
        return errors
    
    def _generate_warnings(self, delivery: Delivery) -> List[ValidationWarning]:
        """Generate warnings for unusual but not invalid combinations"""
        warnings = []
        
        # Assisted delivery without trauma
        if (delivery.delivery_type == DeliveryType.ASSISTED and 
            delivery.episiotomy == 'None' and delivery.laceration == 'None'):
            warnings.append(ValidationWarning(
                path="delivery_type",
                message="Assisted delivery with no episiotomy or laceration is unusual"
            ))
        
        # Maternal fever without antibiotics
        if delivery.maternal_fever and not delivery.antibiotics_before_birth:
            warnings.append(ValidationWarning(
                path="antibiotics_before_birth",
                message="Maternal fever without antibiotics may need review"
            ))
        
        # Cord gas taken but no values
        for baby in delivery.babies:
            if (baby.cord_gas_taken and 
                baby.cord_gas_arterial_pH is None and baby.cord_gas_venous_pH is None):
                warnings.append(ValidationWarning(
                    path=f"baby[{baby.label}].cord_gas_arterial_pH",
                    message="Cord gas taken but no pH values recorded"
                ))
            
            # NICU transfer with no complications
            if baby.transfer_to_nicu and baby.neonatal_complications == ['None']:
                warnings.append(ValidationWarning(
                    path=f"baby[{baby.label}].transfer_to_nicu", 
                    message="NICU transfer with no recorded complications may need clarification"
                ))
        
        return warnings