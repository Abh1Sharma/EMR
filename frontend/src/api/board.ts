import apiClient from './client'
import { BoardCard, TransferRequest, EncounterStatus } from '@/types'

export const boardApi = {
  getBoard: async (params?: {
    status?: EncounterStatus
    search?: string
  }): Promise<BoardCard[]> => {
    const response = await apiClient.get<BoardCard[]>('/board', { params })
    return response.data
  },

  transferPatient: async (transferRequest: TransferRequest): Promise<BoardCard> => {
    const response = await apiClient.post<BoardCard>('/transfer', transferRequest)
    return response.data
  },
}