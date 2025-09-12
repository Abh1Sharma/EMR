import { apiClient } from './client'
import { 
  PrenatalVisit, 
  PrenatalVisitCreate, 
  PrenatalVisitUpdate, 
  PrenatalVisitSummary,
  PrenatalVitals,
  PrenatalVitalsCreate,
  ObstetricAssessment,
  ObstetricAssessmentCreate,
  GestationalAgeCalculation,
  RiskAssessment
} from '@/types'

export const prenatalApi = {
  // Visit management
  createVisit: async (visitData: PrenatalVisitCreate): Promise<PrenatalVisit> => {
    const response = await apiClient.post('/prenatal/visits', visitData)
    return response.data
  },

  getVisits: async (params?: {
    patientId?: string
    visitType?: string
    startDate?: string
    endDate?: string
  }): Promise<PrenatalVisitSummary[]> => {
    const response = await apiClient.get('/prenatal/visits', { params })
    return response.data
  },

  getVisit: async (visitId: string): Promise<PrenatalVisit> => {
    const response = await apiClient.get(`/prenatal/visits/${visitId}`)
    return response.data
  },

  updateVisit: async (visitId: string, visitData: PrenatalVisitUpdate): Promise<PrenatalVisit> => {
    const response = await apiClient.patch(`/prenatal/visits/${visitId}`, visitData)
    return response.data
  },

  // Vitals management
  addVitals: async (visitId: string, vitalsData: PrenatalVitalsCreate): Promise<PrenatalVitals> => {
    const response = await apiClient.post(`/prenatal/visits/${visitId}/vitals`, vitalsData)
    return response.data
  },

  // Obstetric assessment
  addAssessment: async (visitId: string, assessmentData: ObstetricAssessmentCreate): Promise<ObstetricAssessment> => {
    const response = await apiClient.post(`/prenatal/visits/${visitId}/assessment`, assessmentData)
    return response.data
  },

  // Gestational age calculation
  calculateGestationalAge: async (patientId: string, lmp?: string): Promise<GestationalAgeCalculation> => {
    const params = lmp ? { lmp } : {}
    const response = await apiClient.get(`/prenatal/patients/${patientId}/gestational-age`, { params })
    return response.data
  },

  // Risk assessment
  assessRisk: async (patientId: string): Promise<RiskAssessment> => {
    const response = await apiClient.get(`/prenatal/patients/${patientId}/risk-assessment`)
    return response.data
  }
}
