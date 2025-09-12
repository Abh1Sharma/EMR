import { 
  Heart, Activity, Microscope, Syringe, Pill, 
  CheckCircle, AlertTriangle, Clock, User, Baby, Plus, X, ChevronDown, ChevronUp
} from 'lucide-react'
import { useState } from 'react'

interface OPRPart3FlowsheetProps {
  canEdit?: boolean
  isCompleted?: boolean
  isNewVisit?: boolean
  visitInfo?: {
    visitNumber?: string
    date?: string
    gestationalAge?: string
    type?: string
  }
  onMarkCompleted?: () => void
}

export default function OPRPart3Flowsheet({ canEdit = true, isCompleted = false, isNewVisit = false, visitInfo, onMarkCompleted }: OPRPart3FlowsheetProps) {
  const [otherMedications, setOtherMedications] = useState<Array<{
    id: string
    name: string
    dosage: string
  }>>([])
  const [newMedication, setNewMedication] = useState({
    name: '',
    dosage: ''
  })
  const [showAddMedication, setShowAddMedication] = useState(false)
  const [expandedSections, setExpandedSections] = useState({
    ultrasound: false,
    urineDipstick: false,
    obAssessment: false,
    medications: false,
    immunizations: false
  })

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }))
  }

  const handleAddMedication = () => {
    if (newMedication.name.trim()) {
      const medication = {
        id: Date.now().toString(),
        name: newMedication.name.trim(),
        dosage: newMedication.dosage.trim()
      }
      setOtherMedications(prev => [...prev, medication])
      setNewMedication({ name: '', dosage: '' })
      setShowAddMedication(false)
    }
  }

  const handleRemoveMedication = (id: string) => {
    setOtherMedications(prev => prev.filter(med => med.id !== id))
  }

  // Helper function to get input props with disabled state
  const getInputProps = (additionalProps: any = {}) => ({
    disabled: !canEdit,
    className: `w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-200 ${
      !canEdit ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : 'bg-white'
    }`,
    ...additionalProps
  })

  return (
    <div className="space-y-8">
      {/* Visit Status Banner */}
      {isCompleted && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4">
          <div className="flex items-center space-x-3">
            <CheckCircle className="h-6 w-6 text-green-600" />
            <div>
              <h3 className="text-lg font-semibold text-green-800">Visit Completed</h3>
              <p className="text-sm text-green-700">
                This visit has been signed off and is read-only. Only the original provider can make edits.
              </p>
            </div>
          </div>
        </div>
      )}

      {!canEdit && !isCompleted && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
          <div className="flex items-center space-x-3">
            <AlertTriangle className="h-6 w-6 text-yellow-600" />
            <div>
              <h3 className="text-lg font-semibold text-yellow-800">View Only</h3>
              <p className="text-sm text-yellow-700">
                You can view this visit but cannot make edits. Only the assigned provider can modify this visit.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Header Card */}
      <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-2xl p-6 text-white shadow-xl">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-white/20 rounded-xl">
            <Activity className="h-8 w-8" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">
              {visitInfo?.visitNumber && visitInfo?.date && visitInfo?.gestationalAge 
                ? `${visitInfo.visitNumber} - ${visitInfo.date} (EGA: ${visitInfo.gestationalAge})`
                : 'Ongoing Prenatal Visits'
              }
            </h2>
            {visitInfo?.type && (
              <p className="text-green-100 text-sm mt-1">
                Visit Type: {visitInfo.type}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Visit Header Card */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <Clock className="h-5 w-5 mr-2 text-blue-500" />
            Visit Information
          </h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">Visit Date</label>
              <input 
                type="date" 
                {...getInputProps()}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">Gestational Age</label>
              <div className="flex space-x-2">
                <input 
                  type="number" 
                  min="0" 
                  max="42" 
                  {...getInputProps({ placeholder: "32" })}
                />
                <span className="flex items-center text-gray-500 font-medium">+</span>
                <input 
                  type="number" 
                  min="0" 
                  max="6" 
                  {...getInputProps({ placeholder: "3" })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">Provider</label>
              <input 
                type="text" 
                {...getInputProps({ placeholder: "Dr. Smith" })}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Maternal Vitals */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-red-50 to-red-100 px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <Heart className="h-5 w-5 mr-2 text-red-500" />
            Maternal Vitals
          </h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">Blood Pressure</label>
              <input 
                type="number" 
                {...getInputProps({ placeholder: "120" })}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">Heart Rate</label>
              <input 
                type="number" 
                {...getInputProps({ placeholder: "80" })}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">Weight (kg)</label>
              <input 
                type="number" 
                step="0.1" 
                {...getInputProps({ placeholder: "65.5" })}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">Temperature (°C)</label>
              <input 
                type="number" 
                step="0.1" 
                {...getInputProps({ placeholder: "36.5" })}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Ultrasound Section */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div 
          className="bg-gradient-to-r from-cyan-50 to-cyan-100 px-6 py-4 border-b border-gray-200 cursor-pointer hover:from-cyan-100 hover:to-cyan-200 transition-colors duration-200"
          onClick={() => toggleSection('ultrasound')}
        >
          <h3 className="text-lg font-semibold text-gray-900 flex items-center justify-between">
            <div className="flex items-center">
              <Baby className="h-5 w-5 mr-2 text-cyan-500" />
              Ultrasound Assessment
            </div>
            {expandedSections.ultrasound ? (
              <ChevronUp className="h-5 w-5 text-gray-500" />
            ) : (
              <ChevronDown className="h-5 w-5 text-gray-500" />
            )}
          </h3>
        </div>
        {expandedSections.ultrasound && (
          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      Ultrasound Date
                    </label>
                    <input 
                      type="date" 
                      {...getInputProps()}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      Ultrasound Time
                    </label>
                    <input 
                      type="time" 
                      {...getInputProps()}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Estimated Fetal Weight (g)
                  </label>
                  <input 
                    type="number" 
                    {...getInputProps({ placeholder: "1800" })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Fetal Position
                  </label>
                  <select {...getInputProps()}>
                    <option value="">Select Position</option>
                    <option value="Cephalic">Cephalic</option>
                    <option value="Breech">Breech</option>
                    <option value="Transverse">Transverse</option>
                    <option value="Oblique">Oblique</option>
                  </select>
                </div>
              </div>
              <div className="space-y-6">
                <div className="space-y-4">
                  <h4 className="font-semibold text-gray-800 text-sm uppercase tracking-wide">Ultrasound Type</h4>
                  <div className="space-y-3">
                    {['Dating', 'Anatomy', 'Growth', 'Biophysical Profile', 'Doppler'].map(type => (
                      <label key={type} className="flex items-center p-3 rounded-lg hover:bg-cyan-50 transition-colors duration-200 cursor-pointer">
                        <input 
                          type="radio" 
                          name="ultrasoundType"
                          disabled={!canEdit}
                          className="h-4 w-4 text-cyan-600 focus:ring-cyan-500 border-gray-300"
                        />
                        <span className="ml-3 text-sm font-medium text-gray-700">{type}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="space-y-4">
                  <h4 className="font-semibold text-gray-800 text-sm uppercase tracking-wide">Additional Findings</h4>
                  <div className="space-y-3">
                    {['Normal', 'Placenta Previa', 'Low Lying Placenta', 'Polyhydramnios', 'Oligohydramnios'].map(finding => (
                      <label key={finding} className="flex items-center p-3 rounded-lg hover:bg-cyan-50 transition-colors duration-200 cursor-pointer">
                        <input 
                          type="checkbox" 
                          disabled={!canEdit}
                          className="h-4 w-4 text-cyan-600 focus:ring-cyan-500 border-gray-300 rounded"
                        />
                        <span className="ml-3 text-sm font-medium text-gray-700">{finding}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-6">
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Ultrasound Comments & Notes
              </label>
              <textarea 
                rows={4} 
                {...getInputProps({
                  placeholder: "Enter any additional ultrasound findings, measurements, or comments..."
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all duration-200 resize-none"
              />
            </div>
          </div>
        )}
      </div>

      {/* Urine Dipstick */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div 
          className="bg-gradient-to-r from-yellow-50 to-yellow-100 px-6 py-4 border-b border-gray-200 cursor-pointer hover:from-yellow-100 hover:to-yellow-200 transition-colors duration-200"
          onClick={() => toggleSection('urineDipstick')}
        >
          <h3 className="text-lg font-semibold text-gray-900 flex items-center justify-between">
            <div className="flex items-center">
              <Microscope className="h-5 w-5 mr-2 text-yellow-500" />
              Urine Dipstick
            </div>
            {expandedSections.urineDipstick ? (
              <ChevronUp className="h-5 w-5 text-gray-500" />
            ) : (
              <ChevronDown className="h-5 w-5 text-gray-500" />
            )}
          </h3>
        </div>
        {expandedSections.urineDipstick && (
          <div className="p-6">
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-6">
              {['Protein', 'Glucose', 'Ketones', 'Blood', 'Nitrites', 'Leukocytes'].map(test => (
                <div key={test} className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    {test}
                  </label>
                  <select {...getInputProps()}>
                    <option value="">-</option>
                    <option value="Trace">Trace</option>
                    <option value="1+">1+</option>
                    <option value="2+">2+</option>
                    <option value="3+">3+</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Obstetric Assessment */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div 
          className="bg-gradient-to-r from-pink-50 to-pink-100 px-6 py-4 border-b border-gray-200 cursor-pointer hover:from-pink-100 hover:to-pink-200 transition-colors duration-200"
          onClick={() => toggleSection('obAssessment')}
        >
          <h3 className="text-lg font-semibold text-gray-900 flex items-center justify-between">
            <div className="flex items-center">
              <Heart className="h-5 w-5 mr-2 text-pink-500" />
              Obstetric Assessment
            </div>
            {expandedSections.obAssessment ? (
              <ChevronUp className="h-5 w-5 text-gray-500" />
            ) : (
              <ChevronDown className="h-5 w-5 text-gray-500" />
            )}
          </h3>
        </div>
        {expandedSections.obAssessment && (
          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      Fundal Height (cm)
                    </label>
                    <input 
                      type="number"
                      {...getInputProps({ placeholder: "32" })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      Fetal Heart Rate (bpm)
                    </label>
                    <input 
                      type="number"
                      {...getInputProps({ placeholder: "140" })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Fetal Movements
                  </label>
                  <input 
                    type="text"
                    {...getInputProps({ placeholder: "Good fetal movements" })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Fundal Height (cm)
                  </label>
                  <input 
                    type="number"
                    {...getInputProps({ placeholder: "32" })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Fetal Heart Rate (bpm)
                  </label>
                  <input 
                    type="number"
                    {...getInputProps({ placeholder: "140" })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Fetal Movements
                  </label>
                  <input 
                    type="text"
                    {...getInputProps({ placeholder: "Good fetal movements" })}
                  />
                </div>
              </div>
              <div className="space-y-6">
                <div className="space-y-4">
                  <h4 className="font-semibold text-gray-800 text-sm uppercase tracking-wide">Cervical Assessment</h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <label className="block text-xs font-medium text-gray-600">Dilation</label>
                      <input 
                        type="number" 
                        min="0" 
                        max="10" 
                        {...getInputProps({ placeholder: "0" })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200 text-center"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="block text-xs font-medium text-gray-600">Effacement</label>
                      <input 
                        type="number" 
                        min="0" 
                        max="100" 
                        {...getInputProps({ placeholder: "0" })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200 text-center"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="block text-xs font-medium text-gray-600">Station</label>
                      <input 
                        type="number" 
                        min="-5" 
                        max="5" 
                        {...getInputProps({ placeholder: "0" })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200 text-center"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Education & Counseling */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-purple-50 to-purple-100 px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <User className="h-5 w-5 mr-2 text-purple-500" />
            Education & Counseling
          </h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-800 text-sm uppercase tracking-wide">Topics Discussed</h4>
              <div className="grid grid-cols-2 gap-3">
                {['Nutrition', 'Exercise', 'Labor Signs', 'Birth Plan', 'Breastfeeding', 'Newborn Care'].map(topic => (
                  <label key={topic} className="flex items-center p-3 rounded-lg hover:bg-gray-50 transition-colors duration-200">
                    <input 
                      type="checkbox" 
                      disabled={!canEdit}
                      className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded" 
                    />
                    <span className="ml-3 text-sm font-medium text-gray-700">{topic}</span>
                  </label>
                ))}
              </div>
            </div>
            
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-800 text-sm uppercase tracking-wide">Additional Notes</h4>
              <textarea 
                rows={6} 
                {...getInputProps({
                  placeholder: "Additional counseling notes..."
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 resize-none" 
              />
            </div>
          </div>
        </div>
      </div>

      {/* Medications */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div 
          className="bg-gradient-to-r from-indigo-50 to-indigo-100 px-6 py-4 border-b border-gray-200 cursor-pointer hover:from-indigo-100 hover:to-indigo-200 transition-colors duration-200"
          onClick={() => toggleSection('medications')}
        >
          <h3 className="text-lg font-semibold text-gray-900 flex items-center justify-between">
            <div className="flex items-center">
              <Pill className="h-5 w-5 mr-2 text-indigo-500" />
              Medications
            </div>
            {expandedSections.medications ? (
              <ChevronUp className="h-5 w-5 text-gray-500" />
            ) : (
              <ChevronDown className="h-5 w-5 text-gray-500" />
            )}
          </h3>
        </div>
        {expandedSections.medications && (
          <div className="p-6">
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-800 text-sm uppercase tracking-wide">Prenatal Medications</h4>
              <div className="space-y-3">
                {['Prenatal Vitamins', 'Iron Supplement', 'Folic Acid'].map(med => (
                  <div key={med} className="flex items-center space-x-3 p-3 rounded-lg border border-gray-200">
                    <input 
                      type="checkbox" 
                      disabled={!canEdit}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <span className="text-sm font-medium text-gray-700 w-32">{med}</span>
                    <input 
                      type="text" 
                      {...getInputProps({ placeholder: "Dosage" })}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200" 
                    />
                  </div>
                ))}
              </div>
              
              {/* Other Medications */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-gray-800 text-sm uppercase tracking-wide">Other Medications</h4>
                  {canEdit && (
                    <button
                      onClick={() => setShowAddMedication(true)}
                      className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors duration-200 flex items-center space-x-1"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add Medication</span>
                    </button>
                  )}
                </div>
                
                {showAddMedication && (
                  <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={newMedication.name}
                          onChange={(e) => setNewMedication(prev => ({ ...prev, name: e.target.value }))}
                          placeholder="Medication name"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                        />
                        <input
                          type="text"
                          value={newMedication.dosage}
                          onChange={(e) => setNewMedication(prev => ({ ...prev, dosage: e.target.value }))}
                          placeholder="Dosage"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                        />
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={handleAddMedication}
                          className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors duration-200 flex items-center space-x-1"
                        >
                          <Plus className="h-4 w-4" />
                          <span>Add to List</span>
                        </button>
                        <button
                          onClick={() => {
                            setShowAddMedication(false)
                            setNewMedication({ name: '', dosage: '' })
                          }}
                          className="px-4 py-2 bg-gray-500 text-white text-sm font-medium rounded-lg hover:bg-gray-600 transition-colors duration-200"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* List of Added Medications */}
                {otherMedications.length > 0 && (
                  <div className="space-y-2">
                    {otherMedications.map((medication) => (
                      <div key={medication.id} className="flex items-center space-x-3 p-3 rounded-lg border border-gray-200 bg-white">
                        <input 
                          type="checkbox" 
                          disabled={!canEdit}
                          className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                        />
                        <span className="text-sm font-medium text-gray-700 flex-1">{medication.name}</span>
                        <span className="text-sm text-gray-500">{medication.dosage}</span>
                        {canEdit && (
                          <button
                            onClick={() => handleRemoveMedication(medication.id)}
                            className="p-1 text-red-500 hover:text-red-700 transition-colors duration-200"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Immunizations */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div 
          className="bg-gradient-to-r from-green-50 to-green-100 px-6 py-4 border-b border-gray-200 cursor-pointer hover:from-green-100 hover:to-green-200 transition-colors duration-200"
          onClick={() => toggleSection('immunizations')}
        >
          <h3 className="text-lg font-semibold text-gray-900 flex items-center justify-between">
            <div className="flex items-center">
              <Syringe className="h-5 w-5 mr-2 text-green-500" />
              Immunizations
            </div>
            {expandedSections.immunizations ? (
              <ChevronUp className="h-5 w-5 text-gray-500" />
            ) : (
              <ChevronDown className="h-5 w-5 text-gray-500" />
            )}
          </h3>
        </div>
        {expandedSections.immunizations && (
          <div className="p-6">
            <div className="space-y-3">
              {['RhIg', 'Tdap', 'Flu Vaccine', 'COVID-19'].map(immunization => (
                <div key={immunization} className="flex items-center space-x-3 p-3 rounded-lg border border-gray-200">
                  <input 
                    type="checkbox" 
                    disabled={!canEdit}
                    className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded" 
                  />
                  <span className="text-sm font-medium text-gray-700 w-24">{immunization}</span>
                  <input 
                    type="date" 
                    {...getInputProps()}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200" 
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Visit Summary & Comments */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-50 to-blue-100 px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <User className="h-5 w-5 mr-2 text-blue-500" />
            Visit Summary & Comments
          </h3>
        </div>
        <div className="p-6">
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">Visit Summary</label>
              <textarea 
                rows={4} 
                {...getInputProps({
                  placeholder: "Summary of visit findings and recommendations..."
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none" 
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">Follow-up Instructions</label>
              <textarea 
                rows={3} 
                {...getInputProps({
                  placeholder: "Instructions for patient follow-up..."
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none" 
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">Next Appointment</label>
                <input 
                  type="date" 
                  {...getInputProps()}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">Reason for Next Visit</label>
                <input 
                  type="text" 
                  {...getInputProps({
                    placeholder: "Reason for next visit (e.g., Routine follow-up, Growth scan, etc.)"
                  })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Provider Signature */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <CheckCircle className="h-5 w-5 mr-2 text-gray-500" />
            Provider Signature
          </h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">
                Provider Signature
              </label>
              <input 
                type="text" 
                {...getInputProps({ placeholder: "Dr. Jane Smith" })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-500 focus:border-transparent transition-all duration-200" 
              />
            </div>
            
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">
                Signature Date
              </label>
              <input 
                type="date" 
                {...getInputProps()}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-500 focus:border-transparent transition-all duration-200" 
              />
            </div>
            
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">
                Provider ID
              </label>
              <input 
                type="text" 
                {...getInputProps({ placeholder: "12345" })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-500 focus:border-transparent transition-all duration-200" 
              />
            </div>
          </div>
          
          {canEdit && (
            <div className="mt-6 flex justify-end">
              {isNewVisit && onMarkCompleted ? (
                <button 
                  onClick={onMarkCompleted}
                  className="px-6 py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition-colors duration-200 flex items-center space-x-2"
                >
                  <CheckCircle className="h-5 w-5" />
                  <span>Complete Visit</span>
                </button>
              ) : (
                <button className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors duration-200 flex items-center space-x-2">
                  <CheckCircle className="h-5 w-5" />
                  <span>Save Information</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}