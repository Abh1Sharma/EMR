import { 
  ClipboardCheck, Calendar, Heart, Clock, User, ArrowRight
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { getPatientVisits, type Visit } from '@/utils/visitManager'

interface VisitSummaryProps {
  patientId?: string
}

export default function VisitSummary({ patientId }: VisitSummaryProps) {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<'previous' | 'future'>('previous')
  const [visits, setVisits] = useState<Visit[]>([])

  // Load visits for the patient
  useEffect(() => {
    if (patientId) {
      const patientVisits = getPatientVisits(patientId)
      setVisits(patientVisits)
    }
  }, [patientId])

  const handleVisitClick = (visitId: string, status: string) => {
    const visit = visits.find(v => v.id === visitId)
    if (!visit) return

    if (status === 'future' || visit.status === 'scheduled') {
      // For future/scheduled visits, navigate to ongoing prenatal visit form (OPR Part 3)
      // This will be a new visit that can be filled out and signed off
      navigate(`/prenatal/chart/${visit.patientId}/opr?tab=part3&visitId=${visitId}&canEdit=true&isCompleted=false&isNewVisit=true`)
    } else {
      // For completed visits, navigate to the specific saved visit data
      // Pass editing permissions as URL parameters
      const canEdit = visit.canEdit ? 'true' : 'false'
      const isCompleted = visit.isCompleted ? 'true' : 'false'
      navigate(`/prenatal/chart/${visit.patientId}/opr?tab=part3&visitId=${visitId}&canEdit=${canEdit}&isCompleted=${isCompleted}`)
    }
  }
  // Function to calculate gestational age based on date
  const calculateGestationalAge = (visitDate: string) => {
    const currentDate = new Date('2024-01-15') // Current date for calculation
    const visit = new Date(visitDate)
    const diffTime = visit.getTime() - currentDate.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    const weeks = Math.floor(diffDays / 7)
    const days = diffDays % 7
    
    // Assuming current GA is 32+3, calculate future GA
    const currentWeeks = 32
    const currentDays = 3
    const totalCurrentDays = currentWeeks * 7 + currentDays
    const totalFutureDays = totalCurrentDays + diffDays
    const futureWeeks = Math.floor(totalFutureDays / 7)
    const futureDays = totalFutureDays % 7
    
    return `${futureWeeks}+${futureDays}`
  }


  // Separate visits into previous and future based on status and date
  const today = new Date().toISOString().split('T')[0]
  const previousVisits = visits.filter(visit => 
    visit.status === 'completed' || 
    (visit.status === 'scheduled' && visit.date < today)
  ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  
  const futureVisits = visits.filter(visit => 
    visit.status === 'scheduled' && visit.date >= today
  ).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  
  const currentVisits = activeTab === 'previous' ? previousVisits : futureVisits

  return (
    <div className="space-y-8">
      {/* Header Card */}
      <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl p-6 text-white shadow-xl">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-white/20 rounded-xl">
            <ClipboardCheck className="h-8 w-8" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Visit Summary</h2>
            <p className="text-purple-100">All signed-off prenatal visits and scheduled appointments for this patient</p>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            <button
              onClick={() => setActiveTab('previous')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                activeTab === 'previous'
                  ? 'border-purple-500 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <ClipboardCheck className="h-5 w-5" />
                <span>Previous Visits ({previousVisits.length})</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('future')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                activeTab === 'future'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <Calendar className="h-5 w-5" />
                <span>Future Appointments ({futureVisits.length})</span>
              </div>
            </button>
          </nav>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center">
            <div className={`p-3 rounded-lg ${
              activeTab === 'previous' ? 'bg-purple-100' : 'bg-blue-100'
            }`}>
              <Calendar className={`h-6 w-6 ${
                activeTab === 'previous' ? 'text-purple-600' : 'text-blue-600'
              }`} />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">
                {activeTab === 'previous' ? 'Completed Visits' : 'Scheduled Visits'}
              </p>
              <p className="text-2xl font-bold text-gray-900">{currentVisits.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <Heart className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Current GA</p>
              <p className="text-2xl font-bold text-gray-900">32+3</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center">
            <div className="p-3 bg-yellow-100 rounded-lg">
              <Clock className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">
                {activeTab === 'previous' ? 'Last Visit' : 'Next Appointment'}
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {activeTab === 'previous' 
                  ? previousVisits[0]?.date ? new Date(previousVisits[0].date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'N/A'
                  : futureVisits[0]?.date ? new Date(futureVisits[0].date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'N/A'
                }
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg">
              <User className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Primary Provider</p>
              <p className="text-lg font-bold text-gray-900">Dr. Smith</p>
            </div>
          </div>
        </div>
      </div>

      {/* Visits List */}
      <div className="space-y-4">
        {currentVisits.length === 0 ? (
          <div className="text-center py-12">
            <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <Calendar className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {activeTab === 'previous' ? 'No Previous Visits' : 'No Future Appointments'}
            </h3>
            <p className="text-gray-500">
              {activeTab === 'previous' 
                ? 'No completed visits found for this patient.' 
                : 'No future appointments scheduled for this patient.'
              }
            </p>
          </div>
        ) : (
          currentVisits.map((visit, index) => (
          <div 
            key={visit.id} 
            onClick={() => handleVisitClick(visit.id, visit.status)}
            className={`bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden cursor-pointer hover:shadow-xl transition-all duration-200 group ${
              visit.status === 'future' 
                ? 'hover:border-blue-300 border-blue-200' 
                : 'hover:border-purple-300'
            }`}
          >
            <div className={`px-6 py-4 border-b border-gray-200 ${
              visit.status === 'future' 
                ? 'bg-gradient-to-r from-blue-50 to-blue-100' 
                : 'bg-gradient-to-r from-gray-50 to-gray-100'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className={`p-2 rounded-lg group-hover:opacity-80 transition-colors duration-200 ${
                    visit.status === 'future' 
                      ? 'bg-blue-100 group-hover:bg-blue-200' 
                      : 'bg-purple-100 group-hover:bg-purple-200'
                  }`}>
                    <Calendar className={`h-5 w-5 ${
                      visit.status === 'future' ? 'text-blue-600' : 'text-purple-600'
                    }`} />
                  </div>
                  <div>
                    <h3 className={`text-lg font-semibold transition-colors duration-200 ${
                      visit.status === 'future' 
                        ? 'text-gray-900 group-hover:text-blue-700' 
                        : 'text-gray-900 group-hover:text-purple-700'
                    }`}>
                      {visit.visitNumber || (visit.status === 'future' ? 'Future Appointment' : `Visit #${previousVisits.length - index + 1}`)} - {visit.date}
                    </h3>
                    <div className="flex items-center space-x-3 text-sm text-gray-600">
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
                        {visit.type}
                      </span>
                      <span>GA: {visit.gestationalAge}</span>
                      <span>Provider: {visit.provider}</span>
                      {!visit.canEdit && (
                        <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-medium">
                          View Only
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                    visit.status === 'future' 
                      ? 'bg-blue-100 text-blue-800' 
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {visit.status === 'future' ? 'Future Visit' : 'Completed'}
                  </span>
                  <ArrowRight className={`h-5 w-5 transition-colors duration-200 ${
                    visit.status === 'future' 
                      ? 'text-gray-400 group-hover:text-blue-600' 
                      : 'text-gray-400 group-hover:text-purple-600'
                  }`} />
                </div>
              </div>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Visit Details */}
                <div className="space-y-4">
                  <h4 className="font-semibold text-gray-800 text-sm uppercase tracking-wide">Visit Details</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Chief Complaint:</span>
                      <span className="text-sm font-medium text-gray-900">
                        {visit.chiefComplaint || (visit.status === 'future' ? 'Not specified' : 'N/A')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Gestational Age:</span>
                      <span className="text-sm font-medium text-gray-900">{visit.gestationalAge}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Provider:</span>
                      <span className="text-sm font-medium text-gray-900">{visit.provider}</span>
                    </div>
                  </div>
                </div>

                {/* Next Appointment */}
                <div className="space-y-4">
                  <h4 className="font-semibold text-gray-800 text-sm uppercase tracking-wide">Next Appointment</h4>
                  {visit.nextAppointment ? (
                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <div className="flex items-center">
                        <Calendar className="h-5 w-5 text-blue-600 mr-2" />
                        <span className="text-sm font-medium text-blue-900">
                          {visit.nextAppointment}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500 italic">
                      {visit.status === 'future' ? 'To be scheduled' : 'No next appointment scheduled'}
                    </p>
                  )}
                </div>
              </div>

              {/* Visit Summary & Follow-up - Only show for completed visits */}
              {visit.status === 'completed' && (
                <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold text-gray-800 text-sm uppercase tracking-wide mb-3">Visit Summary</h4>
                    <p className="text-sm text-gray-700 bg-gray-50 p-4 rounded-lg line-clamp-3">{visit.summary}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800 text-sm uppercase tracking-wide mb-3">Follow-up Instructions</h4>
                    <p className="text-sm text-gray-700 bg-gray-50 p-4 rounded-lg line-clamp-3">{visit.followUp}</p>
                  </div>
                </div>
              )}

              {/* Future visit placeholder */}
              {visit.status === 'future' && (
                <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm text-blue-700 text-center italic">
                    This appointment is scheduled for the future. Click to start documenting this visit and complete it when ready.
                  </p>
                </div>
              )}

              {/* Click to view details */}
              <div className={`mt-4 p-3 rounded-lg border ${
                visit.status === 'future' 
                  ? 'bg-blue-50 border-blue-200' 
                  : 'bg-purple-50 border-purple-200'
              }`}>
                <div className={`flex items-center justify-center ${
                  visit.status === 'future' ? 'text-blue-700' : 'text-purple-700'
                }`}>
                  <span className="text-sm font-medium">
                    {visit.status === 'future' ? 'Click to start documenting this visit' : 'Click to view signed-off visit details'}
                  </span>
                  <ArrowRight className="h-4 w-4 ml-2" />
                </div>
              </div>
            </div>
          </div>
          ))
        )}
      </div>
    </div>
  )
}
