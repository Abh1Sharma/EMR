export interface User {
  id: string
  email: string
  displayName: string
  role: UserRole
  isActive: boolean
  createdAt: string
}

export type UserRole = 'RN' | 'OB' | 'CLERK' | 'EDUCATOR' | 'ADMIN'

export type EncounterStatus = 'triage' | 'admitted' | 'ld' | 'or' | 'recovery' | 'postpartum' | 'discharged'

export type StripStatus = 'normal' | 'atypical' | 'abnormal'

export type DeliveryType = 'vaginal' | 'assisted' | 'cs'

export type Sex = 'female' | 'male' | 'ambiguous'

export interface BoardCard {
  encounterId: string
  patientId: string
  mrn: string
  displayName: string
  room: string
  status: EncounterStatus
  gp?: string
  egaWeeks?: number
  egaDays?: number
  dilationCm?: number
  lastExam?: string
  membranes?: string
  mrp?: string
  nurse?: string
  gbs?: string
  stripStatus?: StripStatus
  flags: string[]
}

export interface TransferRequest {
  encounterId: string
  toStatus: EncounterStatus
  room?: string
}

export interface Patient {
  id: string
  mrn: string
  displayName: string
  dob?: string
  gp?: string
  egaWeeks?: number
  egaDays?: number
  createdAt: string
}

export interface Encounter {
  id: string
  patientId: string
  status: EncounterStatus
  room: string
  attending?: string
  nurse?: string
  lastExamTs?: string
  dilationCm?: number
  membranes?: string
  gbs?: string
  stripStatus?: StripStatus
  flags: string[]
  createdAt: string
  updatedAt?: string
}

export interface Baby {
  id: string
  deliveryId: string
  label: string
  sex?: Sex
  birthDatetime?: string
  egaAtDeliveryWeeks?: number
  egaAtDeliveryDays?: number
  weightG?: number
  lengthCm?: number
  headCircumCm?: number
  presentation?: string
  assistedDelivery?: boolean
  shoulderDystocia?: boolean
  dystociaLengthSec?: number
  dystociaInterventions: string[]
  dystociaComplications: string[]
  apgar1?: number
  apgar5?: number
  apgar10?: number
  resusSteps: string[]
  delayedCordClamping?: boolean
  dccDurationMin?: number
  cordGasTaken?: boolean
  cordGasArterialPH?: number
  cordGasVenousPH?: number
  positionedToBreastfeed?: boolean
  skinToSkin?: boolean
  neonatalComplications: string[]
  idBandsVerified?: boolean
  idBandsVerifiedBy?: string
  transferToNicu?: boolean
  createdAt: string
  updatedAt?: string
}

export interface Delivery {
  id: string
  encounterId: string
  deliveryType?: DeliveryType
  csStage?: string
  csDilationCm?: number
  csType?: string
  inductionMethods: string[]
  inductionReason?: string
  augmentationMethods: string[]
  fetalSurveillance: string[]
  painManagement: string[]
  romType?: string
  romDatetime?: string
  maternalFever?: boolean
  antibioticsBeforeBirth?: boolean
  antibioticsLastDatetime?: string
  vbacEligible?: boolean
  vbacAttempted?: boolean
  laceration?: string
  episiotomy?: string
  startLaborTs?: string
  fullyDilatedTs?: string
  pushingStartTs?: string
  placentaDatetime?: string
  complications: string[]
  instrumentsCount: number
  needlesCount: number
  spongesCount: number
  staffCaughtBaby?: string
  otherStaff: string[]
  babies: Baby[]
  completed: boolean
  completedBy?: string
  completedTs?: string
  createdAt: string
  updatedAt?: string
}

export interface ValidationError {
  path: string
  because: string
}

export interface ValidationWarning {
  path: string
  message: string
}

export interface CompletionValidationResponse {
  missing: ValidationError[]
  warnings: ValidationWarning[]
}

export interface CompletionSuccessResponse {
  completed: boolean
  completedBy: string
  completedTs: string
}

export interface AuthResponse {
  token: string
  role: UserRole
  displayName: string
  exp: string
}

export interface LoginRequest {
  email: string
  password: string
}