# BORN CSV Export Mapping

This document defines the mapping between L&D Overlay data fields and BORN CSV export columns.

**Export Format**: One row per baby (delivery fields duplicated for twins/triplets)

## CSV Column Definitions

| Column | Source Field | Format | Notes |
|--------|--------------|--------|-------|
| `MRN` | `patient.mrn` | String | Medical Record Number |
| `DeliveryID` | `delivery.id` | UUID | Internal delivery identifier |
| `BabyLabel` | `baby.label` | A/B/C | Baby identifier for multiples |
| `BirthDateTime` | `baby.birth_datetime` | ISO-8601 | YYYY-MM-DDTHH:mm:ssZ |
| `GAWeeks` | `baby.ega_at_delivery_weeks` | Integer | Gestational age weeks |
| `GADays` | `baby.ega_at_delivery_days` | Integer | Gestational age days (0-6) |
| `DeliveryType` | `delivery.delivery_type` | String | vaginal/assisted/cs |
| `InductionMethods` | `delivery.induction_methods` | Pipe-delimited | method1\|method2\|method3 |
| `InductionReason` | `delivery.induction_reason` | String | Free text |
| `AugmentationMethods` | `delivery.augmentation_methods` | Pipe-delimited | method1\|method2 |
| `ROMType` | `delivery.rom_type` | String | SROM/AROM/Intact |
| `ROMDateTime` | `delivery.rom_datetime` | ISO-8601 | When membranes ruptured |
| `MaternalFever` | `delivery.maternal_fever` | Yes/No | Boolean conversion |
| `AntibioticsBeforeBirth` | `delivery.antibiotics_before_birth` | Yes/No | Boolean conversion |
| `AntibioticsLastDateTime` | `delivery.antibiotics_last_datetime` | ISO-8601 | Last dose time |
| `PainManagement` | `delivery.pain_management` | Pipe-delimited | method1\|method2 |
| `FetalSurveillance` | `delivery.fetal_surveillance` | Pipe-delimited | method1\|method2 |
| `VBACEligible` | `delivery.vbac_eligible` | Yes/No | Boolean conversion |
| `VBACAttempted` | `delivery.vbac_attempted` | Yes/No/NULL | Boolean or null |
| `StartLaborDateTime` | `delivery.start_labor_ts` | ISO-8601 | Labor start time |
| `FullyDilatedDateTime` | `delivery.fully_dilated_ts` | ISO-8601 | Full dilation time |
| `PushingStartDateTime` | `delivery.pushing_start_ts` | ISO-8601 | Pushing start time |
| `PlacentaDateTime` | `delivery.placenta_datetime` | ISO-8601 | Placenta delivery time |
| `Laceration` | `delivery.laceration` | String | Degree/type of laceration |
| `Episiotomy` | `delivery.episiotomy` | String | Type or "None" |
| `CSStage` | `delivery.cs_stage` | String | C-section stage |
| `CSDilation` | `delivery.cs_dilation_cm` | Decimal | Dilation at time of CS |
| `CSType` | `delivery.cs_type` | String | primary/repeat |
| `Complications` | `delivery.complications` | Pipe-delimited | complication1\|complication2 |
| `Sex` | `baby.sex` | String | female/male/ambiguous |
| `BirthWeight_g` | `baby.weight_g` | Integer | Weight in grams |
| `Length_cm` | `baby.length_cm` | Decimal | Length in centimeters |
| `HeadCircum_cm` | `baby.head_circum_cm` | Decimal | Head circumference |
| `Presentation` | `baby.presentation` | String | TBD - fetal presentation |
| `AssistedDelivery` | `baby.assisted_delivery` | Yes/No | Boolean conversion |
| `Apgar1` | `baby.apgar_1` | Integer | 1-minute APGAR (0-10) |
| `Apgar5` | `baby.apgar_5` | Integer | 5-minute APGAR (0-10) |
| `Apgar10` | `baby.apgar_10` | Integer | 10-minute APGAR (0-10) |
| `ResusSteps` | `baby.resus_steps` | Pipe-delimited | step1\|step2\|step3 |
| `ShoulderDystocia` | `baby.shoulder_dystocia` | Yes/No | Boolean conversion |
| `DystociaLengthSec` | `baby.dystocia_length_sec` | Integer | Duration in seconds |
| `DystociaInterventions` | `baby.dystocia_interventions` | Pipe-delimited | intervention1\|intervention2 |
| `DystociaComplications` | `baby.dystocia_complications` | Pipe-delimited | complication1\|complication2 |
| `DelayedCordClamping` | `baby.delayed_cord_clamping` | Yes/No | Boolean conversion |
| `DCCMinutes` | `baby.dcc_duration_min` | Integer | Duration in minutes |
| `CordGasTaken` | `baby.cord_gas_taken` | Yes/No | Boolean conversion |
| `ArterialPH` | `baby.cord_gas_arterial_pH` | Decimal | Arterial pH value |
| `VenousPH` | `baby.cord_gas_venous_pH` | Decimal | Venous pH value |
| `PositionedToBreastfeed` | `baby.positioned_to_breastfeed` | Yes/No | Boolean conversion |
| `SkinToSkin` | `baby.skin_to_skin` | Yes/No | Boolean conversion |
| `NeonatalComplications` | `baby.neonatal_complications` | Pipe-delimited | complication1\|complication2 |
| `IDBandsVerified` | `baby.id_bands_verified` | Yes/No | Boolean conversion |
| `IDBandsVerifiedBy` | `baby.id_bands_verified_by` | String | Staff member name |
| `TransferToNICU` | `baby.transfer_to_nicu` | Yes/No | Boolean conversion |
| `StaffCaughtBaby` | `delivery.staff_caught_baby` | String | Staff member name |
| `OtherStaff` | `delivery.other_staff` | Pipe-delimited | staff1\|staff2\|staff3 |
| `InstrumentCount` | `delivery.instruments_count` | Integer | Count of instruments |
| `NeedleCount` | `delivery.needles_count` | Integer | Count of needles |
| `SpongeCount` | `delivery.sponges_count` | Integer | Count of sponges |

## Data Transformation Rules

### Boolean Fields
- `true` → `"Yes"`
- `false` → `"No"`
- `null` → `""` (empty string)

### Array Fields
- Join array elements with pipe separator: `["item1", "item2", "item3"]` → `"item1|item2|item3"`
- Empty arrays: `[]` → `""` (empty string)
- Single item arrays: `["item1"]` → `"item1"`

### DateTime Fields
- Format: ISO 8601 with UTC timezone: `"2025-09-10T11:32:00Z"`
- `null` values → `""` (empty string)

### Numeric Fields
- Integers: no decimal places
- Decimals: up to 2 decimal places
- `null` values → `""` (empty string)

### Text Fields
- Escape any commas with double quotes if present
- `null` values → `""` (empty string)
- Trim whitespace

## Sample CSV Output

```csv
MRN,DeliveryID,BabyLabel,BirthDateTime,GAWeeks,GADays,DeliveryType,InductionMethods,InductionReason,ROMType,ROMDateTime,MaternalFever,AntibioticsBeforeBirth,AntibioticsLastDateTime,PainManagement,FetalSurveillance,VBACEligible,VBACAttempted,Laceration,Episiotomy,Sex,BirthWeight_g,Length_cm,HeadCircum_cm,AssistedDelivery,Apgar1,Apgar5,Apgar10,ResusSteps,ShoulderDystocia,DystociaLengthSec,DelayedCordClamping,DCCMinutes,CordGasTaken,ArterialPH,VenousPH,PositionedToBreastfeed,SkinToSkin,NeonatalComplications,IDBandsVerified,IDBandsVerifiedBy,TransferToNICU,StaffCaughtBaby,OtherStaff,InstrumentCount,NeedleCount,SpongeCount
H001,550e8400-e29b-41d4-a716-446655440000,A,2025-09-10T11:32:00Z,40,5,vaginal,oxytocin|amniotomy,Postdates,SROM,2025-09-10T08:21:00Z,No,Yes,2025-09-10T07:30:00Z,Epidural,Admission EFM|Intrapartum EFM external,Yes,Yes,2nd degree,None,female,3380,50.0,34.5,No,8,9,9,Warm|Dry|Stimulate,No,,Yes,2,Yes,7.25,7.32,Yes,Yes,None,Yes,RN K.,No,RN K.,Dr W.|Clerk J.,12,6,8
```

## Implementation Notes

### CSV Headers
Include headers as the first row of the CSV file.

### Character Encoding
Use UTF-8 encoding with BOM for Excel compatibility.

### File Naming Convention
`BORN_Export_{DeliveryID}_{Timestamp}.csv`

Example: `BORN_Export_550e8400-e29b-41d4-a716-446655440000_20250910_1430.csv`

### Error Handling
- If a delivery has no babies, return empty CSV with headers only
- If required fields are missing, include in CSV as empty strings
- Log any data transformation errors

### Multiple Babies Example
For twins, the CSV would contain two rows with identical delivery data but different baby data:

```csv
H001,550e8400-e29b-41d4-a716-446655440000,A,2025-09-10T11:32:00Z,40,5,vaginal,...,female,3380,50.0,34.5,...
H001,550e8400-e29b-41d4-a716-446655440000,B,2025-09-10T11:34:00Z,40,5,vaginal,...,male,3250,49.5,33.8,...
```

## Future Considerations

### TBD Fields
These fields may need adjustment based on actual BORN specification:
- Additional maternal history fields
- More detailed neonatal outcomes
- Specific procedure codes
- Hospital/provider identifiers

### Validation
- Implement CSV validation against BORN specification when available
- Add checksum or hash validation for data integrity
- Consider encrypted export for sensitive data transport