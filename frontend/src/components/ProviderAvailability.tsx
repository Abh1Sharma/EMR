import { useState, useEffect } from 'react'
import { Calendar, Clock, User, Plus, Search, X, RefreshCw } from 'lucide-react'
import { useNavigate, useLocation } from 'react-router-dom'
import { createVisit, getVisitsForDate, updateVisitStatus, type Visit } from '@/utils/visitManager'

interface ProviderAvailabilityProps {
  onPatientSelect?: (patient: any) => void
}

interface TimeSlot {
  id: string
  time: string
  available: boolean
  patientName?: string
  patientId?: string
  appointmentType?: string
}

interface DaySchedule {
  date: string
  slots: TimeSlot[]
}

export default function ProviderAvailability({ onPatientSelect }: ProviderAvailabilityProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [selectedProvider, setSelectedProvider] = useState('Dr. Smith')
  const [showScheduleModal, setShowScheduleModal] = useState(false)
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<TimeSlot | null>(null)
  const [showPatientSearch, setShowPatientSearch] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [preSelectedPatient, setPreSelectedPatient] = useState<any>(null)

  const providers = [
    { id: 'dr-smith', name: 'Dr. Smith', color: 'bg-blue-500' },
    { id: 'dr-johnson', name: 'Dr. Johnson', color: 'bg-green-500' },
    { id: 'dr-brown', name: 'Dr. Brown', color: 'bg-purple-500' }
  ]

  // Check for pre-selected patient from navigation state
  useEffect(() => {
    if (location.state?.selectedPatient) {
      setPreSelectedPatient(location.state.selectedPatient)
      if (location.state.selectedDoctor) {
        setSelectedProvider(location.state.selectedDoctor)
      }
    }
  }, [location.state])

  // Mock schedule data
  const [scheduleData, setScheduleData] = useState<DaySchedule[]>([
    {
      date: '2024-01-15',
      slots: [
        { id: '1', time: '9:00 AM', available: true },
        { id: '2', time: '9:30 AM', available: false, patientName: 'Sarah Johnson', patientId: '1', appointmentType: 'Routine' },
        { id: '3', time: '10:00 AM', available: true },
        { id: '4', time: '10:30 AM', available: true },
        { id: '5', time: '11:00 AM', available: false, patientName: 'Emily Davis', patientId: '2', appointmentType: 'High Risk' },
        { id: '6', time: '11:30 AM', available: true },
        { id: '7', time: '1:00 PM', available: true },
        { id: '8', time: '1:30 PM', available: true },
        { id: '9', time: '2:00 PM', available: false, patientName: 'Jessica Wilson', patientId: '3', appointmentType: 'Consultation' },
        { id: '10', time: '2:30 PM', available: true },
        { id: '11', time: '3:00 PM', available: true },
        { id: '12', time: '3:30 PM', available: true },
        { id: '13', time: '4:00 PM', available: false, patientName: 'Ashley Miller', patientId: '4', appointmentType: 'Routine' },
        { id: '14', time: '4:30 PM', available: true },
        { id: '15', time: '5:00 PM', available: true }
      ]
    }
  ])

  // Load patients from localStorage for search
  useEffect(() => {
    const savedPatients = localStorage.getItem('comprehensivePatients')
    if (savedPatients) {
      const patients = JSON.parse(savedPatients)
      setSearchResults(patients)
    }
  }, [])

  // Load existing visits for the selected date
  useEffect(() => {
    loadVisitsForDate()
  }, [selectedDate, selectedProvider])

  const loadVisitsForDate = () => {
    const dateStr = selectedDate.toISOString().split('T')[0]
    const existingVisits = getVisitsForDate(dateStr)
    
    // Get patient names from localStorage
    const savedPatients = localStorage.getItem('comprehensivePatients')
    const patients = savedPatients ? JSON.parse(savedPatients) : []
    
    // Update schedule with existing visits
    const updatedSchedule = scheduleData.map(day => ({
      ...day,
      slots: day.slots.map(slot => {
        const existingVisit = existingVisits.find(visit => 
          visit.time === slot.time && visit.provider === selectedProvider
        )
        
        if (existingVisit) {
          const patient = patients.find((p: any) => p.id === existingVisit.patientId)
          return {
            ...slot,
            available: false,
            patientName: patient ? `${patient.firstName} ${patient.lastName}` : `Patient #${existingVisit.patientId}`,
            patientId: existingVisit.patientId,
            appointmentType: existingVisit.type,
            visitId: existingVisit.id
          }
        }
        return slot
      })
    }))
    
    setScheduleData(updatedSchedule)
  }

  const handleTimeSlotClick = (slot: TimeSlot) => {
    if (slot.available) {
      setSelectedTimeSlot(slot)
      if (preSelectedPatient) {
        // If patient is pre-selected, directly schedule them
        handlePatientSelect(preSelectedPatient)
      } else {
        setShowScheduleModal(true)
      }
    }
  }

  const handleCurrentPatient = () => {
    setShowScheduleModal(false)
    setShowPatientSearch(true)
  }

  const handleNewPatient = () => {
    setShowScheduleModal(false)
    navigate('/prenatal/chart/create')
  }

  const handlePatientSearch = (query: string) => {
    setSearchQuery(query)
    if (query.length > 0) {
      const savedPatients = localStorage.getItem('comprehensivePatients')
      if (savedPatients) {
        const patients = JSON.parse(savedPatients)
        const filtered = patients.filter((patient: any) =>
          `${patient.firstName} ${patient.lastName}`.toLowerCase().includes(query.toLowerCase()) ||
          patient.healthCardNumber.includes(query)
        )
        setSearchResults(filtered)
      }
    } else {
      setSearchResults([])
    }
  }

  const handlePatientSelect = (patient: any) => {
    if (selectedTimeSlot) {
      // Create a visit record for this appointment
      const appointmentDate = selectedDate.toISOString().split('T')[0]
      const visit = createVisit({
        patientId: patient.id,
        date: appointmentDate,
        time: selectedTimeSlot.time,
        type: 'Routine', // Default type, could be made configurable
        provider: selectedProvider,
        status: 'scheduled',
        chiefComplaint: 'Scheduled appointment',
        gestationalAge: patient.gestationalAge || '',
        canEdit: true,
        isCompleted: false,
        isNewVisit: true
      })

      // Update the schedule with the selected patient
      const updatedSchedule = scheduleData.map(day => ({
        ...day,
        slots: day.slots.map(slot => 
          slot.id === selectedTimeSlot.id 
            ? { ...slot, available: false, patientName: `${patient.firstName} ${patient.lastName}`, patientId: patient.id, appointmentType: 'Routine', visitId: visit.id }
            : slot
        )
      }))
      setScheduleData(updatedSchedule)
      
      if (onPatientSelect) {
        onPatientSelect(patient)
      }

      // Show success message
      alert(`Appointment scheduled successfully!\n\nPatient: ${patient.firstName} ${patient.lastName}\nDate: ${appointmentDate}\nTime: ${selectedTimeSlot.time}\nProvider: ${selectedProvider}\nVisit: ${visit.visitNumber}`)
      
      // Refresh the calendar to show the new appointment
      loadVisitsForDate()
    }
    setShowPatientSearch(false)
    setSearchQuery('')
    setSelectedTimeSlot(null)
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })
  }

  const getCurrentDaySchedule = () => {
    const dateStr = selectedDate.toISOString().split('T')[0]
    return scheduleData.find(day => day.date === dateStr) || { date: dateStr, slots: [] }
  }

  const currentDaySchedule = getCurrentDaySchedule()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-white/20 rounded-xl">
              <Calendar className="h-8 w-8" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Provider Availability</h2>
              <p className="text-blue-100">Schedule appointments and manage provider calendars</p>
            </div>
          </div>
          <button
            onClick={loadVisitsForDate}
            className="p-3 bg-white/20 rounded-xl hover:bg-white/30 transition-colors duration-200"
            title="Refresh calendar"
          >
            <RefreshCw className="h-6 w-6" />
          </button>
        </div>
      </div>

      {/* Pre-selected Patient Banner */}
      {preSelectedPatient && (
        <div className="bg-green-50 border border-green-200 rounded-2xl p-4">
          <div className="flex items-center space-x-3">
            <User className="h-5 w-5 text-green-600" />
            <div>
              <p className="font-semibold text-green-900">
                Scheduling for: {preSelectedPatient.firstName} {preSelectedPatient.lastName}
              </p>
              <p className="text-sm text-green-700">
                Health Card: {preSelectedPatient.healthCardNumber} | GA: {preSelectedPatient.gestationalAge} weeks
              </p>
            </div>
            <button
              onClick={() => setPreSelectedPatient(null)}
              className="ml-auto text-green-600 hover:text-green-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {/* Provider Selection */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Provider</h3>
        <div className="flex space-x-4">
          {providers.map((provider) => (
            <button
              key={provider.id}
              onClick={() => setSelectedProvider(provider.name)}
              className={`px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${
                selectedProvider === provider.name
                  ? `${provider.color} text-white shadow-lg`
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {provider.name}
            </button>
          ))}
        </div>
      </div>

      {/* Date Selection */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Date</h3>
        <div className="flex items-center space-x-4">
          <input
            type="date"
            value={selectedDate.toISOString().split('T')[0]}
            onChange={(e) => setSelectedDate(new Date(e.target.value))}
            className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <span className="text-gray-600 font-medium">
            {formatDate(selectedDate)}
          </span>
        </div>
      </div>

      {/* Time Slots Grid */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">
            {selectedProvider} - {formatDate(selectedDate)}
          </h3>
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-green-100 border-2 border-green-500 rounded"></div>
              <span className="text-gray-600">Available</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-red-100 border-2 border-red-500 rounded"></div>
              <span className="text-gray-600">Booked</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 md:grid-cols-5 gap-4">
          {currentDaySchedule.slots.map((slot) => (
            <button
              key={slot.id}
              onClick={() => handleTimeSlotClick(slot)}
              disabled={!slot.available}
              className={`p-4 rounded-xl text-center transition-all duration-200 ${
                slot.available
                  ? 'bg-green-50 border-2 border-green-200 text-green-700 hover:bg-green-100 hover:border-green-300'
                  : 'bg-red-50 border-2 border-red-200 text-red-700 cursor-not-allowed'
              }`}
            >
              <div className="font-semibold">{slot.time}</div>
              {!slot.available && (
                <div className="text-xs mt-1">
                  <div className="font-medium">{slot.patientName}</div>
                  <div className="text-red-500">{slot.appointmentType}</div>
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Schedule Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Schedule Appointment</h3>
              <button
                onClick={() => setShowScheduleModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              <p className="text-gray-600">
                Schedule appointment for <strong>{selectedTimeSlot?.time}</strong> with <strong>{selectedProvider}</strong>
              </p>
              
              <div className="space-y-3">
                <button
                  onClick={handleCurrentPatient}
                  className="w-full flex items-center justify-center space-x-3 px-6 py-4 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors duration-200"
                >
                  <Search className="h-5 w-5" />
                  <span>Current Patient</span>
                </button>
                
                <button
                  onClick={handleNewPatient}
                  className="w-full flex items-center justify-center space-x-3 px-6 py-4 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors duration-200"
                >
                  <Plus className="h-5 w-5" />
                  <span>New Patient</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Patient Search Modal */}
      {showPatientSearch && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 max-w-2xl w-full mx-4 max-h-[80vh] overflow-hidden">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Search Patient</h3>
              <button
                onClick={() => setShowPatientSearch(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Search by name or health card number..."
                value={searchQuery}
                onChange={(e) => handlePatientSearch(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              
              <div className="max-h-96 overflow-y-auto">
                {searchResults.length > 0 ? (
                  <div className="space-y-2">
                    {searchResults.map((patient) => (
                      <button
                        key={patient.id}
                        onClick={() => handlePatientSelect(patient)}
                        className="w-full text-left p-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors duration-200"
                      >
                        <div className="font-semibold text-gray-900">
                          {patient.firstName} {patient.lastName}
                        </div>
                        <div className="text-sm text-gray-600">
                          Health Card: {patient.healthCardNumber} | Age: {patient.age} | GA: {patient.gestationalAge} weeks
                        </div>
                      </button>
                    ))}
                  </div>
                ) : searchQuery.length > 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    No patients found matching "{searchQuery}"
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    Start typing to search for patients
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
