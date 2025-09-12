import { 
  Heart, Calendar, Microscope, Shield, AlertTriangle, 
  CheckCircle, Baby, Activity, FileText
} from 'lucide-react'

export default function OPRPart2CurrentPregnancy() {
  return (
    <div className="space-y-8">
      {/* Header Card */}
      <div className="bg-gradient-to-r from-pink-500 to-pink-600 rounded-2xl p-6 text-white shadow-xl">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-white/20 rounded-xl">
            <Heart className="h-8 w-8" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Current Pregnancy</h2>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Dating Information Card */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Calendar className="h-5 w-5 mr-2 text-blue-500" />
              Dating Information
            </h3>
          </div>
          <div className="p-6 space-y-6">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">
                Last Menstrual Period (LMP)
              </label>
              <input 
                type="date" 
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
              />
            </div>
            
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">
                Estimated Due Date (EDD)
              </label>
              <input 
                type="date" 
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
              />
            </div>
            
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">
                EDD by Ultrasound
              </label>
              <input 
                type="date" 
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
              />
            </div>
            
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">
                Ultrasound Confirmation Date
              </label>
              <input 
                type="date" 
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
              />
            </div>
          </div>
        </div>

        {/* Blood Group & Rh Card */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-red-50 to-red-100 px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Shield className="h-5 w-5 mr-2 text-red-500" />
              Blood Group & Rh Factor
            </h3>
          </div>
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Blood Group
                </label>
                <select className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-200">
                  <option value="">Select</option>
                  <option value="A">A</option>
                  <option value="B">B</option>
                  <option value="AB">AB</option>
                  <option value="O">O</option>
                </select>
              </div>
              
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Rh Factor
                </label>
                <select className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-200">
                  <option value="">Select</option>
                  <option value="positive">Positive</option>
                  <option value="negative">Negative</option>
                </select>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">
                Antibody Screen
              </label>
              <select className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-200">
                <option value="">Select</option>
                <option value="negative">Negative</option>
                <option value="positive">Positive</option>
                <option value="pending">Pending</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Prenatal Screening Card */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-green-50 to-green-100 px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <Microscope className="h-5 w-5 mr-2 text-green-500" />
            Prenatal Screening & Investigations
          </h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <h4 className="font-semibold text-gray-800 text-sm uppercase tracking-wide mb-4">Screening Type</h4>
                <div className="grid grid-cols-2 gap-3">
                  {['NT Ultrasound', 'IPS', 'NIPT', 'Quad Screen', 'AFP'].map(screening => (
                    <label key={screening} className="flex items-center p-3 rounded-lg hover:bg-gray-50 transition-colors duration-200">
                      <input 
                        type="checkbox" 
                        className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded" 
                      />
                      <span className="ml-3 text-sm font-medium text-gray-700">{screening}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="space-y-6">
              <div>
                <h4 className="font-semibold text-gray-800 text-sm uppercase tracking-wide mb-4">Infectious Disease Screen</h4>
                <div className="space-y-3">
                  {['HIV', 'Hepatitis B', 'Syphilis', 'Rubella', 'Varicella', 'GBS'].map(disease => (
                    <div key={disease} className="flex items-center justify-between p-3 rounded-lg border border-gray-200">
                      <span className="text-sm font-medium text-gray-700">{disease}</span>
                      <select className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200">
                        <option value="">-</option>
                        <option value="neg">Neg</option>
                        <option value="pos">Pos</option>
                        <option value="pending">Pending</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Current Pregnancy Complications Card */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-orange-50 to-orange-100 px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <AlertTriangle className="h-5 w-5 mr-2 text-orange-500" />
            Current Pregnancy Complications
          </h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            {['Gestational Diabetes', 'Preeclampsia', 'IUGR', 'Multiple Pregnancy', 'Placenta Previa', 'Breech Presentation'].map(complication => (
              <label key={complication} className="flex items-center p-4 rounded-lg border-2 border-gray-200 hover:border-orange-300 hover:bg-orange-50 transition-all duration-200 cursor-pointer">
                <input 
                  type="checkbox" 
                  className="h-5 w-5 text-orange-600 focus:ring-orange-500 border-gray-300 rounded" 
                />
                <span className="ml-3 text-sm font-medium text-gray-700">{complication}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Additional Notes Card */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-purple-50 to-purple-100 px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <FileText className="h-5 w-5 mr-2 text-purple-500" />
            Additional Notes
          </h3>
        </div>
        <div className="p-6">
          <textarea 
            rows={6} 
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 resize-none" 
            placeholder="Additional notes about current pregnancy, special considerations, or other relevant information..." 
          />
        </div>
      </div>
    </div>
  )
}
