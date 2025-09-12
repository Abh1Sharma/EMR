import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { X, Search, Plus, User } from 'lucide-react'

interface ScheduleModalProps {
  isOpen: boolean
  onClose: () => void
  doctorName: string
  nextAvailable: string
}

export default function ScheduleModal({ isOpen, onClose, doctorName, nextAvailable }: ScheduleModalProps) {
  const navigate = useNavigate()
  const [showPatientSearch, setShowPatientSearch] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])

  // Load patients from localStorage for search
  useEffect(() => {
    if (showPatientSearch) {
      const savedPatients = localStorage.getItem('comprehensivePatients')
      if (savedPatients) {
        const patients = JSON.parse(savedPatients)
        setSearchResults(patients)
      }
    }
  }, [showPatientSearch])

  const handleCurrentPatient = () => {
    setShowPatientSearch(true)
  }

  const handleNewPatient = () => {
    onClose()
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
    // Navigate to provider availability with the selected patient
    navigate('/provider-availability', { 
      state: { 
        selectedPatient: patient, 
        selectedDoctor: doctorName,
        nextAvailable: nextAvailable
      } 
    })
    onClose()
  }

  const handleClose = () => {
    setShowPatientSearch(false)
    setSearchQuery('')
    setSearchResults([])
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">Schedule Appointment</h3>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
        
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="flex items-center space-x-3">
              <User className="h-5 w-5 text-blue-600" />
              <div>
                <p className="font-semibold text-blue-900">{doctorName}</p>
                <p className="text-sm text-blue-700">Next available: {nextAvailable}</p>
              </div>
            </div>
          </div>
          
          <p className="text-gray-600">
            Choose how you'd like to schedule this appointment:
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

      {/* Patient Search Modal */}
      {showPatientSearch && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60">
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
