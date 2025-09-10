import csv
import io
from datetime import datetime
from typing import List, Dict, Any
from ..models import Delivery, Baby


class BORNExporter:
    """Service for exporting BORN CSV data"""
    
    def __init__(self):
        self.columns = [
            'MRN', 'DeliveryID', 'BabyLabel', 'BirthDateTime', 'GAWeeks', 'GADays',
            'DeliveryType', 'InductionMethods', 'InductionReason', 'AugmentationMethods',
            'ROMType', 'ROMDateTime', 'MaternalFever', 'AntibioticsBeforeBirth', 
            'AntibioticsLastDateTime', 'PainManagement', 'FetalSurveillance',
            'VBACEligible', 'VBACAttempted', 'StartLaborDateTime', 'FullyDilatedDateTime',
            'PushingStartDateTime', 'PlacentaDateTime', 'Laceration', 'Episiotomy',
            'CSStage', 'CSDilation', 'CSType', 'Complications',
            'Sex', 'BirthWeight_g', 'Length_cm', 'HeadCircum_cm', 'Presentation',
            'AssistedDelivery', 'Apgar1', 'Apgar5', 'Apgar10', 'ResusSteps',
            'ShoulderDystocia', 'DystociaLengthSec', 'DystociaInterventions', 
            'DystociaComplications', 'DelayedCordClamping', 'DCCMinutes',
            'CordGasTaken', 'ArterialPH', 'VenousPH', 'PositionedToBreastfeed',
            'SkinToSkin', 'NeonatalComplications', 'IDBandsVerified', 
            'IDBandsVerifiedBy', 'TransferToNICU', 'StaffCaughtBaby', 'OtherStaff',
            'InstrumentCount', 'NeedleCount', 'SpongeCount'
        ]
    
    def export_delivery(self, delivery: Delivery) -> str:
        """Export delivery to BORN CSV format (one row per baby)"""
        
        # If no babies, return empty CSV with headers
        if not delivery.babies:
            return self._create_csv([])
        
        # Create one row per baby
        rows = []
        for baby in delivery.babies:
            row = self._create_baby_row(delivery, baby)
            rows.append(row)
        
        return self._create_csv(rows)
    
    def _create_baby_row(self, delivery: Delivery, baby: Baby) -> Dict[str, Any]:
        """Create a CSV row for a single baby"""
        
        encounter = delivery.encounter
        patient = encounter.patient
        
        return {
            # Patient/Delivery info (duplicated for each baby)
            'MRN': patient.mrn,
            'DeliveryID': str(delivery.id),
            'BabyLabel': baby.label,
            
            # Delivery details
            'DeliveryType': delivery.delivery_type.value if delivery.delivery_type else '',
            'InductionMethods': self._format_array(delivery.induction_methods),
            'InductionReason': delivery.induction_reason or '',
            'AugmentationMethods': self._format_array(delivery.augmentation_methods),
            'ROMType': delivery.rom_type or '',
            'ROMDateTime': self._format_datetime(delivery.rom_datetime),
            'MaternalFever': self._format_boolean(delivery.maternal_fever),
            'AntibioticsBeforeBirth': self._format_boolean(delivery.antibiotics_before_birth),
            'AntibioticsLastDateTime': self._format_datetime(delivery.antibiotics_last_datetime),
            'PainManagement': self._format_array(delivery.pain_management),
            'FetalSurveillance': self._format_array(delivery.fetal_surveillance),
            'VBACEligible': self._format_boolean(delivery.vbac_eligible),
            'VBACAttempted': self._format_boolean(delivery.vbac_attempted),
            'StartLaborDateTime': self._format_datetime(delivery.start_labor_ts),
            'FullyDilatedDateTime': self._format_datetime(delivery.fully_dilated_ts),
            'PushingStartDateTime': self._format_datetime(delivery.pushing_start_ts),
            'PlacentaDateTime': self._format_datetime(delivery.placenta_datetime),
            'Laceration': delivery.laceration or '',
            'Episiotomy': delivery.episiotomy or '',
            'CSStage': delivery.cs_stage or '',
            'CSDilation': str(delivery.cs_dilation_cm) if delivery.cs_dilation_cm else '',
            'CSType': delivery.cs_type or '',
            'Complications': self._format_array(delivery.complications),
            'StaffCaughtBaby': delivery.staff_caught_baby or '',
            'OtherStaff': self._format_array(delivery.other_staff),
            'InstrumentCount': str(delivery.instruments_count) if delivery.instruments_count is not None else '',
            'NeedleCount': str(delivery.needles_count) if delivery.needles_count is not None else '',
            'SpongeCount': str(delivery.sponges_count) if delivery.sponges_count is not None else '',
            
            # Baby-specific details
            'BirthDateTime': self._format_datetime(baby.birth_datetime),
            'GAWeeks': str(baby.ega_at_delivery_weeks) if baby.ega_at_delivery_weeks else '',
            'GADays': str(baby.ega_at_delivery_days) if baby.ega_at_delivery_days else '',
            'Sex': baby.sex.value if baby.sex else '',
            'BirthWeight_g': str(baby.weight_g) if baby.weight_g else '',
            'Length_cm': str(baby.length_cm) if baby.length_cm else '',
            'HeadCircum_cm': str(baby.head_circum_cm) if baby.head_circum_cm else '',
            'Presentation': baby.presentation or '',
            'AssistedDelivery': self._format_boolean(baby.assisted_delivery),
            'Apgar1': str(baby.apgar_1) if baby.apgar_1 is not None else '',
            'Apgar5': str(baby.apgar_5) if baby.apgar_5 is not None else '',
            'Apgar10': str(baby.apgar_10) if baby.apgar_10 is not None else '',
            'ResusSteps': self._format_array(baby.resus_steps),
            'ShoulderDystocia': self._format_boolean(baby.shoulder_dystocia),
            'DystociaLengthSec': str(baby.dystocia_length_sec) if baby.dystocia_length_sec else '',
            'DystociaInterventions': self._format_array(baby.dystocia_interventions),
            'DystociaComplications': self._format_array(baby.dystocia_complications),
            'DelayedCordClamping': self._format_boolean(baby.delayed_cord_clamping),
            'DCCMinutes': str(baby.dcc_duration_min) if baby.dcc_duration_min else '',
            'CordGasTaken': self._format_boolean(baby.cord_gas_taken),
            'ArterialPH': str(baby.cord_gas_arterial_pH) if baby.cord_gas_arterial_pH else '',
            'VenousPH': str(baby.cord_gas_venous_pH) if baby.cord_gas_venous_pH else '',
            'PositionedToBreastfeed': self._format_boolean(baby.positioned_to_breastfeed),
            'SkinToSkin': self._format_boolean(baby.skin_to_skin),
            'NeonatalComplications': self._format_array(baby.neonatal_complications),
            'IDBandsVerified': self._format_boolean(baby.id_bands_verified),
            'IDBandsVerifiedBy': baby.id_bands_verified_by or '',
            'TransferToNICU': self._format_boolean(baby.transfer_to_nicu),
        }
    
    def _format_boolean(self, value: bool | None) -> str:
        """Format boolean values for CSV"""
        if value is None:
            return ''
        return 'Yes' if value else 'No'
    
    def _format_array(self, value: List[str] | None) -> str:
        """Format array values for CSV (pipe-delimited)"""
        if not value:
            return ''
        return '|'.join(value)
    
    def _format_datetime(self, value: datetime | None) -> str:
        """Format datetime values for CSV (ISO-8601)"""
        if not value:
            return ''
        return value.strftime('%Y-%m-%dT%H:%M:%SZ')
    
    def _create_csv(self, rows: List[Dict[str, Any]]) -> str:
        """Create CSV string from rows"""
        output = io.StringIO()
        
        writer = csv.DictWriter(
            output, 
            fieldnames=self.columns,
            quoting=csv.QUOTE_MINIMAL
        )
        
        # Write header
        writer.writeheader()
        
        # Write data rows
        for row in rows:
            writer.writerow(row)
        
        csv_content = output.getvalue()
        output.close()
        
        return csv_content