import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, 
  Stethoscope, 
  ClipboardList, 
  FileText, 
  Heart, 
  Baby, 
  Users, 
  Shield,
  ArrowRight,
  LogOut
} from 'lucide-react';
import { useAuthStore } from '../stores/authStore';

interface Department {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  route: string;
}

const DepartmentSelection: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout, selectDepartment } = useAuthStore();

  const allDepartments: Department[] = [
    {
      id: 'clerk-prenatal',
      name: 'Prenatal (Clerk)',
      description: 'Administrative tasks for prenatal clinic',
      icon: <FileText className="h-6 w-6" />,
      color: 'from-blue-500 to-blue-600',
      route: '/prenatal/clerk'
    },
    {
      id: 'clerk-unit',
      name: 'Birthing Unit (Clerk)',
      description: 'Administrative tasks for labor & delivery unit',
      icon: <ClipboardList className="h-6 w-6" />,
      color: 'from-purple-500 to-purple-600',
      route: '/unit/clerk'
    },
    {
      id: 'ob-prenatal',
      name: 'Prenatal (OB)',
      description: 'Physician prenatal clinic and documentation',
      icon: <Stethoscope className="h-6 w-6" />,
      color: 'from-green-500 to-green-600',
      route: '/prenatal/ob'
    },
    {
      id: 'nursing-prenatal',
      name: 'Prenatal (Nursing)',
      description: 'Nurse prenatal clinic documentation',
      icon: <Heart className="h-6 w-6" />,
      color: 'from-pink-500 to-pink-600',
      route: '/prenatal/nursing'
    },
    {
      id: 'ob-triage',
      name: 'Triage (OB)',
      description: 'Physician triage assessment and decisions',
      icon: <User className="h-6 w-6" />,
      color: 'from-orange-500 to-orange-600',
      route: '/triage/ob'
    },
    {
      id: 'nursing-triage',
      name: 'Triage (Nursing)',
      description: 'Nurse triage assessment and documentation',
      icon: <Users className="h-6 w-6" />,
      color: 'from-red-500 to-red-600',
      route: '/triage/nursing'
    },
    {
      id: 'ob-unit',
      name: 'Birthing Unit (OB)',
      description: 'Physician labor & delivery unit care',
      icon: <Baby className="h-6 w-6" />,
      color: 'from-indigo-500 to-indigo-600',
      route: '/unit/ob'
    },
    {
      id: 'nursing-unit',
      name: 'Birthing Unit (Nursing)',
      description: 'Nurse labor & delivery unit care',
      icon: <Shield className="h-6 w-6" />,
      color: 'from-teal-500 to-teal-600',
      route: '/unit/nursing'
    }
  ];

  // Filter departments based on user role
  const getAvailableDepartments = (): Department[] => {
    if (!user) return [];

    switch (user.role) {
      case 'ADMIN':
        return allDepartments; // Admin can access all departments
      case 'OB':
        return allDepartments.filter(dept => 
          dept.id.includes('ob')
        );
      case 'RN':
        return allDepartments.filter(dept => 
          dept.id.includes('nursing')
        );
      case 'CLERK':
        return allDepartments.filter(dept => 
          dept.id.includes('clerk')
        );
      case 'EDUCATOR':
        return allDepartments.filter(dept => 
          dept.id.includes('prenatal') || dept.id.includes('clerk')
        );
      default:
        return [];
    }
  };

  const availableDepartments = getAvailableDepartments();

  const handleDepartmentSelect = (department: Department) => {
    selectDepartment(department.id);
    navigate(department.route);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <Stethoscope className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">EMR Overlay System</h1>
                <p className="text-sm text-gray-500">Department Selection</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{user?.displayName}</p>
                <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Select Your Department
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Choose the department you want to work in. Available options are based on your role and permissions.
          </p>
        </div>

        {/* Department List */}
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
            {availableDepartments.map((department, index) => (
              <div
                key={department.id}
                onClick={() => handleDepartmentSelect(department)}
                className={`group cursor-pointer transition-all duration-200 hover:bg-gray-50 ${
                  index !== availableDepartments.length - 1 ? 'border-b border-gray-100' : ''
                }`}
              >
                <div className="p-6 flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className={`p-3 rounded-xl bg-gradient-to-r ${department.color} text-white`}>
                      {department.icon}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                        {department.name}
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        {department.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 text-gray-400 group-hover:text-blue-600 transition-colors">
                    <span className="text-sm font-medium">Access</span>
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* No Departments Available */}
        {availableDepartments.length === 0 && (
          <div className="text-center py-12">
            <div className="p-4 bg-yellow-50 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <User className="h-8 w-8 text-yellow-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No Departments Available
            </h3>
            <p className="text-gray-600">
              Your current role doesn't have access to any departments. Please contact your administrator.
            </p>
          </div>
        )}

        {/* Role Information */}
        <div className="mt-12 bg-blue-50 rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-3">
            Role-Based Access
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="font-medium text-blue-800">Admin:</span>
              <span className="text-blue-700 ml-2">All departments</span>
            </div>
            <div>
              <span className="font-medium text-blue-800">OB:</span>
              <span className="text-blue-700 ml-2">OB departments only</span>
            </div>
            <div>
              <span className="font-medium text-blue-800">RN:</span>
              <span className="text-blue-700 ml-2">Nursing departments only</span>
            </div>
            <div>
              <span className="font-medium text-blue-800">Clerk:</span>
              <span className="text-blue-700 ml-2">Clerk departments only</span>
            </div>
            <div>
              <span className="font-medium text-blue-800">Educator:</span>
              <span className="text-blue-700 ml-2">Prenatal + Clerk departments</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DepartmentSelection;
