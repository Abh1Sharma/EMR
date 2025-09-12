import { useState, useEffect } from 'react'
import { ArrowLeft, User, FileText, Save, AlertCircle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

interface PatientDemographics {
  firstName: string
  lastName: string
  healthCardNumber: string
  dateOfBirth: string
  phoneNumber: string
  email: string
  address: string
  city: string
  postalCode: string
  emergencyContact: string
  emergencyPhone: string
  partnerName: string
  partnerPhone: string
  // Insurance Information
  primaryInsurance: 'OHIP' | 'private' | 'self_pay' | 'other'
  privateInsuranceProvider?: string
  privateInsurancePolicyNumber?: string
  privateInsuranceGroupNumber?: string
  privateInsuranceEffectiveDate?: string
  privateInsuranceExpiryDate?: string
  secondaryInsurance?: 'OHIP' | 'private' | 'self_pay' | 'other'
  secondaryInsuranceProvider?: string
  secondaryInsurancePolicyNumber?: string
  secondaryInsuranceGroupNumber?: string
  secondaryInsuranceEffectiveDate?: string
  secondaryInsuranceExpiryDate?: string
  insuranceNotes?: string
}

export default function PatientChartCreation() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [demographics, setDemographics] = useState<PatientDemographics>({
    firstName: '',
    lastName: '',
    healthCardNumber: '',
    dateOfBirth: '',
    phoneNumber: '',
    email: '',
    address: '',
    city: '',
    postalCode: '',
    emergencyContact: '',
    emergencyPhone: '',
    partnerName: '',
    partnerPhone: '',
    // Insurance Information
    primaryInsurance: 'OHIP',
    privateInsuranceProvider: '',
    privateInsurancePolicyNumber: '',
    privateInsuranceGroupNumber: '',
    privateInsuranceEffectiveDate: '',
    privateInsuranceExpiryDate: '',
    secondaryInsurance: 'OHIP',
    secondaryInsuranceProvider: '',
    secondaryInsurancePolicyNumber: '',
    secondaryInsuranceGroupNumber: '',
    secondaryInsuranceEffectiveDate: '',
    secondaryInsuranceExpiryDate: '',
    insuranceNotes: ''
  })
  const [loading, setLoading] = useState(false)

  const handleInputChange = (field: keyof PatientDemographics, value: string) => {
    setDemographics(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const validateStep1 = () => {
    const required = ['firstName', 'lastName', 'healthCardNumber', 'dateOfBirth']
    return required.every(field => demographics[field as keyof PatientDemographics].trim() !== '')
  }

  const handleNext = () => {
    if (step === 1 && !validateStep1()) {
      toast.error('Please fill in all required fields')
      return
    }
    setStep(2)
  }

  const handleCreateChart = async () => {
    if (!validateStep1()) {
      toast.error('Please fill in all required fields')
      return
    }

    setLoading(true)
    try {
      // Mock API call - replace with actual implementation
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Generate a mock patient ID
      const patientId = `PAT-${Date.now()}`
      
      // Calculate age from date of birth
      const age = new Date().getFullYear() - new Date(demographics.dateOfBirth).getFullYear()
      
      // Create comprehensive patient data
      const newPatient = {
        id: patientId,
        // Demographics
        firstName: demographics.firstName,
        lastName: demographics.lastName,
        healthCardNumber: demographics.healthCardNumber,
        dateOfBirth: demographics.dateOfBirth,
        age: age,
        phoneNumber: demographics.phoneNumber,
        email: demographics.email,
        address: demographics.address,
        city: demographics.city,
        postalCode: demographics.postalCode,
        emergencyContact: demographics.emergencyContact,
        emergencyPhone: demographics.emergencyPhone,
        partnerName: demographics.partnerName,
        partnerPhone: demographics.partnerPhone,
        
        // Insurance Information
        primaryInsurance: demographics.primaryInsurance,
        privateInsuranceProvider: demographics.privateInsuranceProvider,
        privateInsurancePolicyNumber: demographics.privateInsurancePolicyNumber,
        privateInsuranceGroupNumber: demographics.privateInsuranceGroupNumber,
        privateInsuranceEffectiveDate: demographics.privateInsuranceEffectiveDate,
        privateInsuranceExpiryDate: demographics.privateInsuranceExpiryDate,
        secondaryInsurance: demographics.secondaryInsurance,
        secondaryInsuranceProvider: demographics.secondaryInsuranceProvider,
        secondaryInsurancePolicyNumber: demographics.secondaryInsurancePolicyNumber,
        secondaryInsuranceGroupNumber: demographics.secondaryInsuranceGroupNumber,
        secondaryInsuranceEffectiveDate: demographics.secondaryInsuranceEffectiveDate,
        secondaryInsuranceExpiryDate: demographics.secondaryInsuranceExpiryDate,
        insuranceNotes: demographics.insuranceNotes,
        
        // Obstetric History (to be filled in OPR)
        gravida: 0,
        para: 0,
        gtpal: 'G0P0A0L0',
        lastMenstrualPeriod: '',
        estimatedDueDate: '',
        currentGestationalAge: '',
        
        // Current Status
        currentDepartment: 'prenatal' as const,
        currentStatus: 'waiting' as const,
        currentProvider: 'TBD',
        currentLocation: 'Prenatal Clinic',
        
        // Visit History
        totalVisits: 0,
        lastVisitDate: new Date().toISOString().split('T')[0],
        
        // Risk Factors
        riskLevel: 'low' as const,
        riskFactors: [],
        
        // Current Pregnancy Complications
        complications: [],
        
        // Flags and Alerts
        alerts: ['New patient - OPR Part 1 pending'],
        flags: ['New patient'],
        
        // Timestamps
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        lastModifiedBy: 'System'
      }
      
      // Store in localStorage for demo purposes (replace with actual API call)
      const existingPatients = JSON.parse(localStorage.getItem('comprehensivePatients') || '[]')
      existingPatients.push(newPatient)
      localStorage.setItem('comprehensivePatients', JSON.stringify(existingPatients))
      
      toast.success('Patient chart created successfully!')
      
      // Navigate to the OPR flowsheet for this patient
      navigate(`/prenatal/chart/${patientId}/opr`)
    } catch (error) {
      toast.error('Failed to create patient chart')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center space-x-4 mb-4">
          <button
            onClick={() => navigate('/prenatal')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Create Patient Chart</h1>
            <p className="text-gray-600">Start a new patient chart with OPR documentation</p>
          </div>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center space-x-4 mb-8">
          <div className={`flex items-center space-x-2 ${step >= 1 ? 'text-primary-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              step >= 1 ? 'bg-primary-600 text-white' : 'bg-gray-200'
            }`}>
              1
            </div>
            <span className="font-medium">Demographics</span>
          </div>
          <div className="flex-1 h-0.5 bg-gray-200">
            <div className={`h-full transition-all duration-300 ${step >= 2 ? 'bg-primary-600' : 'bg-gray-200'}`}></div>
          </div>
          <div className={`flex items-center space-x-2 ${step >= 2 ? 'text-primary-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              step >= 2 ? 'bg-primary-600 text-white' : 'bg-gray-200'
            }`}>
              2
            </div>
            <span className="font-medium">Review & Create</span>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto">
        {step === 1 && (
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Patient Demographics</h2>
              <p className="text-sm text-gray-600">Enter the patient's basic information to create their chart</p>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Personal Information */}
                <div className="space-y-4">
                  <h3 className="text-md font-medium text-gray-900 flex items-center">
                    <User className="h-4 w-4 mr-2" />
                    Personal Information
                  </h3>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      First Name *
                    </label>
                    <input
                      type="text"
                      value={demographics.firstName}
                      onChange={(e) => handleInputChange('firstName', e.target.value)}
                      className="input w-full"
                      placeholder="Enter first name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Last Name *
                    </label>
                    <input
                      type="text"
                      value={demographics.lastName}
                      onChange={(e) => handleInputChange('lastName', e.target.value)}
                      className="input w-full"
                      placeholder="Enter last name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Health Card Number *
                    </label>
                    <input
                      type="text"
                      value={demographics.healthCardNumber}
                      onChange={(e) => handleInputChange('healthCardNumber', e.target.value)}
                      className="input w-full"
                      placeholder="1234-567-890"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date of Birth *
                    </label>
                    <input
                      type="date"
                      value={demographics.dateOfBirth}
                      onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                      className="input w-full"
                    />
                  </div>
                </div>

                {/* Contact Information */}
                <div className="space-y-4">
                  <h3 className="text-md font-medium text-gray-900 flex items-center">
                    <FileText className="h-4 w-4 mr-2" />
                    Contact Information
                  </h3>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={demographics.phoneNumber}
                      onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                      className="input w-full"
                      placeholder="(555) 123-4567"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      value={demographics.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className="input w-full"
                      placeholder="patient@email.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Address
                    </label>
                    <input
                      type="text"
                      value={demographics.address}
                      onChange={(e) => handleInputChange('address', e.target.value)}
                      className="input w-full"
                      placeholder="123 Main Street"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        City
                      </label>
                      <input
                        type="text"
                        value={demographics.city}
                        onChange={(e) => handleInputChange('city', e.target.value)}
                        className="input w-full"
                        placeholder="Toronto"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Postal Code
                      </label>
                      <input
                        type="text"
                        value={demographics.postalCode}
                        onChange={(e) => handleInputChange('postalCode', e.target.value)}
                        className="input w-full"
                        placeholder="M5V 3A8"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Emergency Contact */}
              <div className="mt-8 pt-6 border-t border-gray-200">
                <h3 className="text-md font-medium text-gray-900 mb-4">Emergency Contact</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Emergency Contact Name
                    </label>
                    <input
                      type="text"
                      value={demographics.emergencyContact}
                      onChange={(e) => handleInputChange('emergencyContact', e.target.value)}
                      className="input w-full"
                      placeholder="Emergency contact name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Emergency Contact Phone
                    </label>
                    <input
                      type="tel"
                      value={demographics.emergencyPhone}
                      onChange={(e) => handleInputChange('emergencyPhone', e.target.value)}
                      className="input w-full"
                      placeholder="(555) 987-6543"
                    />
                  </div>
                </div>
              </div>

              {/* Partner Information */}
              <div className="mt-8 pt-6 border-t border-gray-200">
                <h3 className="text-md font-medium text-gray-900 mb-4">Partner/Support Person</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Partner Name
                    </label>
                    <input
                      type="text"
                      value={demographics.partnerName}
                      onChange={(e) => handleInputChange('partnerName', e.target.value)}
                      className="input w-full"
                      placeholder="Partner's name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Partner Phone
                    </label>
                    <input
                      type="tel"
                      value={demographics.partnerPhone}
                      onChange={(e) => handleInputChange('partnerPhone', e.target.value)}
                      className="input w-full"
                      placeholder="(555) 456-7890"
                    />
                  </div>
                </div>
              </div>

              {/* Insurance Information */}
              <div className="mt-8 pt-6 border-t border-gray-200">
                <h3 className="text-md font-medium text-gray-900 mb-4">Insurance Information</h3>
                
                {/* Primary Insurance */}
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-gray-700 mb-3">Primary Insurance</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Insurance Type *
                      </label>
                      <select
                        value={demographics.primaryInsurance}
                        onChange={(e) => handleInputChange('primaryInsurance', e.target.value)}
                        className="input w-full"
                      >
                        <option value="OHIP">OHIP (Ontario Health Insurance Plan)</option>
                        <option value="private">Private Insurance</option>
                        <option value="self_pay">Self Pay</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    
                    {demographics.primaryInsurance === 'private' && (
                      <>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Insurance Provider
                          </label>
                          <select
                            value={demographics.privateInsuranceProvider || ''}
                            onChange={(e) => handleInputChange('privateInsuranceProvider', e.target.value)}
                            className="input w-full"
                          >
                            <option value="">Select Provider</option>
                            <option value="Sun Life Financial">Sun Life Financial</option>
                            <option value="Manulife Financial">Manulife Financial</option>
                            <option value="Great-West Life">Great-West Life</option>
                            <option value="Desjardins Insurance">Desjardins Insurance</option>
                            <option value="Industrial Alliance">Industrial Alliance</option>
                            <option value="Blue Cross">Blue Cross</option>
                            <option value="Green Shield Canada">Green Shield Canada</option>
                            <option value="Empire Life">Empire Life</option>
                            <option value="Canada Life">Canada Life</option>
                            <option value="RBC Insurance">RBC Insurance</option>
                            <option value="TD Insurance">TD Insurance</option>
                            <option value="BMO Insurance">BMO Insurance</option>
                            <option value="Scotia Life">Scotia Life</option>
                            <option value="CIBC Insurance">CIBC Insurance</option>
                            <option value="other">Other</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Policy Number
                          </label>
                          <input
                            type="text"
                            value={demographics.privateInsurancePolicyNumber || ''}
                            onChange={(e) => handleInputChange('privateInsurancePolicyNumber', e.target.value)}
                            className="input w-full"
                            placeholder="Policy number"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Group Number
                          </label>
                          <input
                            type="text"
                            value={demographics.privateInsuranceGroupNumber || ''}
                            onChange={(e) => handleInputChange('privateInsuranceGroupNumber', e.target.value)}
                            className="input w-full"
                            placeholder="Group number"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Effective Date
                          </label>
                          <input
                            type="date"
                            value={demographics.privateInsuranceEffectiveDate || ''}
                            onChange={(e) => handleInputChange('privateInsuranceEffectiveDate', e.target.value)}
                            className="input w-full"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Expiry Date
                          </label>
                          <input
                            type="date"
                            value={demographics.privateInsuranceExpiryDate || ''}
                            onChange={(e) => handleInputChange('privateInsuranceExpiryDate', e.target.value)}
                            className="input w-full"
                          />
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Secondary Insurance */}
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-gray-700 mb-3">Secondary Insurance (Optional)</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Insurance Type
                      </label>
                      <select
                        value={demographics.secondaryInsurance || 'OHIP'}
                        onChange={(e) => handleInputChange('secondaryInsurance', e.target.value)}
                        className="input w-full"
                      >
                        <option value="OHIP">OHIP (Ontario Health Insurance Plan)</option>
                        <option value="private">Private Insurance</option>
                        <option value="self_pay">Self Pay</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    
                    {demographics.secondaryInsurance === 'private' && (
                      <>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Insurance Provider
                          </label>
                          <select
                            value={demographics.secondaryInsuranceProvider || ''}
                            onChange={(e) => handleInputChange('secondaryInsuranceProvider', e.target.value)}
                            className="input w-full"
                          >
                            <option value="">Select Provider</option>
                            <option value="Sun Life Financial">Sun Life Financial</option>
                            <option value="Manulife Financial">Manulife Financial</option>
                            <option value="Great-West Life">Great-West Life</option>
                            <option value="Desjardins Insurance">Desjardins Insurance</option>
                            <option value="Industrial Alliance">Industrial Alliance</option>
                            <option value="Blue Cross">Blue Cross</option>
                            <option value="Green Shield Canada">Green Shield Canada</option>
                            <option value="Empire Life">Empire Life</option>
                            <option value="Canada Life">Canada Life</option>
                            <option value="RBC Insurance">RBC Insurance</option>
                            <option value="TD Insurance">TD Insurance</option>
                            <option value="BMO Insurance">BMO Insurance</option>
                            <option value="Scotia Life">Scotia Life</option>
                            <option value="CIBC Insurance">CIBC Insurance</option>
                            <option value="other">Other</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Policy Number
                          </label>
                          <input
                            type="text"
                            value={demographics.secondaryInsurancePolicyNumber || ''}
                            onChange={(e) => handleInputChange('secondaryInsurancePolicyNumber', e.target.value)}
                            className="input w-full"
                            placeholder="Policy number"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Group Number
                          </label>
                          <input
                            type="text"
                            value={demographics.secondaryInsuranceGroupNumber || ''}
                            onChange={(e) => handleInputChange('secondaryInsuranceGroupNumber', e.target.value)}
                            className="input w-full"
                            placeholder="Group number"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Effective Date
                          </label>
                          <input
                            type="date"
                            value={demographics.secondaryInsuranceEffectiveDate || ''}
                            onChange={(e) => handleInputChange('secondaryInsuranceEffectiveDate', e.target.value)}
                            className="input w-full"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Expiry Date
                          </label>
                          <input
                            type="date"
                            value={demographics.secondaryInsuranceExpiryDate || ''}
                            onChange={(e) => handleInputChange('secondaryInsuranceExpiryDate', e.target.value)}
                            className="input w-full"
                          />
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Insurance Notes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Insurance Notes
                  </label>
                  <textarea
                    value={demographics.insuranceNotes || ''}
                    onChange={(e) => handleInputChange('insuranceNotes', e.target.value)}
                    className="input w-full"
                    rows={3}
                    placeholder="Additional insurance information, special coverage notes, etc."
                  />
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end">
              <button
                onClick={handleNext}
                disabled={!validateStep1()}
                className="btn btn-primary"
              >
                Next: Review & Create
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Review Patient Information</h2>
              <p className="text-sm text-gray-600">Review the information before creating the patient chart</p>
            </div>

            <div className="p-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <div className="flex items-start">
                  <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5 mr-3" />
                  <div>
                    <h3 className="text-sm font-medium text-blue-800">Creating Patient Chart</h3>
                    <p className="text-sm text-blue-700 mt-1">
                      Once created, you'll be able to access the OPR prenatal flowsheet to complete Part 1 (Demographics & Medical History), 
                      Part 2 (Current Pregnancy), and Part 3 (Visit Flowsheets) for this patient.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-md font-medium text-gray-900 mb-3">Patient Details</h3>
                  <dl className="space-y-2">
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Name</dt>
                      <dd className="text-sm text-gray-900">{demographics.firstName} {demographics.lastName}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Health Card</dt>
                      <dd className="text-sm text-gray-900">{demographics.healthCardNumber}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Date of Birth</dt>
                      <dd className="text-sm text-gray-900">{demographics.dateOfBirth}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Phone</dt>
                      <dd className="text-sm text-gray-900">{demographics.phoneNumber || 'Not provided'}</dd>
                    </div>
                  </dl>
                </div>

                <div>
                  <h3 className="text-md font-medium text-gray-900 mb-3">Contact Information</h3>
                  <dl className="space-y-2">
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Email</dt>
                      <dd className="text-sm text-gray-900">{demographics.email || 'Not provided'}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Address</dt>
                      <dd className="text-sm text-gray-900">
                        {demographics.address ? `${demographics.address}, ${demographics.city} ${demographics.postalCode}` : 'Not provided'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Emergency Contact</dt>
                      <dd className="text-sm text-gray-900">
                        {demographics.emergencyContact ? `${demographics.emergencyContact} (${demographics.emergencyPhone})` : 'Not provided'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Partner</dt>
                      <dd className="text-sm text-gray-900">
                        {demographics.partnerName ? `${demographics.partnerName} (${demographics.partnerPhone})` : 'Not provided'}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div>
                  <h3 className="text-md font-medium text-gray-900 mb-3">Insurance Information</h3>
                  <dl className="space-y-2">
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Primary Insurance</dt>
                      <dd className="text-sm text-gray-900">
                        {demographics.primaryInsurance === 'OHIP' ? 'OHIP (Ontario Health Insurance Plan)' :
                         demographics.primaryInsurance === 'private' ? `Private - ${demographics.privateInsuranceProvider || 'Not specified'}` :
                         demographics.primaryInsurance === 'self_pay' ? 'Self Pay' : 'Other'}
                      </dd>
                    </div>
                    {demographics.primaryInsurance === 'private' && demographics.privateInsuranceProvider && (
                      <>
                        <div>
                          <dt className="text-sm font-medium text-gray-500">Policy Number</dt>
                          <dd className="text-sm text-gray-900">{demographics.privateInsurancePolicyNumber || 'Not provided'}</dd>
                        </div>
                        <div>
                          <dt className="text-sm font-medium text-gray-500">Group Number</dt>
                          <dd className="text-sm text-gray-900">{demographics.privateInsuranceGroupNumber || 'Not provided'}</dd>
                        </div>
                      </>
                    )}
                    {demographics.secondaryInsurance && demographics.secondaryInsurance !== 'OHIP' && (
                      <div>
                        <dt className="text-sm font-medium text-gray-500">Secondary Insurance</dt>
                        <dd className="text-sm text-gray-900">
                          {demographics.secondaryInsurance === 'private' ? `Private - ${demographics.secondaryInsuranceProvider || 'Not specified'}` :
                           demographics.secondaryInsurance === 'self_pay' ? 'Self Pay' : 'Other'}
                        </dd>
                      </div>
                    )}
                    {demographics.insuranceNotes && (
                      <div>
                        <dt className="text-sm font-medium text-gray-500">Insurance Notes</dt>
                        <dd className="text-sm text-gray-900">{demographics.insuranceNotes}</dd>
                      </div>
                    )}
                  </dl>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-between">
              <button
                onClick={() => setStep(1)}
                className="btn btn-secondary"
              >
                Back to Edit
              </button>
              <button
                onClick={handleCreateChart}
                disabled={loading}
                className="btn btn-primary flex items-center"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Creating Chart...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Create Patient Chart
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
