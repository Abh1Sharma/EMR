import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import LoginPage from '@/pages/LoginPage'
import UnitBoard from '@/pages/UnitBoard'
import DeliveryWizard from '@/pages/DeliveryWizard'
import Layout from '@/components/Layout'

function App() {
  const { isAuthenticated } = useAuthStore()

  if (!isAuthenticated) {
    return <LoginPage />
  }

  return (
    <Layout>
      <Routes>
        <Route path="/board" element={<UnitBoard />} />
        <Route path="/encounter/:encounterId/delivery" element={<DeliveryWizard />} />
        <Route path="/" element={<Navigate to="/board" replace />} />
      </Routes>
    </Layout>
  )
}

export default App