import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Calendar, FileText, Clock, User, ChevronRight } from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import VisitSelectionModal from '../components/VisitSelectionModal';
import EnhancedScheduleModal from '../components/EnhancedScheduleModal';
import { getTodaysVisits, type Visit } from '../utils/visitManager';

interface CurrentPatient {
  id: string;
  firstName: string;
  lastName: string;
  healthCardNumber: string;
  gravida: number;
  para: number;
  gestationalAge: string;
  reasonForVisit: string;
  age: number;
  mrp: string;
  appointmentType: 'appointment' | 'walkin';
  appointmentTime?: string;
  timeWaiting: string;
  status: 'waiting' | 'being-seen' | 'discharged';
}

const PrenatalDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [patientSearchTerm, setPatientSearchTerm] = useState('');
  const [searchMethod, setSearchMethod] = useState<'name' | 'healthcard'>('name');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [healthCardNumber, setHealthCardNumber] = useState('');
  const [searchResults, setSearchResults] = useState<CurrentPatient[]>([]);
  const [showCreateOption, setShowCreateOption] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [showVisitModal, setShowVisitModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<CurrentPatient | null>(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<{name: string, nextAvailable: string} | null>(null);
  const [todaysVisits, setTodaysVisits] = useState<Visit[]>([]);

  const isClerk = user?.role === 'CLERK';

  // Load today's visits
  useEffect(() => {
    loadTodaysVisits()
  }, [])

  const loadTodaysVisits = () => {
    const visits = getTodaysVisits()
    setTodaysVisits(visits)
  }

  // Convert visits to current patients format
  const convertVisitsToPatients = (visits: Visit[]): CurrentPatient[] => {
    return visits.map(visit => ({
      id: visit.patientId,
      firstName: 'Patient', // We'll need to get this from patient data
      lastName: `#${visit.patientId}`,
      healthCardNumber: '',
      gravida: 0,
      para: 0,
      gestationalAge: visit.gestationalAge || '',
      reasonForVisit: visit.chiefComplaint || 'Scheduled appointment',
      age: 0,
      mrp: visit.provider,
      appointmentType: 'appointment' as const,
      appointmentTime: visit.time,
      timeWaiting: '0 min',
      status: visit.status === 'scheduled' ? 'waiting' as const : 
              visit.status === 'in-progress' ? 'being-seen' as const : 'discharged' as const
    }))
  }

  // Mock data for current patients (today's appointments)
  const [currentPatients, setCurrentPatients] = useState<CurrentPatient[]>([
    {
      id: '1',
      firstName: 'Sarah',
      lastName: 'Johnson',
      healthCardNumber: '1234-567-890',
      gravida: 2,
      para: 1,
      gestationalAge: '32w 4d',
      reasonForVisit: 'Routine prenatal visit',
      age: 28,
      mrp: 'Dr. Smith',
      appointmentType: 'appointment',
      appointmentTime: '2:00 PM',
      timeWaiting: '15 min',
      status: 'waiting'
    },
    {
      id: '2',
      firstName: 'Emily',
      lastName: 'Davis',
      healthCardNumber: '2345-678-901',
      gravida: 1,
      para: 0,
      gestationalAge: '28w 1d',
      reasonForVisit: 'High blood pressure follow-up',
      age: 32,
      mrp: 'Dr. Johnson',
      appointmentType: 'appointment',
      appointmentTime: '2:30 PM',
      timeWaiting: '5 min',
      status: 'being-seen'
    },
    {
      id: '3',
      firstName: 'Jessica',
      lastName: 'Wilson',
      healthCardNumber: '3456-789-012',
      gravida: 3,
      para: 2,
      gestationalAge: '36w 2d',
      reasonForVisit: 'Walk-in - contractions',
      age: 29,
      mrp: 'Dr. Brown',
      appointmentType: 'walkin',
      timeWaiting: '30 min',
      status: 'waiting'
    }
  ]);

  // Comprehensive patient list (all patients in the clinic)
  const [comprehensivePatients] = useState<CurrentPatient[]>([
    // Today's patients
    ...currentPatients,
    // Additional patients in the clinic
    {
      id: '4',
      firstName: 'Amanda',
      lastName: 'Brown',
      healthCardNumber: '4567-890-123',
      gravida: 1,
      para: 0,
      gestationalAge: '24w 3d',
      reasonForVisit: 'Routine prenatal visit',
      age: 26,
      mrp: 'Dr. Smith',
      appointmentType: 'appointment',
      appointmentTime: '3:00 PM',
      timeWaiting: '0 min',
      status: 'waiting'
    },
    {
      id: '5',
      firstName: 'Lisa',
      lastName: 'Garcia',
      healthCardNumber: '5678-901-234',
      gravida: 2,
      para: 1,
      gestationalAge: '30w 6d',
      reasonForVisit: 'Diabetes follow-up',
      age: 31,
      mrp: 'Dr. Johnson',
      appointmentType: 'appointment',
      appointmentTime: '3:30 PM',
      timeWaiting: '0 min',
      status: 'waiting'
    },
    {
      id: '6',
      firstName: 'Maria',
      lastName: 'Rodriguez',
      healthCardNumber: '6789-012-345',
      gravida: 3,
      para: 2,
      gestationalAge: '34w 1d',
      reasonForVisit: 'Routine prenatal visit',
      age: 29,
      mrp: 'Dr. Brown',
      appointmentType: 'appointment',
      appointmentTime: '4:00 PM',
      timeWaiting: '0 min',
      status: 'waiting'
    },
    {
      id: '7',
      firstName: 'Jennifer',
      lastName: 'Martinez',
      healthCardNumber: '7890-123-456',
      gravida: 1,
      para: 0,
      gestationalAge: '20w 5d',
      reasonForVisit: 'Anatomy scan follow-up',
      age: 27,
      mrp: 'Dr. Smith',
      appointmentType: 'appointment',
      appointmentTime: '4:30 PM',
      timeWaiting: '0 min',
      status: 'waiting'
    },
    {
      id: '8',
      firstName: 'Ashley',
      lastName: 'Anderson',
      healthCardNumber: '8901-234-567',
      gravida: 2,
      para: 1,
      gestationalAge: '26w 2d',
      reasonForVisit: 'Routine prenatal visit',
      age: 33,
      mrp: 'Dr. Johnson',
      appointmentType: 'appointment',
      appointmentTime: '5:00 PM',
      timeWaiting: '0 min',
      status: 'waiting'
    },
    // Additional patients for comprehensive list
    {
      id: '9',
      firstName: 'Michelle',
      lastName: 'Taylor',
      healthCardNumber: '9012-345-678',
      gravida: 1,
      para: 0,
      gestationalAge: '18w 4d',
      reasonForVisit: 'Routine prenatal visit',
      age: 25,
      mrp: 'Dr. Smith',
      appointmentType: 'appointment',
      appointmentTime: '9:00 AM',
      timeWaiting: '0 min',
      status: 'waiting'
    },
    {
      id: '10',
      firstName: 'Nicole',
      lastName: 'Thomas',
      healthCardNumber: '0123-456-789',
      gravida: 3,
      para: 2,
      gestationalAge: '28w 1d',
      reasonForVisit: 'High blood pressure monitoring',
      age: 35,
      mrp: 'Dr. Johnson',
      appointmentType: 'appointment',
      appointmentTime: '9:30 AM',
      timeWaiting: '0 min',
      status: 'waiting'
    },
    {
      id: '11',
      firstName: 'Stephanie',
      lastName: 'Jackson',
      healthCardNumber: '1234-567-890',
      gravida: 2,
      para: 1,
      gestationalAge: '22w 6d',
      reasonForVisit: 'Routine prenatal visit',
      age: 28,
      mrp: 'Dr. Brown',
      appointmentType: 'appointment',
      appointmentTime: '10:00 AM',
      timeWaiting: '0 min',
      status: 'waiting'
    },
    {
      id: '12',
      firstName: 'Rachel',
      lastName: 'White',
      healthCardNumber: '2345-678-901',
      gravida: 1,
      para: 0,
      gestationalAge: '16w 2d',
      reasonForVisit: 'Genetic counseling follow-up',
      age: 32,
      mrp: 'Dr. Smith',
      appointmentType: 'appointment',
      appointmentTime: '10:30 AM',
      timeWaiting: '0 min',
      status: 'waiting'
    },
    {
      id: '13',
      firstName: 'Lauren',
      lastName: 'Harris',
      healthCardNumber: '3456-789-012',
      gravida: 2,
      para: 1,
      gestationalAge: '32w 3d',
      reasonForVisit: 'Routine prenatal visit',
      age: 30,
      mrp: 'Dr. Johnson',
      appointmentType: 'appointment',
      appointmentTime: '11:00 AM',
      timeWaiting: '0 min',
      status: 'waiting'
    },
    {
      id: '14',
      firstName: 'Samantha',
      lastName: 'Martin',
      healthCardNumber: '4567-890-123',
      gravida: 1,
      para: 0,
      gestationalAge: '14w 5d',
      reasonForVisit: 'First trimester screening',
      age: 26,
      mrp: 'Dr. Brown',
      appointmentType: 'appointment',
      appointmentTime: '11:30 AM',
      timeWaiting: '0 min',
      status: 'waiting'
    },
    {
      id: '15',
      firstName: 'Brittany',
      lastName: 'Thompson',
      healthCardNumber: '5678-901-234',
      gravida: 3,
      para: 2,
      gestationalAge: '36w 1d',
      reasonForVisit: 'Pre-term labor assessment',
      age: 29,
      mrp: 'Dr. Smith',
      appointmentType: 'appointment',
      appointmentTime: '1:00 PM',
      timeWaiting: '0 min',
      status: 'waiting'
    },
    {
      id: '16',
      firstName: 'Megan',
      lastName: 'Garcia',
      healthCardNumber: '6789-012-345',
      gravida: 2,
      para: 1,
      gestationalAge: '26w 4d',
      reasonForVisit: 'Routine prenatal visit',
      age: 31,
      mrp: 'Dr. Johnson',
      appointmentType: 'appointment',
      appointmentTime: '1:30 PM',
      timeWaiting: '0 min',
      status: 'waiting'
    },
    {
      id: '17',
      firstName: 'Kayla',
      lastName: 'Martinez',
      healthCardNumber: '7890-123-456',
      gravida: 1,
      para: 0,
      gestationalAge: '20w 2d',
      reasonForVisit: 'Anatomy scan',
      age: 24,
      mrp: 'Dr. Brown',
      appointmentType: 'appointment',
      appointmentTime: '2:00 PM',
      timeWaiting: '0 min',
      status: 'waiting'
    },
    {
      id: '18',
      firstName: 'Tiffany',
      lastName: 'Robinson',
      healthCardNumber: '8901-234-567',
      gravida: 2,
      para: 1,
      gestationalAge: '30w 5d',
      reasonForVisit: 'Diabetes management',
      age: 33,
      mrp: 'Dr. Smith',
      appointmentType: 'appointment',
      appointmentTime: '2:30 PM',
      timeWaiting: '0 min',
      status: 'waiting'
    },
    {
      id: '19',
      firstName: 'Crystal',
      lastName: 'Clark',
      healthCardNumber: '9012-345-678',
      gravida: 1,
      para: 0,
      gestationalAge: '12w 3d',
      reasonForVisit: 'Initial prenatal visit',
      age: 27,
      mrp: 'Dr. Johnson',
      appointmentType: 'appointment',
      appointmentTime: '3:00 PM',
      timeWaiting: '0 min',
      status: 'waiting'
    },
    {
      id: '20',
      firstName: 'Monica',
      lastName: 'Rodriguez',
      healthCardNumber: '0123-456-789',
      gravida: 3,
      para: 2,
      gestationalAge: '34w 6d',
      reasonForVisit: 'Routine prenatal visit',
      age: 28,
      mrp: 'Dr. Brown',
      appointmentType: 'appointment',
      appointmentTime: '3:30 PM',
      timeWaiting: '0 min',
      status: 'waiting'
    },
    {
      id: '21',
      firstName: 'Heather',
      lastName: 'Lewis',
      healthCardNumber: '1234-567-890',
      gravida: 2,
      para: 1,
      gestationalAge: '24w 1d',
      reasonForVisit: 'High risk pregnancy monitoring',
      age: 35,
      mrp: 'Dr. Smith',
      appointmentType: 'appointment',
      appointmentTime: '4:00 PM',
      timeWaiting: '0 min',
      status: 'waiting'
    },
    {
      id: '22',
      firstName: 'Danielle',
      lastName: 'Lee',
      healthCardNumber: '2345-678-901',
      gravida: 1,
      para: 0,
      gestationalAge: '16w 4d',
      reasonForVisit: 'Routine prenatal visit',
      age: 26,
      mrp: 'Dr. Johnson',
      appointmentType: 'appointment',
      appointmentTime: '4:30 PM',
      timeWaiting: '0 min',
      status: 'waiting'
    },
    {
      id: '23',
      firstName: 'Amber',
      lastName: 'Walker',
      healthCardNumber: '3456-789-012',
      gravida: 2,
      para: 1,
      gestationalAge: '28w 3d',
      reasonForVisit: 'Twin pregnancy monitoring',
      age: 30,
      mrp: 'Dr. Brown',
      appointmentType: 'appointment',
      appointmentTime: '5:00 PM',
      timeWaiting: '0 min',
      status: 'waiting'
    }
  ]);

  // Combine mock data with real visits
  const allCurrentPatients = [...currentPatients, ...convertVisitsToPatients(todaysVisits)]

  // Real-time search functionality
  useEffect(() => {
    if (searchMethod === 'name') {
      if (firstName.length >= 2 || lastName.length >= 2) {
        setIsSearching(true);
        const results = comprehensivePatients.filter(patient =>
          (firstName.length >= 2 ? patient.firstName.toLowerCase().includes(firstName.toLowerCase()) : true) &&
          (lastName.length >= 2 ? patient.lastName.toLowerCase().includes(lastName.toLowerCase()) : true)
        );
        setSearchResults(results);
        setShowSearchResults(true);
        setShowCreateOption(results.length === 0 && firstName.length >= 2 && lastName.length >= 2);
        setIsSearching(false);
      } else {
        setSearchResults([]);
        setShowSearchResults(false);
        setShowCreateOption(false);
      }
    } else if (searchMethod === 'healthcard') {
      if (healthCardNumber.length >= 3) {
        setIsSearching(true);
        const results = comprehensivePatients.filter(patient =>
          patient.healthCardNumber.includes(healthCardNumber)
        );
        setSearchResults(results);
        setShowSearchResults(true);
        setShowCreateOption(results.length === 0 && healthCardNumber.length >= 6);
        setIsSearching(false);
      } else {
        setSearchResults([]);
        setShowSearchResults(false);
        setShowCreateOption(false);
      }
    }
  }, [firstName, lastName, healthCardNumber, searchMethod, comprehensivePatients]);

  // Close search results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.search-container')) {
        setShowSearchResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handlePatientSearch = () => {
    if (searchMethod === 'name' && firstName && lastName) {
      const results = currentPatients.filter(patient =>
        patient.firstName.toLowerCase().includes(firstName.toLowerCase()) &&
        patient.lastName.toLowerCase().includes(lastName.toLowerCase())
      );
      setSearchResults(results);
      setShowCreateOption(results.length === 0);
    } else if (searchMethod === 'healthcard' && healthCardNumber) {
      const results = currentPatients.filter(patient =>
        patient.healthCardNumber.includes(healthCardNumber)
      );
      setSearchResults(results);
      setShowCreateOption(results.length === 0);
    }
  };

  const handlePatientClick = (patient: CurrentPatient) => {
    setSelectedPatient(patient);
    setShowVisitModal(true);
  };

  const handleSelectVisit = (visitId: string, isNewVisit: boolean, isFuture: boolean) => {
    if (!selectedPatient) return;
    
    if (isNewVisit) {
      navigate(`/prenatal/chart/${selectedPatient.id}/opr?tab=part3&isNewVisit=true`);
    } else if (isFuture) {
      navigate(`/prenatal/chart/${selectedPatient.id}/opr?tab=part3&visitId=${visitId}&canEdit=true&isCompleted=false&isNewVisit=true`);
    } else {
      navigate(`/prenatal/chart/${selectedPatient.id}/opr?tab=part3&visitId=${visitId}&canEdit=false&isCompleted=true`);
    }
  };

  const handleNewVisit = () => {
    if (!selectedPatient) return;
    navigate(`/prenatal/chart/${selectedPatient.id}/opr?tab=part3&isNewVisit=true`);
  };

  const handleScheduleClick = (doctorName: string, nextAvailable: string) => {
    setSelectedDoctor({ name: doctorName, nextAvailable });
    setShowScheduleModal(true);
  };

  const updatePatientStatus = (patientId: string, newStatus: CurrentPatient['status']) => {
    setCurrentPatients(prev => 
      prev.map(patient => 
        patient.id === patientId ? { ...patient, status: newStatus } : patient
      )
    );
  };

  const checkInPatient = (patientId: string) => {
    setCurrentPatients(prev => 
      prev.map(patient => 
        patient.id === patientId ? { ...patient, timeWaiting: '0 min' } : patient
      )
    );
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-900">Prenatal Clinic Dashboard</h1>
            <div className="flex items-center space-x-3">
              {isClerk && (
                <button
                  onClick={() => navigate('/prenatal/new-chart')}
                  className="btn btn-primary"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create New Chart
                </button>
              )}
              <button
                onClick={() => navigate('/patients')}
                className="btn btn-secondary"
              >
                <Search className="h-4 w-4 mr-2" />
                View All Patients
              </button>
            </div>
          </div>

          {/* Patient Search - Only for Clerks */}
          {isClerk && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-semibold text-gray-900">Patient Search & Management</h2>
                <button
                  onClick={() => navigate('/patients')}
                  className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                >
                  View All Patients →
                </button>
              </div>
              
              {/* Search Method Toggle */}
              <div className="flex items-center space-x-4 mb-4">
                <button
                  onClick={() => setSearchMethod('name')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    searchMethod === 'name'
                      ? 'bg-blue-100 text-blue-700 border-2 border-blue-200'
                      : 'bg-gray-100 text-gray-600 border-2 border-transparent hover:bg-gray-200'
                  }`}
                >
                  Search by Name
                </button>
                <span className="text-gray-500 font-medium">OR</span>
                <button
                  onClick={() => setSearchMethod('healthcard')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    searchMethod === 'healthcard'
                      ? 'bg-blue-100 text-blue-700 border-2 border-blue-200'
                      : 'bg-gray-100 text-gray-600 border-2 border-transparent hover:bg-gray-200'
                  }`}
                >
                  Search by Health Card
                </button>
              </div>

              {/* Search Fields */}
              <div className="bg-white rounded-lg shadow p-6 search-container">
                {searchMethod === 'name' ? (
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-3">Search by Patient Name</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          First Name *
                        </label>
                        <input
                          type="text"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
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
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          className="input w-full"
                          placeholder="Enter last name"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-3">Search by Health Card Number</h3>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Health Card Number *
                      </label>
                      <input
                        type="text"
                        value={healthCardNumber}
                        onChange={(e) => setHealthCardNumber(e.target.value)}
                        className="input w-full"
                        placeholder="Enter health card number"
                      />
                    </div>
                  </div>
                )}
                
                <div className="mt-4 flex justify-end">
                  <button
                    onClick={handlePatientSearch}
                    className="btn btn-primary"
                  >
                    <Search className="h-4 w-4 mr-2" />
                    Search Patient
                  </button>
                </div>

                {/* Real-time Search Results Dropdown */}
                {showSearchResults && (
                  <div className="mt-4 relative">
                    <div className="absolute z-10 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                      {isSearching ? (
                        <div className="p-4 text-center text-gray-500">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mx-auto"></div>
                          <span className="ml-2">Searching...</span>
                        </div>
                      ) : searchResults.length > 0 ? (
                        <div>
                          <div className="px-4 py-2 bg-gray-50 border-b border-gray-200">
                            <h3 className="text-sm font-medium text-gray-700">Search Results ({searchResults.length})</h3>
                          </div>
                          <div className="max-h-48 overflow-y-auto">
                            {searchResults.map((patient) => (
                              <div
                                key={patient.id}
                                onClick={() => handlePatientClick(patient)}
                                className="p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                              >
                                <div className="flex items-center justify-between">
                                  <div className="flex-1">
                                    <p className="font-medium text-gray-900">
                                      {patient.firstName} {patient.lastName}
                                    </p>
                                    <p className="text-sm text-gray-600">
                                      Health Card: {patient.healthCardNumber} • G{patient.gravida}P{patient.para} • {patient.gestationalAge}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                      Age: {patient.age} • MRP: {patient.mrp} • {patient.appointmentType === 'appointment' ? 'Appointment' : 'Walk-in'}
                                    </p>
                                  </div>
                                  <ChevronRight className="h-4 w-4 text-gray-400 flex-shrink-0" />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="p-4 text-center text-gray-500">
                          <p className="text-sm">No patients found</p>
                          <p className="text-xs mt-1">Try adjusting your search terms</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Create New Patient Option */}
                {showCreateOption && isClerk && (
                  <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-blue-900">Patient not found</p>
                        <p className="text-sm text-blue-700">
                          {searchMethod === 'name' 
                            ? `No patient found with name: ${firstName} ${lastName}`
                            : `No patient found with health card: ${healthCardNumber}`
                          } • Create a new patient chart
                        </p>
                      </div>
                      <button
                        onClick={() => navigate('/prenatal/new-chart')}
                        className="btn btn-primary"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Create Chart
                      </button>
                    </div>
                  </div>
                )}

                {showCreateOption && !isClerk && (
                  <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-yellow-900">Patient not found</p>
                        <p className="text-sm text-yellow-700">
                          {searchMethod === 'name' 
                            ? `No patient found with name: ${firstName} ${lastName}`
                            : `No patient found with health card: ${healthCardNumber}`
                          } • Please contact a clerk to create a new patient chart
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Patient Charts Card - Clerks only */}
          {isClerk && (
            <div className="bg-gradient-to-r from-blue-500 to-pink-500 rounded-2xl p-8 text-white shadow-xl mb-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="p-4 bg-white/20 rounded-2xl">
                    <FileText className="h-8 w-8" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold">Patient Charts & OPR Documentation</h3>
                    <p className="text-blue-100 mt-1">
                      Create patient charts and complete OPR documentation with comprehensive prenatal clinic forms
                    </p>
                    <div className="flex items-center space-x-6 mt-4">
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                        <span className="text-sm">Patient Demographics & Medical History</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                        <span className="text-sm">Current Pregnancy Documentation</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                        <span className="text-sm">Visit Flowsheets & Notes</span>
                      </div>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/prenatal/new-chart')}
                  className="bg-white text-blue-600 px-6 py-3 rounded-xl font-semibold hover:bg-blue-50 transition-colors duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  Create New Chart
                </button>
              </div>
            </div>
          )}

          {/* Create Visit Based on MD Availability - Only for Clerks */}
          {isClerk && (
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Schedule New Visit</h2>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* Available MDs */}
                  <div className="space-y-3">
                    <h3 className="font-medium text-gray-900">Available Physicians</h3>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                        <div>
                          <p className="font-medium text-green-900">Dr. Smith</p>
                          <p className="text-sm text-green-700">Next available: 2:30 PM</p>
                        </div>
                        <button 
                          onClick={() => handleScheduleClick('Dr. Smith', '2:30 PM')}
                          className="px-3 py-1 bg-green-600 text-white text-sm rounded-md hover:bg-green-700"
                        >
                          Schedule
                        </button>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                        <div>
                          <p className="font-medium text-green-900">Dr. Johnson</p>
                          <p className="text-sm text-green-700">Next available: 3:15 PM</p>
                        </div>
                        <button 
                          onClick={() => handleScheduleClick('Dr. Johnson', '3:15 PM')}
                          className="px-3 py-1 bg-green-600 text-white text-sm rounded-md hover:bg-green-700"
                        >
                          Schedule
                        </button>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <div>
                          <p className="font-medium text-yellow-900">Dr. Brown</p>
                          <p className="text-sm text-yellow-700">Next available: 4:00 PM</p>
                        </div>
                        <button 
                          onClick={() => handleScheduleClick('Dr. Brown', '4:00 PM')}
                          className="px-3 py-1 bg-yellow-600 text-white text-sm rounded-md hover:bg-yellow-700"
                        >
                          Schedule
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Visit Types */}
                  <div className="space-y-3">
                    <h3 className="font-medium text-gray-900">Visit Types</h3>
                    <div className="space-y-2">
                      <button className="w-full text-left p-3 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors">
                        <p className="font-medium text-blue-900">Initial Prenatal Visit</p>
                        <p className="text-sm text-blue-700">45 min appointment</p>
                      </button>
                      <button className="w-full text-left p-3 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors">
                        <p className="font-medium text-blue-900">Routine Prenatal Visit</p>
                        <p className="text-sm text-blue-700">30 min appointment</p>
                      </button>
                      <button className="w-full text-left p-3 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors">
                        <p className="font-medium text-blue-900">High Risk Consultation</p>
                        <p className="text-sm text-blue-700">60 min appointment</p>
                      </button>
                      <button className="w-full text-left p-3 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors">
                        <p className="font-medium text-blue-900">Emergency Visit</p>
                        <p className="text-sm text-blue-700">Walk-in basis</p>
                      </button>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="space-y-3">
                    <h3 className="font-medium text-gray-900">Quick Actions</h3>
                    <div className="space-y-2">
                      <button 
                        onClick={() => navigate('/prenatal/new-chart')}
                        className="w-full p-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                      >
                        <Plus className="h-4 w-4 inline mr-2" />
                        Create New Patient Chart
                      </button>
                      <button 
                        onClick={() => navigate('/patients')}
                        className="w-full p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                      >
                        <Search className="h-4 w-4 inline mr-2" />
                        Search Existing Patients
                      </button>
                      <button className="w-full p-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium">
                        <Calendar className="h-4 w-4 inline mr-2" />
                        View MD Schedules
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Patient Search - For OBs and RNs */}
          {!isClerk && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-semibold text-gray-900">Quick Patient Search</h2>
                <button
                  onClick={() => navigate('/patients')}
                  className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                >
                  View All Patients →
                </button>
              </div>
              
              <div className="bg-white rounded-lg shadow p-4">
                <div className="flex space-x-4">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Search Patients
                    </label>
                    <input
                      type="text"
                      placeholder="Enter patient name or health card number"
                      value={patientSearchTerm}
                      onChange={(e) => setPatientSearchTerm(e.target.value)}
                      className="input w-full"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      onClick={handlePatientSearch}
                      className="btn btn-primary"
                    >
                      <Search className="h-4 w-4 mr-2" />
                      Search
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Today's Appointments & Walk-ins */}
        <div className="mt-8 bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">
              Today's Appointments & Walk-ins
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Patient
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    G/P
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    GA
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Reason
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Age
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    MRP
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Waiting
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {allCurrentPatients.map((patient) => (
                  <tr
                    key={patient.id}
                    className="hover:bg-gray-50 cursor-pointer"
                    onClick={() => handlePatientClick(patient)}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                            <User className="h-5 w-5 text-blue-600" />
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {patient.firstName} {patient.lastName}
                          </div>
                          <div className="text-sm text-gray-500">
                            {patient.healthCardNumber}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      G{patient.gravida}P{patient.para}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {patient.gestationalAge}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {patient.reasonForVisit}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {patient.age}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {patient.mrp}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        patient.appointmentType === 'appointment'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-orange-100 text-orange-800'
                      }`}>
                        {patient.appointmentType === 'appointment' ? 'Appointment' : 'Walk-in'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {patient.appointmentTime || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 text-gray-400 mr-1" />
                        {patient.timeWaiting}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const statuses: CurrentPatient['status'][] = ['waiting', 'being-seen', 'discharged'];
                          const currentIndex = statuses.indexOf(patient.status);
                          const nextStatus = statuses[(currentIndex + 1) % statuses.length];
                          updatePatientStatus(patient.id, nextStatus);
                        }}
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          patient.status === 'waiting'
                            ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                            : patient.status === 'being-seen'
                            ? 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                            : 'bg-green-100 text-green-800 hover:bg-green-200'
                        }`}
                      >
                        {patient.status === 'waiting' ? 'Waiting' : 
                         patient.status === 'being-seen' ? 'Being Seen' : 'Discharged'}
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {patient.appointmentType === 'appointment' && patient.status === 'waiting' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            checkInPatient(patient.id);
                          }}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          Check In
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Visit Selection Modal */}
        {showVisitModal && selectedPatient && (
          <VisitSelectionModal
            isOpen={showVisitModal}
            onClose={() => setShowVisitModal(false)}
            patientName={`${selectedPatient.firstName} ${selectedPatient.lastName}`}
            patientId={selectedPatient.id}
            onSelectVisit={handleSelectVisit}
            onNewVisit={handleNewVisit}
          />
        )}

        {/* Enhanced Schedule Modal */}
        {showScheduleModal && selectedDoctor && (
          <EnhancedScheduleModal
            isOpen={showScheduleModal}
            onClose={() => setShowScheduleModal(false)}
            doctorName={selectedDoctor.name}
            nextAvailable={selectedDoctor.nextAvailable}
            onAppointmentCreated={loadTodaysVisits}
          />
        )}
      </div>
    </div>
  );
};

export default PrenatalDashboard;