# Validation Rules - L&D Overlay

This document defines all validation rules for delivery completion. Rules are categorized as:
- **Hard Stops**: Block completion (422 error)
- **Warnings**: Allow completion but show advisory message
- **Format**: Real-time field validation

## Hard Stop Rules (Completion Blocked)

### Maternal & Labor Fields

| Field | Rule | Condition | Error Message |
|-------|------|-----------|---------------|
| `maternal_fever` | Required boolean | Always | "Maternal fever status is required" |
| `antibiotics_before_birth` | Required boolean | Always | "Antibiotic status is required" |
| `antibiotics_last_datetime` | Required if antibiotics given | `antibiotics_before_birth=true` | "Last antibiotic dose time required when antibiotics given" |
| `vbac_eligible` | Required boolean | Always | "VBAC eligibility status is required" |
| `vbac_attempted` | Required if eligible | `vbac_eligible=true` | "VBAC attempt status required when patient is eligible" |
| `induction_reason` | Required if induced | `induction_methods.length > 0` | "Induction reason required when induction methods used" |
| `fetal_surveillance` | At least 1 method | Always | "At least one fetal surveillance method is required" |
| `pain_management` | At least 1 method | Always | "At least one pain management method is required" |
| `rom_type` | Required | Always | "ROM (rupture of membranes) type is required" |
| `rom_datetime` | Required if ROM occurred | `rom_type != 'Intact'` | "ROM date/time required when membranes ruptured" |
| `start_labor_ts` | Required | Always | "Start of labor time is required" |
| `fully_dilated_ts` | Required for vaginal/assisted | `delivery_type in ['vaginal','assisted']` | "Fully dilated time required for vaginal deliveries" |
| `pushing_start_ts` | Required for vaginal/assisted | `delivery_type in ['vaginal','assisted']` | "Start of pushing time required for vaginal deliveries" |
| `cs_stage` | Required for C-section | `delivery_type == 'cs'` | "C-section stage is required" |
| `cs_dilation_cm` | Required for C-section | `delivery_type == 'cs'` | "Dilation at time of C-section is required" |
| `cs_type` | Required for C-section | `delivery_type == 'cs'` | "C-section type (primary/repeat) is required" |
| `staff_caught_baby` | Required non-empty | Always | "Staff member who caught baby is required" |
| `other_staff` | At least 1 staff member | Always | "At least one other staff member is required" |
| `instruments_count` | Required ≥0 | Always | "Instrument count is required" |
| `needles_count` | Required ≥0 | Always | "Needle count is required" |
| `sponges_count` | Required ≥0 | Always | "Sponge count is required" |
| `complications` | Required array | Always | "Complications list is required (use 'None' if no complications)" |

### Baby Fields (per baby A/B/C)

| Field | Rule | Condition | Error Message |
|-------|------|-----------|---------------|
| `birth_datetime` | Required | Always | "Birth date/time is required" |
| `ega_at_delivery_weeks` | Required 20-45 | Always | "Gestational age (weeks) at delivery is required (20-45)" |
| `ega_at_delivery_days` | Required 0-6 | Always | "Gestational age (days) at delivery is required (0-6)" |
| `sex` | Required enum | Always | "Baby's sex is required (female/male/ambiguous)" |
| `weight_g` | Required 300-7000 | Always | "Birth weight is required (300-7000g)" |
| `length_cm` | Required 20-70 | Always | "Birth length is required (20-70cm)" |
| `head_circum_cm` | Required 25-45 | Always | "Head circumference is required (25-45cm)" |
| `assisted_delivery` | Required boolean | Always | "Assisted delivery status is required" |
| `apgar_1` | Required 0-10 | Always | "1-minute APGAR score is required (0-10)" |
| `apgar_5` | Required 0-10 | Always | "5-minute APGAR score is required (0-10)" |
| `shoulder_dystocia` | Required boolean | Always | "Shoulder dystocia status is required" |
| `dystocia_length_sec` | Required ≥0 | `shoulder_dystocia=true` | "Dystocia duration required when shoulder dystocia occurred" |
| `dystocia_interventions` | At least 1 intervention | `shoulder_dystocia=true` | "At least one dystocia intervention required when shoulder dystocia occurred" |
| `dystocia_complications` | Required array | `shoulder_dystocia=true` | "Dystocia complications required (use 'None' if no complications)" |
| `resus_steps` | Required array | Always | "Resuscitation steps are required (can be empty if none)" |
| `delayed_cord_clamping` | Required boolean | Always | "Delayed cord clamping status is required" |
| `dcc_duration_min` | Required 0-30 | `delayed_cord_clamping=true` | "DCC duration required when delayed cord clamping performed (0-30 min)" |
| `cord_gas_taken` | Required boolean | Always | "Cord gas status is required" |
| `positioned_to_breastfeed` | Required boolean | Always | "Positioned to breastfeed status is required" |
| `skin_to_skin` | Required boolean | Always | "Skin-to-skin contact status is required" |
| `neonatal_complications` | Required array | Always | "Neonatal complications are required (use 'None' if no complications)" |
| `id_bands_verified` | Required boolean | Always | "ID bands verification status is required" |
| `id_bands_verified_by` | Required if verified | `id_bands_verified=true` | "Staff member who verified ID bands is required" |
| `transfer_to_nicu` | Required boolean | Always | "NICU transfer status is required" |

## Warning Rules (Allow Completion)

| Condition | Warning Message |
|-----------|----------------|
| `delivery_type='assisted' AND episiotomy='None' AND laceration='None'` | "Assisted delivery with no episiotomy or laceration is unusual" |
| `maternal_fever=true AND antibiotics_before_birth=false` | "Maternal fever without antibiotics may need review" |
| `cord_gas_taken=true AND arterial_pH=null AND venous_pH=null` | "Cord gas taken but no pH values recorded" |
| `transfer_to_nicu=true AND neonatal_complications=['None']` | "NICU transfer with no recorded complications may need clarification" |

## Cross-Field Validation (Hard Stops)

| Rule | Error Message |
|------|---------------|
| `birth_datetime < start_labor_ts` | "Birth time cannot be before start of labor" |
| `fully_dilated_ts < start_labor_ts` | "Fully dilated time cannot be before start of labor" |
| `pushing_start_ts < fully_dilated_ts` | "Start of pushing cannot be before fully dilated" |
| `birth_datetime < pushing_start_ts` | "Birth time cannot be before start of pushing" |
| `placenta_datetime < birth_datetime` | "Placenta delivery cannot be before birth" |
| `rom_datetime < start_labor_ts` | "ROM time cannot be before start of labor (unless PROM)" |

## Format Validation (Real-time)

### Numeric Ranges
- `dilation_cm`: 0-10
- `weight_g`: 300-7000
- `length_cm`: 20-70
- `head_circum_cm`: 25-45
- `apgar_1`, `apgar_5`, `apgar_10`: 0-10
- `cord_gas_arterial_pH`: 6.8-7.4
- `cord_gas_venous_pH`: 7.0-7.5
- `dcc_duration_min`: 0-30
- `dystocia_length_sec`: ≥0

### Enums
- `status`: triage, admitted, ld, or, recovery, postpartum, discharged
- `delivery_type`: vaginal, assisted, cs
- `rom_type`: SROM, AROM, Intact
- `strip_status`: normal, atypical, abnormal
- `sex`: female, male, ambiguous
- `cs_stage`: first, second
- `cs_type`: primary, repeat

### Arrays (allow empty unless specified)
- All `*_methods`, `*_steps`, `*_complications` fields
- `flags`, `other_staff`

## Implementation Notes

### Server Response Format
```json
{
  "missing": [
    {
      "path": "antibiotics_last_datetime",
      "because": "antibiotics_before_birth=true"
    },
    {
      "path": "baby[A].apgar_1", 
      "because": "required"
    }
  ],
  "warnings": [
    {
      "path": "delivery_type",
      "message": "Assisted delivery with no episiotomy or laceration is unusual"
    }
  ]
}
```

### Validation Functions
Implement as pure functions that can be unit tested:

```python
def require_if_true(value, condition_field, condition_value):
    """Require value if condition field equals condition value"""
    
def require_if_delivery_type(value, delivery_type, required_types):
    """Require value if delivery type matches"""
    
def require_range(value, min_val, max_val):
    """Require value within numeric range"""
    
def require_enum(value, allowed_values):
    """Require value in allowed enum values"""
```

### Test Cases (Minimum Coverage)
- ✅ All required fields populated → completion succeeds
- ✅ Missing required field → completion fails with specific error
- ✅ Conditional field missing → completion fails with "because" context
- ✅ Invalid range → completion fails
- ✅ Invalid enum → completion fails
- ✅ Cross-field validation failure → completion fails
- ✅ Warning condition → completion succeeds with warning
- ✅ ADMIN can edit completed delivery → succeeds with audit log
- ✅ RN cannot edit completed delivery → 403 error