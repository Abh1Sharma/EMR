export interface Visit {
  id: string
  patientId: string
  visitNumber: string
  date: string
  time: string
  type: 'Initial' | 'Routine' | 'High Risk' | 'Consultation' | 'Emergency'
  provider: string
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled'
  chiefComplaint?: string
  gestationalAge?: string
  canEdit: boolean
  isCompleted: boolean
  isNewVisit: boolean
  createdAt: string
  updatedAt: string
}

export interface PatientVisits {
  patientId: string
  visits: Visit[]
}

// Generate visit number (e.g., Visit #1, Visit #2, etc.)
export const generateVisitNumber = (patientId: string): string => {
  const savedVisits = localStorage.getItem('patientVisits')
  if (!savedVisits) return 'Visit #1'
  
  const patientVisits: PatientVisits[] = JSON.parse(savedVisits)
  const patient = patientVisits.find(p => p.patientId === patientId)
  
  if (!patient || patient.visits.length === 0) return 'Visit #1'
  
  const visitNumbers = patient.visits.map(v => parseInt(v.visitNumber.replace('Visit #', '')))
  const maxNumber = Math.max(...visitNumbers)
  return `Visit #${maxNumber + 1}`
}

// Create a new visit
export const createVisit = (visitData: Omit<Visit, 'id' | 'visitNumber' | 'createdAt' | 'updatedAt'>): Visit => {
  const visitNumber = generateVisitNumber(visitData.patientId)
  const now = new Date().toISOString()
  
  const visit: Visit = {
    ...visitData,
    id: `visit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    visitNumber,
    createdAt: now,
    updatedAt: now
  }
  
  // Save to localStorage
  const savedVisits = localStorage.getItem('patientVisits')
  let patientVisits: PatientVisits[] = savedVisits ? JSON.parse(savedVisits) : []
  
  const existingPatientIndex = patientVisits.findIndex(p => p.patientId === visitData.patientId)
  
  if (existingPatientIndex >= 0) {
    patientVisits[existingPatientIndex].visits.push(visit)
  } else {
    patientVisits.push({
      patientId: visitData.patientId,
      visits: [visit]
    })
  }
  
  localStorage.setItem('patientVisits', JSON.stringify(patientVisits))
  return visit
}

// Get visits for a specific patient
export const getPatientVisits = (patientId: string): Visit[] => {
  const savedVisits = localStorage.getItem('patientVisits')
  if (!savedVisits) return []
  
  const patientVisits: PatientVisits[] = JSON.parse(savedVisits)
  const patient = patientVisits.find(p => p.patientId === patientId)
  
  return patient ? patient.visits : []
}

// Get all visits (for calendar view)
export const getAllVisits = (): Visit[] => {
  const savedVisits = localStorage.getItem('patientVisits')
  if (!savedVisits) return []
  
  const patientVisits: PatientVisits[] = JSON.parse(savedVisits)
  return patientVisits.flatMap(p => p.visits)
}

// Get visits for a specific date
export const getVisitsForDate = (date: string): Visit[] => {
  const allVisits = getAllVisits()
  return allVisits.filter(visit => visit.date === date)
}

// Get visits for a specific provider
export const getVisitsForProvider = (provider: string): Visit[] => {
  const allVisits = getAllVisits()
  return allVisits.filter(visit => visit.provider === provider)
}

// Get today's visits
export const getTodaysVisits = (): Visit[] => {
  const today = new Date().toISOString().split('T')[0]
  return getVisitsForDate(today)
}

// Update visit status
export const updateVisitStatus = (visitId: string, status: Visit['status']): void => {
  const savedVisits = localStorage.getItem('patientVisits')
  if (!savedVisits) return
  
  const patientVisits: PatientVisits[] = JSON.parse(savedVisits)
  
  for (const patient of patientVisits) {
    const visitIndex = patient.visits.findIndex(v => v.id === visitId)
    if (visitIndex >= 0) {
      patient.visits[visitIndex].status = status
      patient.visits[visitIndex].updatedAt = new Date().toISOString()
      break
    }
  }
  
  localStorage.setItem('patientVisits', JSON.stringify(patientVisits))
}

// Delete visit
export const deleteVisit = (visitId: string): void => {
  const savedVisits = localStorage.getItem('patientVisits')
  if (!savedVisits) return
  
  const patientVisits: PatientVisits[] = JSON.parse(savedVisits)
  
  for (const patient of patientVisits) {
    patient.visits = patient.visits.filter(v => v.id !== visitId)
  }
  
  // Remove patients with no visits
  const filteredPatients = patientVisits.filter(p => p.visits.length > 0)
  
  localStorage.setItem('patientVisits', JSON.stringify(filteredPatients))
}
