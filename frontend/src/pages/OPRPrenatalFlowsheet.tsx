import { useState, useEffect } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { 
  ArrowLeft, Save, Heart, Activity, User, 
  Clock, Stethoscope, Baby, ClipboardCheck
} from 'lucide-react'
import toast from 'react-hot-toast'
import OPRPart2CurrentPregnancy from '@/components/OPRPart2CurrentPregnancy'
import OPRPart3Flowsheet from '@/components/OPRPart3Flowsheet'
import VisitSummary from '@/components/VisitSummary'

export default function OPRPrenatalFlowsheet() {
  const { visitId, patientId } = useParams<{ visitId?: string; patientId?: string }>()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [currentSection, setCurrentSection] = useState('demographics')
  const [previousPregnancies, setPreviousPregnancies] = useState<any[]>([])
  const [newPregnancy, setNewPregnancy] = useState({
    year: '',
    deliveryType: '',
    ega: '',
    apgar: '',
    birthWeight: '',
    complications: ''
  })
  const [patientInfo, setPatientInfo] = useState({
    firstName: '',
    lastName: '',
    gravida: 0,
    para: 0,
    gtpal: '',
    gestationalAge: '',
    age: 0,
    mrp: '',
    reasonForVisit: ''
  })
  const [patientData, setPatientData] = useState<any>(null)

  const [visitInfo, setVisitInfo] = useState({
    visitNumber: 'Visit #3',
    date: 'January 15, 2024',
    type: 'Routine',
    provider: 'Dr. Smith',
    isCompleted: false,
    canEdit: true
  })

  // Load patient data from localStorage
  useEffect(() => {
    if (patientId) {
      const savedPatients = localStorage.getItem('comprehensivePatients')
      if (savedPatients) {
        const patients = JSON.parse(savedPatients)
        const patient = patients.find((p: any) => p.id === patientId)
        if (patient) {
          setPatientData(patient)
          setPatientInfo({
            firstName: patient.firstName || '',
            lastName: patient.lastName || '',
            gravida: patient.gravida || 0,
            para: patient.para || 0,
            gtpal: patient.gtpal || '',
            gestationalAge: patient.gestationalAge || '',
            age: patient.age || 0,
            mrp: patient.mrp || '',
            reasonForVisit: patient.reasonForVisit || ''
          })
        }
      }
    }
  }, [patientId])

  // Read editing permissions and visit info from URL parameters
  const canEditParam = searchParams.get('canEdit')
  const isCompletedParam = searchParams.get('isCompleted')
  const visitIdParam = searchParams.get('visitId')
  const isNewVisitParam = searchParams.get('isNewVisit')
  
  // Update visit info based on URL parameters
  const currentVisitInfo = {
    ...visitInfo,
    canEdit: canEditParam ? canEditParam === 'true' : visitInfo.canEdit,
    isCompleted: isCompletedParam ? isCompletedParam === 'true' : visitInfo.isCompleted,
    isNewVisit: isNewVisitParam ? isNewVisitParam === 'true' : false
  }

  // Mock visit data based on visitId parameter
  const getVisitInfoFromId = (visitId: string | null) => {
    if (!visitId) return null
    
    // Mock visit data - in real app, this would come from API
    const mockVisits: Record<string, any> = {
      '1': { visitNumber: 'Visit #3', date: 'January 15, 2024', gestationalAge: '32+3', type: 'Routine' },
      '2': { visitNumber: 'Visit #2', date: 'January 1, 2024', gestationalAge: '30+3', type: 'Routine' },
      '3': { visitNumber: 'Visit #1', date: 'December 18, 2023', gestationalAge: '28+3', type: 'Routine' },
      '4': { visitNumber: 'Visit #4', date: 'January 29, 2024', gestationalAge: '34+3', type: 'Routine' },
      '5': { visitNumber: 'Visit #5', date: 'February 12, 2024', gestationalAge: '36+3', type: 'Routine' },
      '6': { visitNumber: 'Visit #6', date: 'February 26, 2024', gestationalAge: '38+3', type: 'High Risk' }
    }
    
    return mockVisits[visitId] || null
  }

  const specificVisitInfo = getVisitInfoFromId(visitIdParam)

  // Function to handle marking a visit as completed
  const handleMarkVisitCompleted = () => {
    if (currentVisitInfo.isNewVisit) {
      // Update the visit status to completed
      setVisitInfo(prev => ({
        ...prev,
        isCompleted: true,
        canEdit: true // Provider can still edit their own completed visits
      }))
      
      // In a real app, this would make an API call to save the visit
      console.log('Visit marked as completed:', {
        visitId: visitIdParam,
        completedAt: new Date().toISOString(),
        provider: 'Dr. Smith' // This would come from the current user
      })
      
      // Show success message
      alert('Visit has been completed and signed off!')
      
      // Navigate back to visit summary or dashboard
      navigate('/prenatal')
    }
  }

  const handlePregnancyInputChange = (field: string, value: string) => {
    setNewPregnancy(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSavePregnancy = () => {
    if (newPregnancy.year && newPregnancy.deliveryType && newPregnancy.ega) {
      setPreviousPregnancies(prev => [...prev, { ...newPregnancy }])
      setNewPregnancy({
        year: '',
        deliveryType: '',
        ega: '',
        apgar: '',
        birthWeight: '',
        complications: ''
      })
      toast.success('Previous pregnancy saved')
    } else {
      toast.error('Please fill in required fields (Year, Delivery Type, EGA)')
    }
  }

  const handleRemovePregnancy = (index: number) => {
    setPreviousPregnancies(prev => prev.filter((_, i) => i !== index))
    toast.success('Pregnancy removed')
  }

  const sections = [
    { 
      id: 'demographics', 
      label: 'Maternal Demographics & Medical History', 
      title: 'Maternal Demographics & Medical History', 
      icon: User,
      color: 'bg-blue-500'
    },
    { 
      id: 'current_pregnancy', 
      label: 'Current Pregnancy', 
      title: 'Current Pregnancy', 
      icon: Heart,
      color: 'bg-pink-500'
    },
    { 
      id: 'visit_flowsheet', 
      label: 'Ongoing Prenatal Visits', 
      title: 'Ongoing Prenatal Visits', 
      icon: Activity,
      color: 'bg-green-500'
    },
    { 
      id: 'visit_summary', 
      label: 'Visit Summary', 
      title: 'Visit Summary', 
      icon: ClipboardCheck,
      color: 'bg-purple-500'
    },
  ]

  // Handle URL parameter to automatically open to specific section
  useEffect(() => {
    const tab = searchParams.get('tab')
    if (tab === 'part3') {
      setCurrentSection('visit_flowsheet')
    } else if (tab === 'part2') {
      setCurrentSection('current_pregnancy')
    } else if (tab === 'part1') {
      setCurrentSection('demographics')
    }
  }, [searchParams])

  // Load patient data when component mounts
  useEffect(() => {
    console.log('OPRPrenatalFlowsheet mounted with patientId:', patientId, 'visitId:', visitId)
    if (patientId) {
      // TODO: Load actual patient data from API
      console.log('Loading patient data for ID:', patientId)
      // For now, we'll use mock data
    }
  }, [patientId, visitId])

  // Load specific visit data if visitId is provided in URL params
  useEffect(() => {
    const visitId = searchParams.get('visitId')
    if (visitId) {
      console.log('Loading visit data for visit ID:', visitId)
      // In a real app, this would load the specific visit data from the database
      // For now, we'll simulate loading visit data
      loadVisitData(visitId)
    }
  }, [searchParams])

  // Mock function to load visit data
  const loadVisitData = (visitId: string) => {
    // In a real app, this would fetch from the database
    // For now, we'll simulate loading visit data
    console.log(`Loading saved visit data for visit ${visitId}`)
    // This would populate the OPR Part 3 form with the saved visit data
    // including vitals, obstetric assessment, medications, etc.
  }


  const renderSectionContent = () => {
    switch (currentSection) {
      case 'demographics':
        return <OPRPart1Demographics 
          patientData={patientData}
          previousPregnancies={previousPregnancies}
          newPregnancy={newPregnancy}
          handlePregnancyInputChange={handlePregnancyInputChange}
          handleSavePregnancy={handleSavePregnancy}
          handleRemovePregnancy={handleRemovePregnancy}
        />
      case 'current_pregnancy':
        return <OPRPart2CurrentPregnancy />
      case 'visit_flowsheet':
        return <OPRPart3Flowsheet 
          canEdit={currentVisitInfo.canEdit} 
          isCompleted={currentVisitInfo.isCompleted} 
          isNewVisit={currentVisitInfo.isNewVisit}
          visitInfo={specificVisitInfo}
          onMarkCompleted={handleMarkVisitCompleted}
        />
      case 'visit_summary':
        return <VisitSummary patientId={patientId} />
      default:
        return <div>Section not found</div>
    }
  }

  // Add loading state
  if (false) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading patient chart...</p>
        </div>
      </div>
    )
  }

  console.log('Rendering OPRPrenatalFlowsheet with currentSection:', currentSection)

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-pink-50">
      {/* Header */}
      <div className="bg-white shadow-lg border-b border-gray-200">
        <div className="px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/prenatal')}
                className="p-3 hover:bg-gray-100 rounded-xl transition-all duration-200 hover:scale-105"
              >
                <ArrowLeft className="h-5 w-5 text-gray-600" />
              </button>
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-gradient-to-r from-blue-500 to-pink-500 rounded-xl">
                  <User className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    {patientInfo.firstName} {patientInfo.lastName}
                  </h1>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <span><span className="font-semibold">G/P:</span> G{patientInfo.gravida}P{patientInfo.para}</span>
                    <span><span className="font-semibold">GTPAL:</span> {patientInfo.gtpal}</span>
                    <span><span className="font-semibold">GA:</span> {patientInfo.gestationalAge}</span>
                    <span><span className="font-semibold">Age:</span> {patientInfo.age} years</span>
                    <span><span className="font-semibold">MRP:</span> {patientInfo.mrp}</span>
                    {!currentVisitInfo.canEdit && (
                      <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-medium">
                        View Only
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    <span className="font-semibold">Reason for Visit:</span> {patientInfo.reasonForVisit}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="text-right">
                <p className="text-sm text-gray-500">Last saved</p>
                <p className="text-xs text-gray-400">2 minutes ago</p>
              </div>
              <button
                onClick={() => {/* Save logic */}}
                disabled={false}
                className="btn btn-primary btn-lg shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
              >
                <Save className="h-5 w-5 mr-2" />
                Save Changes
              </button>
            </div>
          </div>
        </div>

        {/* Section Navigation */}
        <div className="border-t border-gray-200 bg-gray-50">
          <nav className="flex space-x-1 px-6">
            {sections.map((section) => {
              const Icon = section.icon
              const isActive = currentSection === section.id
              return (
                <button
                  key={section.id}
                  onClick={() => setCurrentSection(section.id)}
                  className={`flex items-center space-x-3 py-4 px-6 rounded-t-lg font-medium text-sm transition-all duration-200 ${
                    isActive
                      ? 'bg-white text-gray-900 shadow-sm border-t-2 border-primary-500'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
                  }`}
                >
                  <div className={`p-2 rounded-lg ${isActive ? section.color : 'bg-gray-200'}`}>
                    <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-gray-600'}`} />
                  </div>
                  <div className="text-left">
                    <div className="font-semibold">{section.label}</div>
                  </div>
                </button>
              )
            })}
          </nav>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-6 py-3">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>Progress: {sections.findIndex(s => s.id === currentSection) + 1} of {sections.length}</span>
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4" />
              <span>Estimated time: 15-20 minutes</span>
            </div>
          </div>
          <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-blue-500 to-pink-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${((sections.findIndex(s => s.id === currentSection) + 1) / sections.length) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="max-w-7xl mx-auto">
          {renderSectionContent()}
        </div>
      </div>
    </div>
  )
}

// OPR Part 1 - Maternal Demographics & Medical History
function OPRPart1Demographics({ 
  patientData,
  previousPregnancies, 
  newPregnancy, 
  handlePregnancyInputChange, 
  handleSavePregnancy, 
  handleRemovePregnancy 
}: {
  patientData: any
  previousPregnancies: any[]
  newPregnancy: any
  handlePregnancyInputChange: (field: string, value: string) => void
  handleSavePregnancy: () => void
  handleRemovePregnancy: (index: number) => void
}) {
  return (
    <div className="space-y-8">
      {/* Header Card */}
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-xl">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-white/20 rounded-xl">
            <User className="h-8 w-8" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Maternal Demographics & Medical History</h2>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Patient Demographics Card */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <User className="h-5 w-5 mr-2 text-blue-500" />
              Patient Demographics
            </h3>
          </div>
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Health Card Number
                </label>
                <input 
                  type="text" 
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
                  value={patientData?.healthCardNumber || ''}
                  readOnly
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Phone Number
                </label>
                <input 
                  type="tel" 
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
                  value={patientData?.phone || ''}
                  readOnly
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">
                Email Address
              </label>
              <input 
                type="email" 
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
                value={patientData?.email || ''}
                readOnly
              />
            </div>
            
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">
                Address
              </label>
              <textarea 
                rows={3} 
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none" 
                value={`${patientData?.address || ''}, ${patientData?.city || ''}, ${patientData?.province || ''}, ${patientData?.postalCode || ''}`}
                readOnly
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Emergency Contact
                </label>
                <input 
                  type="text" 
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
                  value={patientData?.emergencyContact || ''}
                  readOnly
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Emergency Phone
                </label>
                <input 
                  type="tel" 
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
                  value={patientData?.emergencyPhone || ''}
                  readOnly
                />
              </div>
            </div>
          </div>
        </div>

        {/* Insurance Information Card */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Heart className="h-5 w-5 mr-2 text-blue-500" />
              Insurance Information
            </h3>
          </div>
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Primary Insurance
                </label>
                <input 
                  type="text" 
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
                  value={patientData?.primaryInsurance || ''}
                  readOnly
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Private Insurance Provider
                </label>
                <input 
                  type="text" 
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
                  value={patientData?.privateInsuranceProvider || ''}
                  readOnly
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Policy Number
                </label>
                <input 
                  type="text" 
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
                  value={patientData?.privateInsurancePolicyNumber || ''}
                  readOnly
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Group Number
                </label>
                <input 
                  type="text" 
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
                  value={patientData?.privateInsuranceGroupNumber || ''}
                  readOnly
                />
              </div>
            </div>
            
            {patientData?.insuranceNotes && (
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Insurance Notes
                </label>
                <textarea 
                  rows={2} 
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none" 
                  value={patientData.insuranceNotes}
                  readOnly
                />
              </div>
            )}
          </div>
        </div>

        {/* Obstetric History Card */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-pink-50 to-pink-100 px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Baby className="h-5 w-5 mr-2 text-pink-500" />
              Obstetric History
            </h3>
          </div>
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Gravida
                </label>
                <input 
                  type="number" 
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200 text-center" 
                  placeholder="2" 
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Para
                </label>
                <input 
                  type="number" 
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200 text-center" 
                  placeholder="1" 
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Abortions
                </label>
                <input 
                  type="number" 
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200 text-center" 
                  placeholder="0" 
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Living
                </label>
                <input 
                  type="number" 
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200 text-center" 
                  placeholder="1" 
                />
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-semibold text-gray-700">
                  Previous Pregnancies
                </label>
              </div>
              
              {/* New Pregnancy Entry Form */}
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <h4 className="text-sm font-semibold text-gray-800 mb-3">Add New Pregnancy</h4>
                <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-600 uppercase tracking-wide">
                      Year *
                    </label>
                    <input 
                      type="number" 
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-sm" 
                      placeholder="2022" 
                      value={newPregnancy.year}
                      onChange={(e) => handlePregnancyInputChange('year', e.target.value)}
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-600 uppercase tracking-wide">
                      Delivery Type *
                    </label>
                    <select 
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-sm"
                      value={newPregnancy.deliveryType}
                      onChange={(e) => handlePregnancyInputChange('deliveryType', e.target.value)}
                    >
                      <option value="">Select</option>
                      <option value="vaginal">Vaginal</option>
                      <option value="c-section">C-Section</option>
                    </select>
                  </div>
                  
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-600 uppercase tracking-wide">
                      EGA (weeks) *
                    </label>
                    <input 
                      type="number" 
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-sm" 
                      placeholder="39" 
                      step="0.1"
                      value={newPregnancy.ega}
                      onChange={(e) => handlePregnancyInputChange('ega', e.target.value)}
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-600 uppercase tracking-wide">
                      APGAR
                    </label>
                    <input 
                      type="text" 
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-sm" 
                      placeholder="9/10" 
                      value={newPregnancy.apgar}
                      onChange={(e) => handlePregnancyInputChange('apgar', e.target.value)}
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-600 uppercase tracking-wide">
                      Birth Weight (g)
                    </label>
                    <input 
                      type="number" 
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-sm" 
                      placeholder="3200" 
                      value={newPregnancy.birthWeight}
                      onChange={(e) => handlePregnancyInputChange('birthWeight', e.target.value)}
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-600 uppercase tracking-wide">
                      Complications
                    </label>
                    <input 
                      type="text" 
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-sm" 
                      placeholder="None" 
                      value={newPregnancy.complications}
                      onChange={(e) => handlePregnancyInputChange('complications', e.target.value)}
                    />
                  </div>
                </div>
                
                <div className="mt-4 flex justify-end">
                  <button 
                    onClick={handleSavePregnancy}
                    className="bg-pink-600 hover:bg-pink-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    Save Pregnancy
                  </button>
                </div>
              </div>

              {/* Saved Pregnancies List */}
              <div className="space-y-3">
                {previousPregnancies.length > 0 ? (
                  previousPregnancies.map((pregnancy) => (
                    <div key={pregnancy.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                        <div>
                          <span className="text-xs font-medium text-gray-600 uppercase tracking-wide">Year</span>
                          <p className="text-sm font-semibold text-gray-900">{pregnancy.year}</p>
                        </div>
                        <div>
                          <span className="text-xs font-medium text-gray-600 uppercase tracking-wide">Delivery Type</span>
                          <p className="text-sm font-semibold text-gray-900 capitalize">{pregnancy.deliveryType}</p>
                        </div>
                        <div>
                          <span className="text-xs font-medium text-gray-600 uppercase tracking-wide">EGA</span>
                          <p className="text-sm font-semibold text-gray-900">{pregnancy.ega} weeks</p>
                        </div>
                        <div>
                          <span className="text-xs font-medium text-gray-600 uppercase tracking-wide">APGAR</span>
                          <p className="text-sm font-semibold text-gray-900">{pregnancy.apgar || 'N/A'}</p>
                        </div>
                        <div>
                          <span className="text-xs font-medium text-gray-600 uppercase tracking-wide">Birth Weight</span>
                          <p className="text-sm font-semibold text-gray-900">{pregnancy.birthWeight ? `${pregnancy.birthWeight}g` : 'N/A'}</p>
                        </div>
                        <div>
                          <span className="text-xs font-medium text-gray-600 uppercase tracking-wide">Complications</span>
                          <p className="text-sm font-semibold text-gray-900">{pregnancy.complications || 'None'}</p>
                        </div>
                      </div>
                      
                      <div className="mt-3 flex justify-end">
                        <button 
                          onClick={() => handleRemovePregnancy(pregnancy.id)}
                          className="text-red-600 hover:text-red-700 text-sm font-medium"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Baby className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                    <p className="text-sm">No previous pregnancies recorded</p>
                    <p className="text-xs text-gray-400">Fill out the form above to add pregnancy details</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Medical History Card */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-green-50 to-green-100 px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <Stethoscope className="h-5 w-5 mr-2 text-green-500" />
            Medical & Surgical History
          </h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-800 text-sm uppercase tracking-wide">Medical Conditions</h4>
              <div className="space-y-3">
                {['Diabetes', 'Hypertension', 'Thyroid Disease', 'Epilepsy', 'Depression/Anxiety'].map(condition => (
                  <label key={condition} className="flex items-center p-3 rounded-lg hover:bg-gray-50 transition-colors duration-200">
                    <input 
                      type="checkbox" 
                      className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded" 
                    />
                    <span className="ml-3 text-sm font-medium text-gray-700">{condition}</span>
                  </label>
                ))}
              </div>
            </div>
            
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-800 text-sm uppercase tracking-wide">Surgical History</h4>
              <div className="space-y-3">
                {['Appendectomy', 'Cholecystectomy', 'C-section', 'Laparoscopy', 'Other'].map(surgery => (
                  <label key={surgery} className="flex items-center p-3 rounded-lg hover:bg-gray-50 transition-colors duration-200">
                    <input 
                      type="checkbox" 
                      className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded" 
                    />
                    <span className="ml-3 text-sm font-medium text-gray-700">{surgery}</span>
                  </label>
                ))}
              </div>
            </div>
            
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-800 text-sm uppercase tracking-wide">Allergies</h4>
              <textarea 
                rows={6} 
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 resize-none" 
                placeholder="List any known allergies..." 
              />
            </div>
          </div>
        </div>
      </div>

      {/* Social History Card */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-purple-50 to-purple-100 px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <ClipboardCheck className="h-5 w-5 mr-2 text-purple-500" />
            Social History
          </h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <h4 className="font-semibold text-gray-800 text-sm uppercase tracking-wide mb-4">Smoking Status</h4>
                <div className="space-y-3">
                  {['Never', 'Former', 'Current'].map(status => (
                    <label key={status} className="flex items-center p-3 rounded-lg hover:bg-gray-50 transition-colors duration-200">
                      <input 
                        type="radio" 
                        name="smoking" 
                        className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300" 
                      />
                      <span className="ml-3 text-sm font-medium text-gray-700">{status}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="space-y-6">
              <div>
                <h4 className="font-semibold text-gray-800 text-sm uppercase tracking-wide mb-4">Alcohol Use</h4>
                <div className="space-y-3">
                  {['None', 'Occasional', 'Regular'].map(use => (
                    <label key={use} className="flex items-center p-3 rounded-lg hover:bg-gray-50 transition-colors duration-200">
                      <input 
                        type="radio" 
                        name="alcohol" 
                        className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300" 
                      />
                      <span className="ml-3 text-sm font-medium text-gray-700">{use}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


