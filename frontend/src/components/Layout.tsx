import { ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { LogOut, User, Heart, LayoutDashboard, Stethoscope, Settings, ArrowLeft, Calendar } from 'lucide-react'

interface LayoutProps {
  children: ReactNode
}

export default function Layout({ children }: LayoutProps) {
  const { user, logout, selectedDepartment, clearDepartment } = useAuthStore()
  const location = useLocation()
  const navigate = useNavigate()

  const getDepartmentName = (deptId: string | null) => {
    if (!deptId) return 'No Department'
    
    const departmentMap: { [key: string]: string } = {
      'clerk-prenatal': 'Prenatal (Clerk)',
      'clerk-unit': 'Birthing Unit (Clerk)',
      'ob-prenatal': 'Prenatal (OB)',
      'nursing-prenatal': 'Prenatal (Nursing)',
      'ob-triage': 'Triage (OB)',
      'nursing-triage': 'Triage (Nursing)',
      'ob-unit': 'Birthing Unit (OB)',
      'nursing-unit': 'Birthing Unit (Nursing)'
    }
    
    return departmentMap[deptId] || 'Unknown Department'
  }

  const handleSwitchDepartment = () => {
    clearDepartment()
    navigate('/department-selection')
  }

  const navigation = [
    { name: 'Unit Board', href: '/board', icon: LayoutDashboard },
    { name: 'Prenatal Clinic', href: '/prenatal', icon: Stethoscope },
    { name: 'Provider Availability', href: '/provider-availability', icon: Calendar },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center">
                <Heart className="h-8 w-8 text-primary-600" />
                <span className="ml-2 text-xl font-bold text-gray-900">
                  L&D Overlay
                </span>
              </div>
              
              {/* Navigation */}
              <nav className="ml-8 flex space-x-8">
                {navigation.map((item) => {
                  const Icon = item.icon
                  const isActive = location.pathname.startsWith(item.href)
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-primary-100 text-primary-700'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.name}</span>
                    </Link>
                  )
                })}
              </nav>
            </div>

            <div className="flex items-center space-x-4">
              {/* Department Info */}
              <div className="flex items-center space-x-2 px-3 py-1 bg-blue-50 rounded-lg">
                <Settings className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-800">
                  {getDepartmentName(selectedDepartment)}
                </span>
                <button
                  onClick={handleSwitchDepartment}
                  className="text-blue-600 hover:text-blue-800 transition-colors"
                  title="Switch Department"
                >
                  <ArrowLeft className="h-3 w-3 rotate-180" />
                </button>
              </div>

              {/* User Info */}
              <div className="flex items-center space-x-2">
                <User className="h-4 w-4 text-gray-500" />
                <span className="text-sm text-gray-700">{user?.displayName}</span>
                <span className="badge badge-primary">{user?.role}</span>
              </div>
              
              <button
                onClick={logout}
                className="btn btn-secondary btn-sm"
              >
                <LogOut className="h-4 w-4 mr-1" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1">
        {children}
      </main>
    </div>
  )
}