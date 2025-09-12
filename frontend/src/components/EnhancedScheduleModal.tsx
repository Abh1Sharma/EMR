import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { X, Search, Plus, User, Calendar, Clock, Stethoscope } from 'lucide-react'
import { createVisit, type Visit } from '@/utils/visitManager'

interface EnhancedScheduleModalProps {
  isOpen: boolean
  onClose: () => void
  doctorName: string
  nextAvailable: string
  onAppointmentCreated?: () => void
}

const VISIT_TYPES = [
  { id: 'initial', name: 'Initial', duration: 45, color: 'bg-blue-500' },
  { id: 'routine', name: 'Routine', duration: 30, color: 'bg-green-500' },
  { id: 'high-risk', name: 'High Risk', duration: 60, color: 'bg-red-500' },
  { id: 'consultation', name: 'Consultation', duration: 45, color: 'bg-purple-500' },
  { id: 'emergency', name: 'Emergency', duration: 30, color: 'bg-orange-500' }
]

export default function EnhancedScheduleModal({ isOpen, onClose, doctorName, nextAvailable, onAppointmentCreated }: EnhancedScheduleModalProps) {
  const navigate = useNavigate()
  const [step, setStep] = useState<'patient' | 'details' | 'confirmation'>('patient')
  const [selectedPatient, setSelectedPatient] = useState<any>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedTime, setSelectedTime] = useState('')
  const [selectedVisitType, setSelectedVisitType] = useState('')
  const [chiefComplaint, setChiefComplaint] = useState('')

  // Load patients from localStorage for search
  useEffect(() => {
    if (isOpen) {
      const savedPatients = localStorage.getItem('comprehensivePatients')
      if (savedPatients) {
        const patients = JSON.parse(savedPatients)
        console.log('Loaded patients for search:', patients.length)
        setSearchResults(patients)
        setSearchQuery('') // Reset search query to show all patients
      } else {
        console.log('No patients found in localStorage')
        setSearchResults([])
      }
    }
  }, [isOpen])

  const handlePatientSearch = (query: string) => {
    setSearchQuery(query)
    const savedPatients = localStorage.getItem('comprehensivePatients')
    if (savedPatients) {
      const patients = JSON.parse(savedPatients)
      if (query.length > 0) {
        const filtered = patients.filter((patient: any) =>
          `${patient.firstName} ${patient.lastName}`.toLowerCase().includes(query.toLowerCase()) ||
          patient.healthCardNumber.includes(query)
        )
        setSearchResults(filtered)
      } else {
        // Show all patients when no search query
        setSearchResults(patients)
      }
    }
  }

  const handlePatientSelect = (patient: any) => {
    setSelectedPatient(patient)
    setStep('details')
  }

  const handleNewPatient = () => {
    onClose()
    navigate('/prenatal/chart/create')
  }

  const handleBack = () => {
    if (step === 'details') {
      setStep('patient')
    } else if (step === 'confirmation') {
      setStep('details')
    }
  }

  const handleNext = () => {
    if (step === 'details') {
      if (selectedDate && selectedTime && selectedVisitType) {
        setStep('confirmation')
      }
    }
  }

  const handleConfirmBooking = () => {
    if (selectedPatient && selectedDate && selectedTime && selectedVisitType) {
      // Create the visit
      const visit = createVisit({
        patientId: selectedPatient.id,
        date: selectedDate,
        time: selectedTime,
        type: selectedVisitType as Visit['type'],
        provider: doctorName,
        status: 'scheduled',
        chiefComplaint: chiefComplaint || 'Scheduled appointment',
        gestationalAge: selectedPatient.gestationalAge || '',
        canEdit: true,
        isCompleted: false,
        isNewVisit: true
      })

      // Show success message
      alert(`Appointment booked successfully!\n\nPatient: ${selectedPatient.firstName} ${selectedPatient.lastName}\nDate: ${selectedDate}\nTime: ${selectedTime}\nProvider: ${doctorName}\nVisit Type: ${selectedVisitType}\nVisit: ${visit.visitNumber}`)

      // Notify parent components to refresh
      if (onAppointmentCreated) {
        onAppointmentCreated()
      }

      // Reset and close
      handleClose()
    }
  }

  const handleClose = () => {
    setStep('patient')
    setSelectedPatient(null)
    setSearchQuery('')
    setSearchResults([])
    setSelectedDate('')
    setSelectedTime('')
    setSelectedVisitType('')
    setChiefComplaint('')
    onClose()
  }

  const getAvailableTimeSlots = () => {
    const slots = []
    for (let hour = 9; hour <= 17; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
        const displayTime = new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true
        })
        slots.push({ value: timeString, label: displayTime })
      }
    }
    return slots
  }

  const getSelectedVisitTypeInfo = () => {
    return VISIT_TYPES.find(type => type.id === selectedVisitType)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">Schedule Appointment</h3>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center space-x-4">
            <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold ${
              step === 'patient' ? 'bg-blue-500 text-white' : 
              step === 'details' || step === 'confirmation' ? 'bg-green-500 text-white' : 'bg-gray-300 text-gray-600'
            }`}>
              1
            </div>
            <div className={`w-16 h-1 ${step === 'details' || step === 'confirmation' ? 'bg-green-500' : 'bg-gray-300'}`}></div>
            <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold ${
              step === 'details' ? 'bg-blue-500 text-white' : 
              step === 'confirmation' ? 'bg-green-500 text-white' : 'bg-gray-300 text-gray-600'
            }`}>
              2
            </div>
            <div className={`w-16 h-1 ${step === 'confirmation' ? 'bg-green-500' : 'bg-gray-300'}`}></div>
            <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold ${
              step === 'confirmation' ? 'bg-blue-500 text-white' : 'bg-gray-300 text-gray-600'
            }`}>
              3
            </div>
          </div>
        </div>

        {/* Step 1: Patient Selection */}
        {step === 'patient' && (
          <div className="space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <div className="flex items-center space-x-3">
                <User className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="font-semibold text-blue-900">{doctorName}</p>
                  <p className="text-sm text-blue-700">Next available: {nextAvailable}</p>
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-lg font-semibold text-gray-900">Select Patient</h4>
                {searchResults.length > 0 && (
                  <span className="text-sm text-gray-500">
                    {searchQuery.length > 0 ? `${searchResults.length} found` : `${searchResults.length} total patients`}
                  </span>
                )}
              </div>
              
              <div className="space-y-3">
                <button
                  onClick={handleNewPatient}
                  className="w-full flex items-center justify-center space-x-3 px-6 py-4 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors duration-200"
                >
                  <Plus className="h-5 w-5" />
                  <span>New Patient</span>
                </button>
                
                <div className="space-y-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search existing patients..."
                      value={searchQuery}
                      onChange={(e) => handlePatientSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  {searchQuery.length > 0 && (
                    <button
                      onClick={() => handlePatientSearch('')}
                      className="text-sm text-blue-600 hover:text-blue-800 underline"
                    >
                      Show all patients
                    </button>
                  )}
                </div>
              </div>
              
              {(searchResults.length > 0 || searchQuery.length === 0) && (
                <div className="max-h-64 overflow-y-auto space-y-2">
                  {searchResults.length > 0 ? (
                    searchResults.map((patient) => (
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
                        <div className="text-xs text-gray-400 mt-1">
                          ID: {patient.id}
                        </div>
                      </button>
                    ))
                  ) : searchQuery.length === 0 ? (
                    <div className="text-center text-gray-500 py-4">
                      All patients are shown below. Start typing to search, or click "New Patient" to create a new chart
                    </div>
                  ) : (
                    <div className="text-center text-gray-500 py-4">
                      No patients found matching "{searchQuery}"
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 2: Appointment Details */}
        {step === 'details' && selectedPatient && (
          <div className="space-y-6">
            <div className="bg-green-50 border border-green-200 rounded-xl p-4">
              <div className="flex items-center space-x-3">
                <User className="h-5 w-5 text-green-600" />
                <div>
                  <p className="font-semibold text-green-900">
                    {selectedPatient.firstName} {selectedPatient.lastName}
                  </p>
                  <p className="text-sm text-green-700">
                    Health Card: {selectedPatient.healthCardNumber} | GA: {selectedPatient.gestationalAge} weeks
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Date Selection */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  <Calendar className="h-4 w-4 inline mr-2" />
                  Appointment Date
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Time Selection */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  <Clock className="h-4 w-4 inline mr-2" />
                  Appointment Time
                </label>
                <select
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select time</option>
                  {getAvailableTimeSlots().map((slot) => (
                    <option key={slot.value} value={slot.value}>
                      {slot.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Visit Type Selection */}
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-gray-700">
                <Stethoscope className="h-4 w-4 inline mr-2" />
                Visit Type
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {VISIT_TYPES.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setSelectedVisitType(type.id)}
                    className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                      selectedVisitType === type.id
                        ? `${type.color} text-white border-transparent`
                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    <div className="font-semibold">{type.name}</div>
                    <div className="text-sm opacity-75">{type.duration} min</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Chief Complaint */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">
                Chief Complaint (Optional)
              </label>
              <input
                type="text"
                value={chiefComplaint}
                onChange={(e) => setChiefComplaint(e.target.value)}
                placeholder="Reason for visit..."
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="flex justify-between">
              <button
                onClick={handleBack}
                className="px-6 py-3 bg-gray-500 text-white rounded-xl hover:bg-gray-600 transition-colors duration-200"
              >
                Back
              </button>
              <button
                onClick={handleNext}
                disabled={!selectedDate || !selectedTime || !selectedVisitType}
                className="px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors duration-200 disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Confirmation */}
        {step === 'confirmation' && selectedPatient && (
          <div className="space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
              <h4 className="text-lg font-semibold text-blue-900 mb-4">Confirm Appointment Details</h4>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Patient:</span>
                  <span className="font-semibold">{selectedPatient.firstName} {selectedPatient.lastName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Provider:</span>
                  <span className="font-semibold">{doctorName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Date:</span>
                  <span className="font-semibold">{new Date(selectedDate).toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Time:</span>
                  <span className="font-semibold">{new Date(`2000-01-01T${selectedTime}`).toLocaleTimeString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                    hour12: true
                  })}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Visit Type:</span>
                  <span className="font-semibold">{getSelectedVisitTypeInfo()?.name} ({getSelectedVisitTypeInfo()?.duration} min)</span>
                </div>
                {chiefComplaint && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Chief Complaint:</span>
                    <span className="font-semibold">{chiefComplaint}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-between">
              <button
                onClick={handleBack}
                className="px-6 py-3 bg-gray-500 text-white rounded-xl hover:bg-gray-600 transition-colors duration-200"
              >
                Back
              </button>
              <button
                onClick={handleConfirmBooking}
                className="px-6 py-3 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors duration-200"
              >
                Confirm Booking
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
