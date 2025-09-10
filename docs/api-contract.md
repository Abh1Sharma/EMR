# L&D Overlay — API Contract & Validation Rules (MVP v1)

**Scope:** Unit Board + Delivery Wizard + BORN CSV + PDF summary. Backend = FastAPI; DB = Postgres. Auth = demo JWT (seeded users). Environment = Windows desktops, Chrome.

**Key decisions (locked):**

* `encounter.status` enum: `triage | admitted | ld | or | recovery | postpartum | discharged`
* `room`: simple string for MVP
* `flags`: JSON string array (e.g., ["VBAC", "OxytocinRunning"])
* Roles: `RN, OB, CLERK, EDUCATOR, ADMIN`
* JWT expiry: 8h
* GA storage: `ega_weeks INT`, `ega_days INT` (display as `40+3`)
* Validation: light on blur; hard-stop on **Complete**
* Edits after completion: locked for RN/OB/CLERK/EDUCATOR; ADMIN can amend (audit logged)
* CSV granularity: **one row per baby** (delivery fields duplicated)

---

## 1) Authentication & Security

### 1.1 Seed Users (demo)

* `rn@test.com / rn123` → role `RN`
* `ob@test.com / ob123` → `OB`
* `clerk@test.com / clerk123` → `CLERK`
* `educator@test.com / edu123` → `EDUCATOR`
* `admin@test.com / admin123` → `ADMIN`

### 1.2 Endpoints

* `POST /api/auth/login` → `{ email, password }` → `{ token, role, displayName }`
* `GET /api/auth/me` → `{ email, role, displayName, exp }`

**JWT**: HS256, 8h expiry. Attach as `Authorization: Bearer <token>`.

### 1.3 RBAC

* RN/OB → read/write delivery for active encounters
* CLERK → read-only + CSV/PDF export
* EDUCATOR → read-only
* ADMIN → full access incl. amendments on completed records

### 1.4 Audit

* Log every POST/PATCH with: `user_id, action, resource_type, resource_id, payload (full JSON), payload_sha256, ts`

---

## 2) Data Model (MVP)

**patient**

* `id: uuid (pk)`
* `mrn: text (unique)`
* `display_name: text`
* `dob: date?`
* `gp: text?` (e.g., G2P1)
* `ega_weeks: int?`
* `ega_days: int?`

**encounter**

* `id: uuid (pk)`
* `patient_id: uuid fk(patient)`
* `status: enum` (`triage|admitted|ld|or|recovery|postpartum|discharged`)
* `room: text`
* `attending: text?` (MRP)
* `nurse: text?`
* `last_exam_ts: timestamptz?`
* `dilation_cm: numeric?`
* `membranes: text?` (e.g., `SROM 08:21`)
* `gbs: text?`
* `strip_status: enum?` (`normal|atypical|abnormal`)
* `flags: text[] default '{}'`
* `created_at, updated_at: timestamptz`

**delivery**

* `id: uuid (pk)`
* `encounter_id: uuid fk(encounter)` (1:1)
* `delivery_type: text` (`vaginal|assisted|cs`)
* `cs_stage: text?` (e.g., first/second)
* `cs_dilation_cm: numeric?`
* `cs_type: text?` (e.g., primary/repeat)
* `induction_methods: text[] default '{}'`
* `induction_reason: text?`
* `augmentation_methods: text[] default '{}'`
* `fetal_surveillance: text[] default '{}'`
* `pain_management: text[] default '{}'`
* `rom_type: text?` (`SROM|AROM|Intact`)
* `rom_datetime: timestamptz?`
* `maternal_fever: boolean`
* `antibiotics_before_birth: boolean`
* `antibiotics_last_datetime: timestamptz?`
* `vbac_eligible: boolean`
* `vbac_attempted: boolean?`
* `laceration: text?`
* `episiotomy: text?`
* `start_labor_ts: timestamptz?`
* `fully_dilated_ts: timestamptz?`
* `pushing_start_ts: timestamptz?`
* `placenta_datetime: timestamptz?`
* `complications: text[] default '{}'` (allow "None")
* `instruments_count: int default 0`
* `needles_count: int default 0`
* `sponges_count: int default 0`
* `staff_caught_baby: text`
* `other_staff: text[] default '{}'`
* `completed: boolean default false`
* `completed_by: text?`
* `completed_ts: timestamptz?`

**baby**

* `id: uuid (pk)`
* `delivery_id: uuid fk(delivery)` (N:1)
* `label: text` (A|B|C)
* `sex: text` (`female|male|ambiguous`)
* `birth_datetime: timestamptz`
* `ega_at_delivery_weeks: int?`
* `ega_at_delivery_days: int?`
* `weight_g: int?`
* `length_cm: numeric?`
* `head_circum_cm: numeric?`
* `presentation: text?`
* `assisted_delivery: boolean`
* `shoulder_dystocia: boolean`
* `dystocia_length_sec: int?`
* `dystocia_interventions: text[] default '{}'`
* `dystocia_complications: text[] default '{}'`
* `apgar_1: int?` (0–10)
* `apgar_5: int?` (0–10)
* `apgar_10: int?` (0–10)
* `resus_steps: text[] default '{}'`
* `delayed_cord_clamping: boolean`
* `dcc_duration_min: int?`
* `cord_gas_taken: boolean`
* `cord_gas_arterial_pH: numeric?`
* `cord_gas_venous_pH: numeric?`
* `positioned_to_breastfeed: boolean`
* `skin_to_skin: boolean`
* `neonatal_complications: text[] default '{}'`
* `id_bands_verified: boolean`
* `id_bands_verified_by: text?`
* `transfer_to_nicu: boolean`

**audit_event**

* `id bigserial pk, user_id text, action text, resource_type text, resource_id text, payload jsonb, payload_sha256 text, at timestamptz`

---

## 3) API Contract

> Base path: `/api`
> Auth: Bearer JWT except `/auth/login` and `/health`

### 3.1 Health

* `GET /health` → `200 { status: "ok" }`

### 3.2 Auth

* `POST /auth/login`

  * **Req**: `{ "email": "rn@test.com", "password": "rn123" }`
  * **Res**: `200 { token, role, displayName, exp }` | `401 { error: "invalid_credentials" }`
* `GET /auth/me` → `200 { email, role, displayName, exp }`

### 3.3 Board

* `GET /board`

  * **Query (optional):** `status` (enum), `search` (mrn/name)
  * **Res:** `200 BoardCard[]`

```json
{
  "encounterId": "e-409",
  "patientId": "p-001",
  "mrn": "H0001",
  "displayName": "J.D.",
  "room": "W04BUNB-A",
  "status": "ld",
  "gp": "G2P1",
  "egaWeeks": 40,
  "egaDays": 3,
  "dilationCm": 6,
  "lastExam": "2025-09-10T10:45:00Z",
  "membranes": "SROM 08:21",
  "mrp": "Dr W.",
  "nurse": "RN K.",
  "gbs": "Done/Neg",
  "stripStatus": "atypical",
  "flags": ["VBAC", "OxytocinRunning"]
}
```

* `POST /transfer`

  * **Req:** `{ encounterId: uuid, toStatus: enum, room?: string }`
  * **Res:** `200 BoardCard`
  * **Errors:** `404 not_found`, `422 invalid_transition`

### 3.4 Delivery

* `POST /delivery/start`

  * **Req:** `{ encounterId: uuid }`
  * **Res:** `200 { deliveryId: uuid }`

* `GET /delivery/{deliveryId}` → full `delivery` incl. `babies[]`

* `PATCH /delivery/{deliveryId}`

  * **Req:** Partial JSON matching delivery fields (unknown keys → 422)
  * **Res:** `200 delivery`

* `POST /delivery/{deliveryId}/baby`

  * **Req:** `BabyUpsert` (identified by `label`)
  * **Res:** `200 baby`

* `POST /delivery/{deliveryId}/complete`

  * **Res (success):** `200 { completed: true, completed_by, completed_ts }`
  * **Res (fail):** `422 { missing: [ { path, because } ] }`

### 3.5 Exports

* `GET /pdf/delivery/{deliveryId}` → `application/pdf`
* `GET /born/{deliveryId}/csv` → `text/csv; charset=utf-8`

### 3.6 Errors (shape)

```json
{ "error": "string", "details": any }
```

Standard codes: 400, 401, 403, 404, 409, 422, 500.

---

## 4) Transfer Logic (Allowed Transitions)

**Normal path:**

```
triage → admitted → ld → or → recovery → postpartum → discharged
```

**Permitted skips:**

* `triage → or` (emergent C/S)
* `ld → postpartum` (no OR)
* `* → discharged` (from any state)

**Forbidden examples:**

* `postpartum → ld`
* `recovery → triage`

Validation should enforce allowed transitions; allow ADMIN override with `?force=true` (MVP optional).

---

## 5) UI Contracts (Frontend expectations)

* **Autosave cadence:** on blur for inputs, immediate PATCH; debounce 300ms.
* **APGAR timers:** when `birth_datetime` is set, start local timers for 1, 5, 10 min with toast reminders; allow manual override of timestamps.
* **Dystocia panel:** hidden until `shoulder_dystocia=true`.
* **Review page:** call `/complete`; render server-returned `missing[]` in a checklist.

---

## 6) Validation Rules (Hard Stops on Complete)

### 6.1 Maternal & Labour (Delivery-level)

* `maternal_fever`: required (boolean)
* `antibiotics_before_birth`: required (boolean)

  * If `true` ⇒ `antibiotics_last_datetime` required
* `vbac_eligible`: required (boolean)

  * If `true` ⇒ `vbac_attempted` required (boolean)
* If **induced** (i.e., `induction_methods` not empty) ⇒ `induction_reason` required
* `fetal_surveillance`: min 1 value
* `pain_management`: min 1 value
* `rom_type`: required; if `rom_type != 'Intact'` ⇒ `rom_datetime` required
* `start_labor_ts`: required
* If `delivery_type in ('vaginal','assisted')` ⇒ `fully_dilated_ts` and `pushing_start_ts` required
* If `delivery_type == 'cs'` ⇒ `cs_stage`, `cs_dilation_cm`, `cs_type` required
* `staff_caught_baby`: required (non-empty)
* `other_staff`: required (allow empty? **No**, require at least 1 where feasible)
* `instruments_count`, `needles_count`, `sponges_count`: required integers (≥0)
* `complications`: required; allow value `"None"`

### 6.2 Baby-level (per baby A/B/C)

* `birth_datetime`: required
* `ega_at_delivery_weeks`: required; `ega_at_delivery_days` required (0–6)
* `sex`: required (`female|male|ambiguous`)
* `weight_g`: required (>300 and <7000)
* `length_cm`: required (20–70)
* `head_circum_cm`: required (25–45)
* `assisted_delivery`: required (boolean)
* `apgar_1`, `apgar_5`: required (0–10); `apgar_10` optional per policy
* `shoulder_dystocia`: required (boolean)

  * If `true` ⇒ `dystocia_length_sec` (≥0), `dystocia_interventions[]` (≥1), `dystocia_complications[]` (≥0; allow `"None"` if none)
* `resus_steps[]`: required (can be empty array = None)
* `delayed_cord_clamping`: required (boolean)

  * If `true` ⇒ `dcc_duration_min` (1–5 typical; allow 0–30 for flexibility)
* `cord_gas_taken`: required (boolean)

  * If `true` ⇒ accept optional `arterial_pH` (6.8–7.4), `venous_pH` (7.0–7.5)
* `positioned_to_breastfeed`: required (boolean)
* `skin_to_skin`: required (boolean)
* `neonatal_complications[]`: required; allow `"None"`
* `id_bands_verified`: required (boolean)

  * If `true` ⇒ `id_bands_verified_by` required (string)
* `transfer_to_nicu`: required (boolean)

### 6.3 Cross-field logic (advisory warnings, not hard stops)

* If `delivery_type='assisted'` and `episiotomy='None'` + `laceration='None'` → warn (not error)
* If `maternal_fever=true` and `antibiotics_before_birth=false` → warn
* If `birth_datetime < start_labor_ts` → error
* If `fully_dilated_ts < start_labor_ts` or `pushing_start_ts < fully_dilated_ts` → error

**Server response on fail**

```json
{
  "missing": [
    { "path": "antibiotics_last_datetime", "because": "antibiotics_before_birth=true" },
    { "path": "baby[A].apgar_1", "because": "required" }
  ]
}
```

---

## 7) BORN CSV Mapping (Draft)

**Endpoint:** `GET /api/born/{deliveryId}/csv` → one row per baby

**Columns (draft; adjust with real spec):**

* `MRN`
* `DeliveryID`
* `BabyLabel` (A/B/C)
* `BirthDateTime`
* `GAWeeks` `GADays`
* `DeliveryType`
* `InductionMethods` (pipe-joined)
* `InductionReason`
* `ROMType` `ROMDateTime`
* `MaternalFever`
* `AntibioticsBeforeBirth` `AntibioticsLastDateTime`
* `PainManagement` (pipe-joined)
* `FetalSurveillance` (pipe-joined)
* `Laceration` `Episiotomy`
* `CSStage` `CSDilation` `CSType`
* `Apgar1` `Apgar5` `Apgar10`
* `ResusSteps` (pipe-joined)
* `DCC` `DCCMinutes`
* `CordGasTaken` `Art_pH` `Ven_pH`
* `Sex` `BirthWeight_g` `Length_cm` `HeadCircum_cm`
* `ShoulderDystocia` `DystociaLengthSec` `DystociaInterventions` `DystociaComplications`
* `PositionedToBreastfeed` `SkinToSkin`
* `NeonatalComplications`
* `IDBandsVerified` `IDBandsVerifiedBy`
* `TransferToNICU`
* `StaffCaughtBaby` `OtherStaff`

**Rules:**

* Booleans as `Yes/No`
* Arrays as pipe `|` delimited
* Date-times as ISO 8601 (`YYYY-MM-DDTHH:mm:ssZ`)

---

## 8) PDF Summary Layout (Delivery)

**Header:** MRN • Room • GA (weeks+days) • G/P • MRP • Nurse • Delivery Type • Birth Date/Time per baby

**Maternal & Labour:** induction/augmentation, surveillance, pain, ROM+time, start/FD/pushing times, fever/antibiotics (with last dose time), VBAC eligibility/attempt, complications (or None)

**Baby A/B/C:** sex, weight, length, HC, APGARs table, resus steps, DCC (min), cord gases (if taken), dystocia (if any), neonatal complications (or None), bands verified/by, transfer to NICU

**Staff & Counts:** staff caught baby, others, instruments/needles/sponges

**Footer:** Generated by <user> on <timestamp>; system version.

---

## 9) Non-Functional Requirements

* **Performance:** `/board` in < 300ms for 50 patients.
* **Resilience:** Graceful retries on autosave failures; toast and visual badge for unsaved fields.
* **Security:** HTTPS (when deployed), JWT-only, least-privilege per role.
* **Audit:** Every mutation recorded; include before/after diff in payload where practical.

---

## 10) Open Questions (parking lot)

* Exact BORN column dictionary (replace draft when obtained)
* MAR/antibiotics auto-fill (future integration)
* ADT feeds inbound/outbound via Mirth (v1.1)
* Meditech write-back for transfers (v1.1)

---

## 11) Sample Objects

### 11.1 BoardCard

```json
{
  "encounterId": "0b1c...",
  "patientId": "a9d2...",
  "mrn": "H001595249",
  "displayName": "J.D.",
  "room": "W04BUNB-A",
  "status": "ld",
  "gp": "G2P1",
  "egaWeeks": 40,
  "egaDays": 5,
  "dilationCm": 6,
  "lastExam": "2025-09-10T10:45:00Z",
  "membranes": "SROM 08:21",
  "mrp": "Dr Wong",
  "nurse": "RN K",
  "gbs": "Neg",
  "stripStatus": "atypical",
  "flags": ["VBAC", "OxytocinRunning"]
}
```

### 11.2 Completion failure

```json
{
  "missing": [
    { "path": "antibiotics_last_datetime", "because": "antibiotics_before_birth=true" },
    { "path": "baby[A].apgar_1", "because": "required" },
    { "path": "rom_datetime", "because": "rom_type != 'Intact'" }
  ]
}
```

---

**End of spec.**