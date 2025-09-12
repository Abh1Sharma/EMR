import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Save, Calendar, User, Heart, Activity, FileText, Pill } from 'lucide-react'
import toast from 'react-hot-toast'
import { prenatalApi } from '@/api/prenatal'
import { 
  PrenatalVisit, 
  PrenatalVisitCreate, 
  PrenatalVitals, 
  ObstetricAssessment,
  PrenatalVisitType,
  RiskLevel
} from '@/types'

export default function PrenatalVisitForm() {
  const { visitId } = useParams<{ visitId: string }>()
  const navigate = useNavigate()
  const [currentTab, setCurrentTab] = useState('basic')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  const [visitData, setVisitData] = useState<PrenatalVisitCreate>({
    patientId: '',
    visitDate: new Date().toISOString().split('T')[0],
    visitType: 'routine',
    chiefComplaint: '',
    assessmentData: {},
    planData: {},
    riskLevel: 'low',
    gestationalAgeWeeks: 0,
    gestationalAgeDays: 0
  })

  const [vitals, setVitals] = useState<PrenatalVitals>({
    bloodPressureSystolic: undefined,
    bloodPressureDiastolic: undefined,
    weight: undefined,
    weightGain: undefined,
    totalWeightGain: undefined,
    temperature: undefined,
    pulse: undefined,
    respiratoryRate: undefined,
    oxygenSaturation: undefined
  })

  const [assessment, setAssessment] = useState<ObstetricAssessment>({
    fundalHeight: undefined,
    fetalHeartRate: undefined,
    fetalPosition: '',
    fetalPresentation: '',
    cervicalExam: {
      dilation: undefined,
      effacement: undefined,
      station: undefined,
      position: '',
      consistency: '',
      membranes: ''
    },
    contractions: {
      present: false,
      frequency: '',
      intensity: '',
      duration: ''
    },
    vaginalBleeding: {
      present: false,
      amount: '',
      color: '',
      duration: ''
    },
    fluidLeakage: {
      present: false,
      type: '',
      amount: '',
      color: ''
    }
  })

  const tabs = [
    { id: 'basic', label: 'Basic Info', icon: FileText },
    { id: 'vitals', label: 'Vitals', icon: Activity },
    { id: 'obstetric', label: 'Obstetric', icon: Heart },
    { id: 'assessment', label: 'Assessment', icon: User }
  ]

  useEffect(() => {
    if (visitId && visitId !== 'new') {
      loadVisit()
    }
  }, [visitId])

  const loadVisit = async () => {
    if (!visitId) return
    
    try {
      setLoading(true)
      const visit = await prenatalApi.getVisit(visitId)
      setVisitData(visit)
      if (visit.vitals) setVitals(visit.vitals)
      if (visit.obstetricAssessment) setAssessment(visit.obstetricAssessment)
    } catch (error) {
      toast.error('Failed to load visit')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    try {
      setSaving(true)
      
      if (visitId && visitId !== 'new') {
        // Update existing visit
        await prenatalApi.updateVisit(visitId, visitData)
        toast.success('Visit updated successfully')
      } else {
        // Create new visit
        const newVisit = await prenatalApi.createVisit(visitData)
        toast.success('Visit created successfully')
        navigate(`/prenatal/visits/${newVisit.id}`)
      }
    } catch (error) {
      toast.error('Failed to save visit')
      console.error(error)
    } finally {
      setSaving(false)
    }
  }

  const handleVitalsSave = async () => {
    if (!visitId || visitId === 'new') {
      toast.error('Please save the visit first')
      return
    }

    try {
      setSaving(true)
      await prenatalApi.addVitals(visitId, vitals)
      toast.success('Vitals saved successfully')
    } catch (error) {
      toast.error('Failed to save vitals')
      console.error(error)
    } finally {
      setSaving(false)
    }
  }

  const handleAssessmentSave = async () => {
    if (!visitId || visitId === 'new') {
      toast.error('Please save the visit first')
      return
    }

    try {
      setSaving(true)
      await prenatalApi.addAssessment(visitId, assessment)
      toast.success('Assessment saved successfully')
    } catch (error) {
      toast.error('Failed to save assessment')
      console.error(error)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/prenatal')}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">
                  {visitId === 'new' ? 'New Prenatal Visit' : 'Edit Prenatal Visit'}
                </h1>
                <p className="text-sm text-gray-600">
                  {visitData.visitType.replace('_', ' ').toUpperCase()} Visit
                </p>
              </div>
            </div>
            <button
              onClick={handleSave}
              disabled={saving}
              className="btn btn-primary"
            >
              <Save className="h-4 w-4 mr-2" />
              {saving ? 'Saving...' : 'Save Visit'}
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-t border-gray-200">
          <nav className="flex space-x-8 px-6">
            {tabs.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setCurrentTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${
                    currentTab === tab.id
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {currentTab === 'basic' && (
          <BasicInfoTab visitData={visitData} setVisitData={setVisitData} />
        )}
        
        {currentTab === 'vitals' && (
          <VitalsTab 
            vitals={vitals} 
            setVitals={setVitals} 
            onSave={handleVitalsSave}
            saving={saving}
          />
        )}
        
        {currentTab === 'obstetric' && (
          <ObstetricTab 
            assessment={assessment} 
            setAssessment={setAssessment} 
            onSave={handleAssessmentSave}
            saving={saving}
          />
        )}
        
        {currentTab === 'assessment' && (
          <AssessmentTab visitData={visitData} setVisitData={setVisitData} />
        )}
      </div>
    </div>
  )
}

// Basic Info Tab Component
function BasicInfoTab({ 
  visitData, 
  setVisitData 
}: { 
  visitData: PrenatalVisitCreate
  setVisitData: (data: PrenatalVisitCreate) => void 
}) {
  return (
    <div className="max-w-2xl">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-6">Basic Information</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Visit Date
            </label>
            <input
              type="date"
              value={visitData.visitDate}
              onChange={(e) => setVisitData({ ...visitData, visitDate: e.target.value })}
              className="input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Visit Type
            </label>
            <select
              value={visitData.visitType}
              onChange={(e) => setVisitData({ ...visitData, visitType: e.target.value as PrenatalVisitType })}
              className="input"
            >
              <option value="initial">Initial Visit</option>
              <option value="routine">Routine Visit</option>
              <option value="high_risk">High Risk Visit</option>
              <option value="consultation">Consultation</option>
              <option value="emergency">Emergency Visit</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Gestational Age (Weeks)
            </label>
            <input
              type="number"
              min="0"
              max="45"
              value={visitData.gestationalAgeWeeks || ''}
              onChange={(e) => setVisitData({ 
                ...visitData, 
                gestationalAgeWeeks: parseInt(e.target.value) || 0 
              })}
              className="input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Gestational Age (Days)
            </label>
            <input
              type="number"
              min="0"
              max="6"
              value={visitData.gestationalAgeDays || ''}
              onChange={(e) => setVisitData({ 
                ...visitData, 
                gestationalAgeDays: parseInt(e.target.value) || 0 
              })}
              className="input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Risk Level
            </label>
            <select
              value={visitData.riskLevel || 'low'}
              onChange={(e) => setVisitData({ ...visitData, riskLevel: e.target.value as RiskLevel })}
              className="input"
            >
              <option value="low">Low Risk</option>
              <option value="moderate">Moderate Risk</option>
              <option value="high">High Risk</option>
            </select>
          </div>
        </div>

        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Chief Complaint
          </label>
          <textarea
            value={visitData.chiefComplaint || ''}
            onChange={(e) => setVisitData({ ...visitData, chiefComplaint: e.target.value })}
            rows={3}
            className="input"
            placeholder="Enter chief complaint or reason for visit..."
          />
        </div>
      </div>
    </div>
  )
}

// Vitals Tab Component
function VitalsTab({ 
  vitals, 
  setVitals, 
  onSave, 
  saving 
}: { 
  vitals: PrenatalVitals
  setVitals: (vitals: PrenatalVitals) => void
  onSave: () => void
  saving: boolean
}) {
  return (
    <div className="max-w-4xl">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-medium text-gray-900">Vital Signs</h2>
          <button
            onClick={onSave}
            disabled={saving}
            className="btn btn-primary btn-sm"
          >
            <Save className="h-4 w-4 mr-2" />
            {saving ? 'Saving...' : 'Save Vitals'}
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Blood Pressure (Systolic)
            </label>
            <input
              type="number"
              value={vitals.bloodPressureSystolic || ''}
              onChange={(e) => setVitals({ 
                ...vitals, 
                bloodPressureSystolic: parseInt(e.target.value) || undefined 
              })}
              className="input"
              placeholder="120"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Blood Pressure (Diastolic)
            </label>
            <input
              type="number"
              value={vitals.bloodPressureDiastolic || ''}
              onChange={(e) => setVitals({ 
                ...vitals, 
                bloodPressureDiastolic: parseInt(e.target.value) || undefined 
              })}
              className="input"
              placeholder="80"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Weight (kg)
            </label>
            <input
              type="number"
              step="0.1"
              value={vitals.weight || ''}
              onChange={(e) => setVitals({ 
                ...vitals, 
                weight: parseFloat(e.target.value) || undefined 
              })}
              className="input"
              placeholder="65.5"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Weight Gain (kg)
            </label>
            <input
              type="number"
              step="0.1"
              value={vitals.weightGain || ''}
              onChange={(e) => setVitals({ 
                ...vitals, 
                weightGain: parseFloat(e.target.value) || undefined 
              })}
              className="input"
              placeholder="1.2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Total Weight Gain (kg)
            </label>
            <input
              type="number"
              step="0.1"
              value={vitals.totalWeightGain || ''}
              onChange={(e) => setVitals({ 
                ...vitals, 
                totalWeightGain: parseFloat(e.target.value) || undefined 
              })}
              className="input"
              placeholder="8.5"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Temperature (°C)
            </label>
            <input
              type="number"
              step="0.1"
              value={vitals.temperature || ''}
              onChange={(e) => setVitals({ 
                ...vitals, 
                temperature: parseFloat(e.target.value) || undefined 
              })}
              className="input"
              placeholder="36.8"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Pulse (bpm)
            </label>
            <input
              type="number"
              value={vitals.pulse || ''}
              onChange={(e) => setVitals({ 
                ...vitals, 
                pulse: parseInt(e.target.value) || undefined 
              })}
              className="input"
              placeholder="72"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Respiratory Rate
            </label>
            <input
              type="number"
              value={vitals.respiratoryRate || ''}
              onChange={(e) => setVitals({ 
                ...vitals, 
                respiratoryRate: parseInt(e.target.value) || undefined 
              })}
              className="input"
              placeholder="16"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Oxygen Saturation (%)
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={vitals.oxygenSaturation || ''}
              onChange={(e) => setVitals({ 
                ...vitals, 
                oxygenSaturation: parseInt(e.target.value) || undefined 
              })}
              className="input"
              placeholder="98"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

// Obstetric Tab Component
function ObstetricTab({ 
  assessment, 
  setAssessment, 
  onSave, 
  saving 
}: { 
  assessment: ObstetricAssessment
  setAssessment: (assessment: ObstetricAssessment) => void
  onSave: () => void
  saving: boolean
}) {
  return (
    <div className="max-w-4xl">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-medium text-gray-900">Obstetric Assessment</h2>
          <button
            onClick={onSave}
            disabled={saving}
            className="btn btn-primary btn-sm"
          >
            <Save className="h-4 w-4 mr-2" />
            {saving ? 'Saving...' : 'Save Assessment'}
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Fundal Height (cm)
            </label>
            <input
              type="number"
              value={assessment.fundalHeight || ''}
              onChange={(e) => setAssessment({ 
                ...assessment, 
                fundalHeight: parseInt(e.target.value) || undefined 
              })}
              className="input"
              placeholder="32"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Fetal Heart Rate (bpm)
            </label>
            <input
              type="number"
              value={assessment.fetalHeartRate || ''}
              onChange={(e) => setAssessment({ 
                ...assessment, 
                fetalHeartRate: parseInt(e.target.value) || undefined 
              })}
              className="input"
              placeholder="140"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Fetal Position
            </label>
            <input
              type="text"
              value={assessment.fetalPosition || ''}
              onChange={(e) => setAssessment({ 
                ...assessment, 
                fetalPosition: e.target.value 
              })}
              className="input"
              placeholder="LOA"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Fetal Presentation
            </label>
            <input
              type="text"
              value={assessment.fetalPresentation || ''}
              onChange={(e) => setAssessment({ 
                ...assessment, 
                fetalPresentation: e.target.value 
              })}
              className="input"
              placeholder="Cephalic"
            />
          </div>
        </div>

        {/* Cervical Exam */}
        <div className="mt-8">
          <h3 className="text-md font-medium text-gray-900 mb-4">Cervical Exam</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Dilation (cm)
              </label>
              <input
                type="number"
                min="0"
                max="10"
                value={assessment.cervicalExam?.dilation || ''}
                onChange={(e) => setAssessment({ 
                  ...assessment, 
                  cervicalExam: {
                    ...assessment.cervicalExam,
                    dilation: parseInt(e.target.value) || undefined
                  }
                })}
                className="input"
                placeholder="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Effacement (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={assessment.cervicalExam?.effacement || ''}
                onChange={(e) => setAssessment({ 
                  ...assessment, 
                  cervicalExam: {
                    ...assessment.cervicalExam,
                    effacement: parseInt(e.target.value) || undefined
                  }
                })}
                className="input"
                placeholder="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Station
              </label>
              <input
                type="number"
                min="-5"
                max="5"
                value={assessment.cervicalExam?.station || ''}
                onChange={(e) => setAssessment({ 
                  ...assessment, 
                  cervicalExam: {
                    ...assessment.cervicalExam,
                    station: parseInt(e.target.value) || undefined
                  }
                })}
                className="input"
                placeholder="0"
              />
            </div>
          </div>
        </div>

        {/* Contractions */}
        <div className="mt-8">
          <h3 className="text-md font-medium text-gray-900 mb-4">Contractions</h3>
          <div className="flex items-center space-x-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={assessment.contractions?.present || false}
                onChange={(e) => setAssessment({ 
                  ...assessment, 
                  contractions: {
                    ...assessment.contractions,
                    present: e.target.checked
                  }
                })}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="ml-2 text-sm text-gray-700">Present</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  )
}

// Assessment Tab Component
function AssessmentTab({ 
  visitData, 
  setVisitData 
}: { 
  visitData: PrenatalVisitCreate
  setVisitData: (data: PrenatalVisitCreate) => void 
}) {
  return (
    <div className="max-w-4xl">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-6">Assessment & Plan</h2>
        
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Assessment
            </label>
            <textarea
              value={JSON.stringify(visitData.assessmentData || {}, null, 2)}
              onChange={(e) => {
                try {
                  const data = JSON.parse(e.target.value)
                  setVisitData({ ...visitData, assessmentData: data })
                } catch (error) {
                  // Invalid JSON, keep the text
                }
              }}
              rows={8}
              className="input font-mono text-sm"
              placeholder="Enter assessment data as JSON..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Plan
            </label>
            <textarea
              value={JSON.stringify(visitData.planData || {}, null, 2)}
              onChange={(e) => {
                try {
                  const data = JSON.parse(e.target.value)
                  setVisitData({ ...visitData, planData: data })
                } catch (error) {
                  // Invalid JSON, keep the text
                }
              }}
              rows={8}
              className="input font-mono text-sm"
              placeholder="Enter plan data as JSON..."
            />
          </div>
        </div>
      </div>
    </div>
  )
}
