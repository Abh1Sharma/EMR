import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Check, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'

export default function DeliveryWizard() {
  const { encounterId } = useParams<{ encounterId: string }>()
  const navigate = useNavigate()
  const [currentStep, setCurrentStep] = useState(1)
  const [deliveryId, setDeliveryId] = useState<string | null>(null)

  const steps = [
    { id: 1, title: 'Maternal & Labor', component: 'MaternalPanel' },
    { id: 2, title: 'Delivery Type', component: 'TypePanel' },
    { id: 3, title: 'Babies', component: 'BabyPanel' },
    { id: 4, title: 'Staff & Counts', component: 'StaffCountsPanel' },
    { id: 5, title: 'Review & Complete', component: 'ReviewPanel' },
  ]

  useEffect(() => {
    // Start delivery when component mounts
    startDelivery()
  }, [encounterId])

  const startDelivery = async () => {
    try {
      // This would call the API to start delivery
      // const response = await deliveryApi.start({ encounterId })
      // setDeliveryId(response.deliveryId)
      
      // For now, just show a placeholder
      toast.success('Delivery wizard started')
    } catch (error) {
      toast.error('Failed to start delivery')
      navigate('/board')
    }
  }

  const handleStepChange = (stepId: number) => {
    setCurrentStep(stepId)
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return <MaternalPanelPlaceholder />
      case 2:
        return <TypePanelPlaceholder />
      case 3:
        return <BabyPanelPlaceholder />
      case 4:
        return <StaffCountsPanelPlaceholder />
      case 5:
        return <ReviewPanelPlaceholder />
      default:
        return <div>Step not found</div>
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/board')}
                className="btn btn-secondary btn-sm"
              >
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back to Board
              </button>
              <h1 className="text-xl font-bold text-gray-900">Delivery Wizard</h1>
            </div>
            
            <div className="text-sm text-gray-600">
              Encounter: {encounterId}
            </div>
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Sidebar with steps */}
        <div className="w-64 bg-white shadow-sm">
          <div className="p-4">
            <h2 className="text-sm font-medium text-gray-900 mb-4">Steps</h2>
            <nav className="space-y-2">
              {steps.map((step) => (
                <button
                  key={step.id}
                  onClick={() => handleStepChange(step.id)}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm ${
                    currentStep === step.id
                      ? 'bg-primary-100 text-primary-700 font-medium'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center">
                    <span className={`inline-flex items-center justify-center h-6 w-6 rounded-full text-xs mr-3 ${
                      currentStep === step.id
                        ? 'bg-primary-600 text-white'
                        : step.id < currentStep
                        ? 'bg-green-500 text-white'
                        : 'bg-gray-200 text-gray-600'
                    }`}>
                      {step.id < currentStep ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        step.id
                      )}
                    </span>
                    {step.title}
                  </div>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Main content */}
        <div className="flex-1 p-6">
          <div className="max-w-4xl mx-auto">
            {renderStepContent()}
          </div>
        </div>
      </div>
    </div>
  )
}

// Placeholder components for each step
function MaternalPanelPlaceholder() {
  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Maternal & Labor</h2>
        <p className="text-gray-600">Record maternal conditions and labor progress</p>
      </div>
      <div className="card-content">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">Induction & Augmentation</h3>
            <div className="space-y-3">
              <div>
                <label className="label">Induction Methods</label>
                <input type="text" className="input" placeholder="Enter methods..." />
              </div>
              <div>
                <label className="label">Induction Reason</label>
                <input type="text" className="input" placeholder="Enter reason..." />
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">Surveillance & Pain</h3>
            <div className="space-y-3">
              <div>
                <label className="label">Fetal Surveillance</label>
                <input type="text" className="input" placeholder="Enter surveillance methods..." />
              </div>
              <div>
                <label className="label">Pain Management</label>
                <input type="text" className="input" placeholder="Enter pain management..." />
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-yellow-600 mr-2" />
            <span className="text-sm text-yellow-800">
              This is a placeholder. The full delivery wizard will be implemented with proper form handling, validation, and API integration.
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

function TypePanelPlaceholder() {
  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Delivery Type</h2>
        <p className="text-gray-600">Select delivery type and related details</p>
      </div>
      <div className="card-content">
        <div className="space-y-4">
          <div>
            <label className="label">Delivery Type</label>
            <select className="input">
              <option value="">Select delivery type...</option>
              <option value="vaginal">Vaginal</option>
              <option value="assisted">Assisted</option>
              <option value="cs">C-Section</option>
            </select>
          </div>
          
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-md">
            <span className="text-sm text-blue-800">
              Conditional fields will appear based on delivery type selection.
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

function BabyPanelPlaceholder() {
  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Baby Details</h2>
        <p className="text-gray-600">Record information for each baby</p>
      </div>
      <div className="card-content">
        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex space-x-8">
            <button className="border-b-2 border-primary-500 py-2 px-1 text-sm font-medium text-primary-600">
              Baby A
            </button>
            <button className="border-b-2 border-transparent py-2 px-1 text-sm font-medium text-gray-500 hover:text-gray-700">
              Baby B
            </button>
            <button className="border-b-2 border-transparent py-2 px-1 text-sm font-medium text-gray-500 hover:text-gray-700">
              Baby C
            </button>
          </nav>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">Basic Information</h3>
            <div className="space-y-3">
              <div>
                <label className="label">Sex</label>
                <select className="input">
                  <option value="">Select...</option>
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="ambiguous">Ambiguous</option>
                </select>
              </div>
              <div>
                <label className="label">Birth Weight (g)</label>
                <input type="number" className="input" placeholder="3500" />
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">APGAR Scores</h3>
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="label">1 min</label>
                  <input type="number" min="0" max="10" className="input" />
                </div>
                <div>
                  <label className="label">5 min</label>
                  <input type="number" min="0" max="10" className="input" />
                </div>
                <div>
                  <label className="label">10 min</label>
                  <input type="number" min="0" max="10" className="input" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function StaffCountsPanelPlaceholder() {
  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Staff & Counts</h2>
        <p className="text-gray-600">Record staff present and instrument/supply counts</p>
      </div>
      <div className="card-content">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">Staff</h3>
            <div className="space-y-3">
              <div>
                <label className="label">Staff Who Caught Baby</label>
                <input type="text" className="input" placeholder="RN Smith" />
              </div>
              <div>
                <label className="label">Other Staff Present</label>
                <input type="text" className="input" placeholder="Dr. Jones, RN Brown" />
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">Counts</h3>
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="label">Instruments</label>
                  <input type="number" className="input" placeholder="12" />
                </div>
                <div>
                  <label className="label">Needles</label>
                  <input type="number" className="input" placeholder="6" />
                </div>
                <div>
                  <label className="label">Sponges</label>
                  <input type="number" className="input" placeholder="8" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function ReviewPanelPlaceholder() {
  return (
    <div className="space-y-6">
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Review & Complete</h2>
          <p className="text-gray-600">Review all information before completing the delivery</p>
        </div>
        <div className="card-content">
          <div className="bg-green-50 border border-green-200 rounded-md p-4">
            <div className="flex items-center">
              <Check className="h-5 w-5 text-green-600 mr-2" />
              <span className="text-sm text-green-800">
                All required fields are complete. Ready to finalize delivery.
              </span>
            </div>
          </div>
          
          <div className="mt-6 flex space-x-4">
            <button className="btn btn-success btn-lg">
              <Check className="h-5 w-5 mr-2" />
              Complete Delivery
            </button>
            <button className="btn btn-secondary btn-lg">
              Download PDF
            </button>
            <button className="btn btn-secondary btn-lg">
              Export BORN CSV
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}