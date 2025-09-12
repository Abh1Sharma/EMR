import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import LoginPage from '@/pages/LoginPage'
import DepartmentSelection from '@/pages/DepartmentSelection'
import UnitBoard from '@/pages/UnitBoard'
import DeliveryWizard from '@/pages/DeliveryWizard'
import PrenatalDashboard from '@/pages/PrenatalDashboard'
import PrenatalVisitForm from '@/pages/PrenatalVisitForm'
import OPRPrenatalFlowsheet from '@/pages/OPRPrenatalFlowsheet'
import PatientChartCreation from '@/pages/PatientChartCreation'
import PatientList from '@/pages/PatientList'
import ProviderAvailability from '@/components/ProviderAvailability'
import Layout from '@/components/Layout'

function App() {
  const { isAuthenticated, selectedDepartment } = useAuthStore()

  if (!isAuthenticated) {
    return <LoginPage />
  }

  // If authenticated but no department selected, show department selection
  if (!selectedDepartment) {
    return <DepartmentSelection />
  }

  return (
    <Routes>
      <Route path="/department-selection" element={<DepartmentSelection />} />
      <Route path="*" element={
        <Layout>
          <Routes>
            <Route path="/board" element={<UnitBoard />} />
            <Route path="/provider-availability" element={<ProviderAvailability />} />
            <Route path="/encounter/:encounterId/delivery" element={<DeliveryWizard />} />
            <Route path="/prenatal" element={<PrenatalDashboard />} />
            <Route path="/prenatal/new-visit" element={<PrenatalVisitForm />} />
                        <Route path="/prenatal/visits/:visitId" element={<PrenatalVisitForm />} />
                        <Route path="/prenatal/visits/:patientId/new" element={<PrenatalVisitForm />} />
                        <Route path="/prenatal/opr" element={<OPRPrenatalFlowsheet />} />
                        <Route path="/prenatal/new-chart" element={<PatientChartCreation />} />
                        <Route path="/prenatal/chart/:patientId/opr" element={<OPRPrenatalFlowsheet />} />
                        <Route path="/patients" element={<PatientList />} />
            <Route path="/prenatal/clerk" element={<PrenatalDashboard />} />
            <Route path="/prenatal/ob" element={<PrenatalDashboard />} />
            <Route path="/prenatal/nursing" element={<PrenatalDashboard />} />
            <Route path="/unit/clerk" element={<UnitBoard />} />
            <Route path="/unit/ob" element={<UnitBoard />} />
            <Route path="/unit/nursing" element={<UnitBoard />} />
            <Route path="/triage/ob" element={<UnitBoard />} />
            <Route path="/triage/nursing" element={<UnitBoard />} />
            <Route path="/" element={<Navigate to="/board" replace />} />
          </Routes>
        </Layout>
      } />
    </Routes>
  )
}

export default App