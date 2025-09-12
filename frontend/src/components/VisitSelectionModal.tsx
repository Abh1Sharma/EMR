import React, { useState } from 'react'
import { X, Plus, Calendar, Clock, ChevronDown, ChevronUp } from 'lucide-react'

interface Visit {
  id: string
  visitNumber: string
  date: string
  type: string
  status: 'completed' | 'future'
  gestationalAge?: number
  provider?: string
  canEdit?: boolean
}

interface VisitSelectionModalProps {
  isOpen: boolean
  onClose: () => void
  patientName: string
  patientId: string
  onSelectVisit: (visitId: string, isNewVisit: boolean, isFuture: boolean) => void
  onNewVisit: () => void
}

export default function VisitSelectionModal({
  isOpen,
  onClose,
  patientName,
  patientId,
  onSelectVisit,
  onNewVisit
}: VisitSelectionModalProps) {
  const [showPreviousVisits, setShowPreviousVisits] = useState(false)

  // Mock data - in real app, this would come from API
  const futureVisits: Visit[] = [
    {
      id: 'future-1',
      visitNumber: 'Visit #4',
      date: '2024-02-15',
      type: 'Routine',
      status: 'future',
      gestationalAge: 28
    },
    {
      id: 'future-2',
      visitNumber: 'Visit #5',
      date: '2024-02-22',
      type: 'High Risk',
      status: 'future',
      gestationalAge: 30
    }
  ]

  const previousVisits: Visit[] = [
    {
      id: 'prev-1',
      visitNumber: 'Visit #1',
      date: '2024-01-15',
      type: 'Initial',
      status: 'completed',
      gestationalAge: 12,
      provider: 'Dr. Smith',
      canEdit: true
    },
    {
      id: 'prev-2',
      visitNumber: 'Visit #2',
      date: '2024-01-29',
      type: 'Routine',
      status: 'completed',
      gestationalAge: 16,
      provider: 'Dr. Smith',
      canEdit: false
    },
    {
      id: 'prev-3',
      visitNumber: 'Visit #3',
      date: '2024-02-08',
      type: 'Consultation',
      status: 'completed',
      gestationalAge: 24,
      provider: 'Dr. Johnson',
      canEdit: true
    }
  ]

  const handleVisitClick = (visit: Visit) => {
    onSelectVisit(visit.id, false, visit.status === 'future')
    onClose()
  }

  const handleNewVisitClick = () => {
    onNewVisit()
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">Select Visit</h2>
            <p className="text-blue-100 text-sm">{patientName}</p>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:text-blue-200 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* New Visit Button */}
          <div className="bg-green-50 border border-green-200 rounded-xl p-4">
            <button
              onClick={handleNewVisitClick}
              className="w-full flex items-center justify-center space-x-3 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-4 rounded-xl transition-colors duration-200"
            >
              <Plus className="h-5 w-5" />
              <span>Start New Visit</span>
            </button>
            <p className="text-green-700 text-sm text-center mt-2">
              Create a new prenatal visit for this patient
            </p>
          </div>

          {/* Future Appointments */}
          {futureVisits.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-blue-600" />
                <span>Future Appointments</span>
                <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                  {futureVisits.length}
                </span>
              </h3>
              <div className="space-y-2">
                {futureVisits.map((visit) => (
                  <button
                    key={visit.id}
                    onClick={() => handleVisitClick(visit)}
                    className="w-full text-left bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl p-4 transition-colors duration-200"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-blue-900">{visit.visitNumber}</div>
                        <div className="text-sm text-blue-700">
                          {visit.date} • {visit.type} • GA: {visit.gestationalAge} weeks
                        </div>
                      </div>
                      <Clock className="h-5 w-5 text-blue-600" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Previous Visits */}
          <div className="space-y-3">
            <button
              onClick={() => setShowPreviousVisits(!showPreviousVisits)}
              className="w-full flex items-center justify-between text-left bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl p-4 transition-colors duration-200"
            >
              <div className="flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-gray-600" />
                <span className="text-lg font-semibold text-gray-800">Previous Visits</span>
                <span className="bg-gray-200 text-gray-700 text-xs px-2 py-1 rounded-full">
                  {previousVisits.length}
                </span>
              </div>
              {showPreviousVisits ? (
                <ChevronUp className="h-5 w-5 text-gray-600" />
              ) : (
                <ChevronDown className="h-5 w-5 text-gray-600" />
              )}
            </button>

            {showPreviousVisits && (
              <div className="space-y-2 ml-4">
                {previousVisits.map((visit) => (
                  <button
                    key={visit.id}
                    onClick={() => handleVisitClick(visit)}
                    className="w-full text-left bg-white hover:bg-gray-50 border border-gray-200 rounded-xl p-4 transition-colors duration-200"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-gray-900 flex items-center space-x-2">
                          <span>{visit.visitNumber}</span>
                          {!visit.canEdit && (
                            <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full">
                              View Only
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-gray-600">
                          {visit.date} • {visit.type} • GA: {visit.gestationalAge} weeks
                        </div>
                        <div className="text-xs text-gray-500">
                          Provider: {visit.provider}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-green-600 font-medium">Completed</div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 hover:text-gray-800 font-medium transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
