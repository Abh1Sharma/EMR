import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Eye, User } from 'lucide-react'
import VisitSelectionModal from '../components/VisitSelectionModal'

interface ComprehensivePatient {
  id: string
  firstName: string
  lastName: string
  healthCardNumber: string
  dateOfBirth: string
  phone: string
  email: string
  address: string
  city: string
  province: string
  postalCode: string
  emergencyContact: string
  emergencyPhone: string
  primaryInsurance: string
  privateInsuranceProvider: string
  privateInsurancePolicyNumber: string
  privateInsuranceGroupNumber: string
  privateInsuranceEffectiveDate: string
  privateInsuranceExpiryDate: string
  secondaryInsurance: string
  secondaryInsuranceProvider: string
  secondaryInsurancePolicyNumber: string
  secondaryInsuranceGroupNumber: string
  secondaryInsuranceEffectiveDate: string
  secondaryInsuranceExpiryDate: string
  insuranceNotes: string
  gravida: number
  para: number
  gtpal: string
  gestationalAge: number
  reasonForVisit: string
  age: number
  mrp: string
  status: 'waiting' | 'being_seen' | 'discharged'
  appointmentType: 'appointment' | 'walkin'
  appointmentTime?: string
  timeWaiting?: string
  lastVisitDate?: string
  nextAppointmentDate?: string
}

export default function PatientList() {
  const navigate = useNavigate()
  const [patients, setPatients] = useState<ComprehensivePatient[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterProvider, setFilterProvider] = useState<string>('all')
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null)
  const [showVisitModal, setShowVisitModal] = useState(false)
  const [selectedPatient, setSelectedPatient] = useState<ComprehensivePatient | null>(null)

  // Load patients from localStorage on component mount
  useEffect(() => {
    const savedPatients = localStorage.getItem('comprehensivePatients')
    if (savedPatients) {
      setPatients(JSON.parse(savedPatients))
    } else {
      // Mock data for demonstration
      const mockPatients: ComprehensivePatient[] = [
        {
          id: '1',
          firstName: 'Sarah',
          lastName: 'Johnson',
          healthCardNumber: '1234-567-890',
          dateOfBirth: '1990-05-15',
          phone: '(555) 123-4567',
          email: 'sarah.johnson@email.com',
          address: '123 Main St',
          city: 'Toronto',
          province: 'ON',
          postalCode: 'M5V 3A8',
          emergencyContact: 'John Johnson',
          emergencyPhone: '(555) 987-6543',
          primaryInsurance: 'OHIP',
          privateInsuranceProvider: 'Sun Life',
          privateInsurancePolicyNumber: 'SL123456',
          privateInsuranceGroupNumber: 'GRP789',
          privateInsuranceEffectiveDate: '2024-01-01',
          privateInsuranceExpiryDate: '2024-12-31',
          secondaryInsurance: 'None',
          secondaryInsuranceProvider: '',
          secondaryInsurancePolicyNumber: '',
          secondaryInsuranceGroupNumber: '',
          secondaryInsuranceEffectiveDate: '',
          secondaryInsuranceExpiryDate: '',
          insuranceNotes: 'Primary coverage through employer',
          gravida: 2,
          para: 1,
          gtpal: 'G2P1A0L1',
          gestationalAge: 28,
          reasonForVisit: 'Routine prenatal checkup',
          age: 34,
          mrp: 'Dr. Smith',
          status: 'waiting',
          appointmentType: 'appointment',
          appointmentTime: '10:00 AM',
          timeWaiting: '15 min',
          lastVisitDate: '2024-01-15',
          nextAppointmentDate: '2024-02-15'
        },
        {
          id: '2',
          firstName: 'Emily',
          lastName: 'Davis',
          healthCardNumber: '9876-543-210',
          dateOfBirth: '1988-12-03',
          phone: '(555) 234-5678',
          email: 'emily.davis@email.com',
          address: '456 Oak Ave',
          city: 'Mississauga',
          province: 'ON',
          postalCode: 'L5M 2N1',
          emergencyContact: 'Mike Davis',
          emergencyPhone: '(555) 876-5432',
          primaryInsurance: 'OHIP',
          privateInsuranceProvider: 'Manulife',
          privateInsurancePolicyNumber: 'MF789012',
          privateInsuranceGroupNumber: 'GRP456',
          privateInsuranceEffectiveDate: '2024-01-01',
          privateInsuranceExpiryDate: '2024-12-31',
          secondaryInsurance: 'None',
          secondaryInsuranceProvider: '',
          secondaryInsurancePolicyNumber: '',
          secondaryInsuranceGroupNumber: '',
          secondaryInsuranceEffectiveDate: '',
          secondaryInsuranceExpiryDate: '',
          insuranceNotes: 'Coverage through spouse',
          gravida: 1,
          para: 0,
          gtpal: 'G1P0A0L0',
          gestationalAge: 16,
          reasonForVisit: 'Initial prenatal visit',
          age: 35,
          mrp: 'Dr. Johnson',
          status: 'being_seen',
          appointmentType: 'appointment',
          appointmentTime: '11:30 AM',
          timeWaiting: '0 min',
          lastVisitDate: '2024-01-20',
          nextAppointmentDate: '2024-02-20'
        },
        // Additional patients for comprehensive list
        {
          id: '4',
          firstName: 'Amanda',
          lastName: 'Brown',
          healthCardNumber: '4567-890-123',
          dateOfBirth: '1998-03-22',
          phone: '(555) 345-6789',
          email: 'amanda.brown@email.com',
          address: '456 Oak Ave',
          city: 'Toronto',
          province: 'ON',
          postalCode: 'M6B 2C9',
          emergencyContact: 'Mike Brown',
          emergencyPhone: '(555) 876-5432',
          primaryInsurance: 'OHIP',
          privateInsuranceProvider: 'Manulife',
          privateInsurancePolicyNumber: 'ML789012',
          privateInsuranceGroupNumber: 'GRP456',
          privateInsuranceEffectiveDate: '2024-01-01',
          privateInsuranceExpiryDate: '2024-12-31',
          secondaryInsurance: 'None',
          secondaryInsuranceProvider: '',
          secondaryInsurancePolicyNumber: '',
          secondaryInsuranceGroupNumber: '',
          secondaryInsuranceEffectiveDate: '',
          secondaryInsuranceExpiryDate: '',
          insuranceNotes: 'Coverage through spouse employer',
          gravida: 1,
          para: 0,
          gtpal: 'G1P0A0L0',
          gestationalAge: 24,
          reasonForVisit: 'Routine prenatal visit',
          age: 26,
          mrp: 'Dr. Smith',
          status: 'waiting',
          appointmentType: 'appointment',
          appointmentTime: '3:00 PM',
          timeWaiting: '0 min',
          lastVisitDate: '2024-01-10',
          nextAppointmentDate: '2024-02-10'
        },
        {
          id: '5',
          firstName: 'Lisa',
          lastName: 'Garcia',
          healthCardNumber: '5678-901-234',
          dateOfBirth: '1993-07-14',
          phone: '(555) 456-7890',
          email: 'lisa.garcia@email.com',
          address: '789 Pine St',
          city: 'Toronto',
          province: 'ON',
          postalCode: 'M7A 3D1',
          emergencyContact: 'Carlos Garcia',
          emergencyPhone: '(555) 765-4321',
          primaryInsurance: 'OHIP',
          privateInsuranceProvider: 'Great-West Life',
          privateInsurancePolicyNumber: 'GWL345678',
          privateInsuranceGroupNumber: 'GRP123',
          privateInsuranceEffectiveDate: '2024-01-01',
          privateInsuranceExpiryDate: '2024-12-31',
          secondaryInsurance: 'None',
          secondaryInsuranceProvider: '',
          secondaryInsurancePolicyNumber: '',
          secondaryInsuranceGroupNumber: '',
          secondaryInsuranceEffectiveDate: '',
          secondaryInsuranceExpiryDate: '',
          insuranceNotes: 'Self-employed coverage',
          gravida: 2,
          para: 1,
          gtpal: 'G2P1A0L1',
          gestationalAge: 30,
          reasonForVisit: 'Diabetes follow-up',
          age: 31,
          mrp: 'Dr. Johnson',
          status: 'waiting',
          appointmentType: 'appointment',
          appointmentTime: '3:30 PM',
          timeWaiting: '0 min',
          lastVisitDate: '2024-01-12',
          nextAppointmentDate: '2024-02-12'
        },
        {
          id: '6',
          firstName: 'Maria',
          lastName: 'Rodriguez',
          healthCardNumber: '6789-012-345',
          dateOfBirth: '1995-11-08',
          phone: '(555) 567-8901',
          email: 'maria.rodriguez@email.com',
          address: '321 Elm St',
          city: 'Toronto',
          province: 'ON',
          postalCode: 'M8C 4E2',
          emergencyContact: 'Jose Rodriguez',
          emergencyPhone: '(555) 654-3210',
          primaryInsurance: 'OHIP',
          privateInsuranceProvider: 'Blue Cross',
          privateInsurancePolicyNumber: 'BC901234',
          privateInsuranceGroupNumber: 'GRP567',
          privateInsuranceEffectiveDate: '2024-01-01',
          privateInsuranceExpiryDate: '2024-12-31',
          secondaryInsurance: 'None',
          secondaryInsuranceProvider: '',
          secondaryInsurancePolicyNumber: '',
          secondaryInsuranceGroupNumber: '',
          secondaryInsuranceEffectiveDate: '',
          secondaryInsuranceExpiryDate: '',
          insuranceNotes: 'Family coverage',
          gravida: 3,
          para: 2,
          gtpal: 'G3P2A0L2',
          gestationalAge: 34,
          reasonForVisit: 'Routine prenatal visit',
          age: 29,
          mrp: 'Dr. Brown',
          status: 'waiting',
          appointmentType: 'appointment',
          appointmentTime: '4:00 PM',
          timeWaiting: '0 min',
          lastVisitDate: '2024-01-14',
          nextAppointmentDate: '2024-02-14'
        },
        {
          id: '7',
          firstName: 'Jennifer',
          lastName: 'Martinez',
          healthCardNumber: '7890-123-456',
          dateOfBirth: '1997-02-18',
          phone: '(555) 678-9012',
          email: 'jennifer.martinez@email.com',
          address: '654 Maple Ave',
          city: 'Toronto',
          province: 'ON',
          postalCode: 'M9D 5F3',
          emergencyContact: 'David Martinez',
          emergencyPhone: '(555) 543-2109',
          primaryInsurance: 'OHIP',
          privateInsuranceProvider: 'Desjardins',
          privateInsurancePolicyNumber: 'DES567890',
          privateInsuranceGroupNumber: 'GRP890',
          privateInsuranceEffectiveDate: '2024-01-01',
          privateInsuranceExpiryDate: '2024-12-31',
          secondaryInsurance: 'None',
          secondaryInsuranceProvider: '',
          secondaryInsurancePolicyNumber: '',
          secondaryInsuranceGroupNumber: '',
          secondaryInsuranceEffectiveDate: '',
          secondaryInsuranceExpiryDate: '',
          insuranceNotes: 'Student coverage',
          gravida: 1,
          para: 0,
          gtpal: 'G1P0A0L0',
          gestationalAge: 20,
          reasonForVisit: 'Anatomy scan follow-up',
          age: 27,
          mrp: 'Dr. Smith',
          status: 'waiting',
          appointmentType: 'appointment',
          appointmentTime: '4:30 PM',
          timeWaiting: '0 min',
          lastVisitDate: '2024-01-16',
          nextAppointmentDate: '2024-02-16'
        },
        {
          id: '8',
          firstName: 'Ashley',
          lastName: 'Anderson',
          healthCardNumber: '8901-234-567',
          dateOfBirth: '1991-09-25',
          phone: '(555) 789-0123',
          email: 'ashley.anderson@email.com',
          address: '987 Cedar St',
          city: 'Toronto',
          province: 'ON',
          postalCode: 'M1E 6G4',
          emergencyContact: 'Tom Anderson',
          emergencyPhone: '(555) 432-1098',
          primaryInsurance: 'OHIP',
          privateInsuranceProvider: 'Industrial Alliance',
          privateInsurancePolicyNumber: 'IA123456',
          privateInsuranceGroupNumber: 'GRP234',
          privateInsuranceEffectiveDate: '2024-01-01',
          privateInsuranceExpiryDate: '2024-12-31',
          secondaryInsurance: 'None',
          secondaryInsuranceProvider: '',
          secondaryInsurancePolicyNumber: '',
          secondaryInsuranceGroupNumber: '',
          secondaryInsuranceEffectiveDate: '',
          secondaryInsuranceExpiryDate: '',
          insuranceNotes: 'Corporate coverage',
          gravida: 2,
          para: 1,
          gtpal: 'G2P1A0L1',
          gestationalAge: 26,
          reasonForVisit: 'Routine prenatal visit',
          age: 33,
          mrp: 'Dr. Johnson',
          status: 'waiting',
          appointmentType: 'appointment',
          appointmentTime: '5:00 PM',
          timeWaiting: '0 min',
          lastVisitDate: '2024-01-18',
          nextAppointmentDate: '2024-02-18'
        },
        // Additional 15 sample patients
        {
          id: '9',
          firstName: 'Michelle',
          lastName: 'Taylor',
          healthCardNumber: '9012-345-678',
          dateOfBirth: '1995-04-12',
          phone: '(555) 890-1234',
          email: 'michelle.taylor@email.com',
          address: '123 Birch St',
          city: 'Toronto',
          province: 'ON',
          postalCode: 'M2F 7G5',
          emergencyContact: 'Robert Taylor',
          emergencyPhone: '(555) 321-0987',
          primaryInsurance: 'OHIP',
          privateInsuranceProvider: 'Sun Life',
          privateInsurancePolicyNumber: 'SL456789',
          privateInsuranceGroupNumber: 'GRP123',
          privateInsuranceEffectiveDate: '2024-01-01',
          privateInsuranceExpiryDate: '2024-12-31',
          secondaryInsurance: 'None',
          secondaryInsuranceProvider: '',
          secondaryInsurancePolicyNumber: '',
          secondaryInsuranceGroupNumber: '',
          secondaryInsuranceEffectiveDate: '',
          secondaryInsuranceExpiryDate: '',
          insuranceNotes: 'Coverage through employer',
          gravida: 1,
          para: 0,
          gtpal: 'G1P0A0L0',
          gestationalAge: 18,
          reasonForVisit: 'Routine prenatal visit',
          age: 29,
          mrp: 'Dr. Smith',
          status: 'waiting',
          appointmentType: 'appointment',
          appointmentTime: '9:00 AM',
          timeWaiting: '0 min',
          lastVisitDate: '2024-01-05',
          nextAppointmentDate: '2024-02-05'
        },
        {
          id: '10',
          firstName: 'Nicole',
          lastName: 'Thomas',
          healthCardNumber: '0123-456-789',
          dateOfBirth: '1989-08-25',
          phone: '(555) 901-2345',
          email: 'nicole.thomas@email.com',
          address: '456 Cedar Ave',
          city: 'Toronto',
          province: 'ON',
          postalCode: 'M3G 8H6',
          emergencyContact: 'Michael Thomas',
          emergencyPhone: '(555) 210-9876',
          primaryInsurance: 'OHIP',
          privateInsuranceProvider: 'Manulife',
          privateInsurancePolicyNumber: 'ML012345',
          privateInsuranceGroupNumber: 'GRP456',
          privateInsuranceEffectiveDate: '2024-01-01',
          privateInsuranceExpiryDate: '2024-12-31',
          secondaryInsurance: 'None',
          secondaryInsuranceProvider: '',
          secondaryInsurancePolicyNumber: '',
          secondaryInsuranceGroupNumber: '',
          secondaryInsuranceEffectiveDate: '',
          secondaryInsuranceExpiryDate: '',
          insuranceNotes: 'Family coverage',
          gravida: 3,
          para: 2,
          gtpal: 'G3P2A0L2',
          gestationalAge: 28,
          reasonForVisit: 'High blood pressure monitoring',
          age: 35,
          mrp: 'Dr. Johnson',
          status: 'being_seen',
          appointmentType: 'appointment',
          appointmentTime: '9:30 AM',
          timeWaiting: '0 min',
          lastVisitDate: '2024-01-08',
          nextAppointmentDate: '2024-02-08'
        },
        {
          id: '11',
          firstName: 'Stephanie',
          lastName: 'Jackson',
          healthCardNumber: '1234-567-890',
          dateOfBirth: '1992-12-03',
          phone: '(555) 012-3456',
          email: 'stephanie.jackson@email.com',
          address: '789 Pine St',
          city: 'Toronto',
          province: 'ON',
          postalCode: 'M4H 9I7',
          emergencyContact: 'David Jackson',
          emergencyPhone: '(555) 109-8765',
          primaryInsurance: 'OHIP',
          privateInsuranceProvider: 'Great-West Life',
          privateInsurancePolicyNumber: 'GWL567890',
          privateInsuranceGroupNumber: 'GRP789',
          privateInsuranceEffectiveDate: '2024-01-01',
          privateInsuranceExpiryDate: '2024-12-31',
          secondaryInsurance: 'None',
          secondaryInsuranceProvider: '',
          secondaryInsurancePolicyNumber: '',
          secondaryInsuranceGroupNumber: '',
          secondaryInsuranceEffectiveDate: '',
          secondaryInsuranceExpiryDate: '',
          insuranceNotes: 'Self-employed coverage',
          gravida: 2,
          para: 1,
          gtpal: 'G2P1A0L1',
          gestationalAge: 22,
          reasonForVisit: 'Routine prenatal visit',
          age: 32,
          mrp: 'Dr. Brown',
          status: 'waiting',
          appointmentType: 'appointment',
          appointmentTime: '10:00 AM',
          timeWaiting: '0 min',
          lastVisitDate: '2024-01-10',
          nextAppointmentDate: '2024-02-10'
        },
        {
          id: '12',
          firstName: 'Rachel',
          lastName: 'White',
          healthCardNumber: '2345-678-901',
          dateOfBirth: '1996-06-18',
          phone: '(555) 123-4567',
          email: 'rachel.white@email.com',
          address: '321 Elm St',
          city: 'Toronto',
          province: 'ON',
          postalCode: 'M5I 0J8',
          emergencyContact: 'James White',
          emergencyPhone: '(555) 098-7654',
          primaryInsurance: 'OHIP',
          privateInsuranceProvider: 'Blue Cross',
          privateInsurancePolicyNumber: 'BC678901',
          privateInsuranceGroupNumber: 'GRP012',
          privateInsuranceEffectiveDate: '2024-01-01',
          privateInsuranceExpiryDate: '2024-12-31',
          secondaryInsurance: 'None',
          secondaryInsuranceProvider: '',
          secondaryInsurancePolicyNumber: '',
          secondaryInsuranceGroupNumber: '',
          secondaryInsuranceEffectiveDate: '',
          secondaryInsuranceExpiryDate: '',
          insuranceNotes: 'Student coverage',
          gravida: 1,
          para: 0,
          gtpal: 'G1P0A0L0',
          gestationalAge: 16,
          reasonForVisit: 'Genetic counseling follow-up',
          age: 28,
          mrp: 'Dr. Smith',
          status: 'waiting',
          appointmentType: 'appointment',
          appointmentTime: '10:30 AM',
          timeWaiting: '0 min',
          lastVisitDate: '2024-01-12',
          nextAppointmentDate: '2024-02-12'
        },
        {
          id: '13',
          firstName: 'Lauren',
          lastName: 'Harris',
          healthCardNumber: '3456-789-012',
          dateOfBirth: '1994-10-30',
          phone: '(555) 234-5678',
          email: 'lauren.harris@email.com',
          address: '654 Maple Ave',
          city: 'Toronto',
          province: 'ON',
          postalCode: 'M6J 1K9',
          emergencyContact: 'Christopher Harris',
          emergencyPhone: '(555) 987-6543',
          primaryInsurance: 'OHIP',
          privateInsuranceProvider: 'Desjardins',
          privateInsurancePolicyNumber: 'DES789012',
          privateInsuranceGroupNumber: 'GRP345',
          privateInsuranceEffectiveDate: '2024-01-01',
          privateInsuranceExpiryDate: '2024-12-31',
          secondaryInsurance: 'None',
          secondaryInsuranceProvider: '',
          secondaryInsurancePolicyNumber: '',
          secondaryInsuranceGroupNumber: '',
          secondaryInsuranceEffectiveDate: '',
          secondaryInsuranceExpiryDate: '',
          insuranceNotes: 'Corporate coverage',
          gravida: 2,
          para: 1,
          gtpal: 'G2P1A0L1',
          gestationalAge: 32,
          reasonForVisit: 'Routine prenatal visit',
          age: 30,
          mrp: 'Dr. Johnson',
          status: 'waiting',
          appointmentType: 'appointment',
          appointmentTime: '11:00 AM',
          timeWaiting: '0 min',
          lastVisitDate: '2024-01-15',
          nextAppointmentDate: '2024-02-15'
        },
        {
          id: '14',
          firstName: 'Samantha',
          lastName: 'Martin',
          healthCardNumber: '4567-890-123',
          dateOfBirth: '1997-03-07',
          phone: '(555) 345-6789',
          email: 'samantha.martin@email.com',
          address: '987 Oak St',
          city: 'Toronto',
          province: 'ON',
          postalCode: 'M7K 2L0',
          emergencyContact: 'Andrew Martin',
          emergencyPhone: '(555) 876-5432',
          primaryInsurance: 'OHIP',
          privateInsuranceProvider: 'Industrial Alliance',
          privateInsurancePolicyNumber: 'IA890123',
          privateInsuranceGroupNumber: 'GRP678',
          privateInsuranceEffectiveDate: '2024-01-01',
          privateInsuranceExpiryDate: '2024-12-31',
          secondaryInsurance: 'None',
          secondaryInsuranceProvider: '',
          secondaryInsurancePolicyNumber: '',
          secondaryInsuranceGroupNumber: '',
          secondaryInsuranceEffectiveDate: '',
          secondaryInsuranceExpiryDate: '',
          insuranceNotes: 'Family coverage',
          gravida: 1,
          para: 0,
          gtpal: 'G1P0A0L0',
          gestationalAge: 14,
          reasonForVisit: 'First trimester screening',
          age: 27,
          mrp: 'Dr. Brown',
          status: 'waiting',
          appointmentType: 'appointment',
          appointmentTime: '11:30 AM',
          timeWaiting: '0 min',
          lastVisitDate: '2024-01-18',
          nextAppointmentDate: '2024-02-18'
        },
        {
          id: '15',
          firstName: 'Brittany',
          lastName: 'Thompson',
          healthCardNumber: '5678-901-234',
          dateOfBirth: '1991-11-14',
          phone: '(555) 456-7890',
          email: 'brittany.thompson@email.com',
          address: '147 Walnut Ave',
          city: 'Toronto',
          province: 'ON',
          postalCode: 'M8L 3M1',
          emergencyContact: 'Kevin Thompson',
          emergencyPhone: '(555) 765-4321',
          primaryInsurance: 'OHIP',
          privateInsuranceProvider: 'Sun Life',
          privateInsurancePolicyNumber: 'SL901234',
          privateInsuranceGroupNumber: 'GRP901',
          privateInsuranceEffectiveDate: '2024-01-01',
          privateInsuranceExpiryDate: '2024-12-31',
          secondaryInsurance: 'None',
          secondaryInsuranceProvider: '',
          secondaryInsurancePolicyNumber: '',
          secondaryInsuranceGroupNumber: '',
          secondaryInsuranceEffectiveDate: '',
          secondaryInsuranceExpiryDate: '',
          insuranceNotes: 'Coverage through spouse',
          gravida: 3,
          para: 2,
          gtpal: 'G3P2A0L2',
          gestationalAge: 36,
          reasonForVisit: 'Pre-term labor assessment',
          age: 33,
          mrp: 'Dr. Smith',
          status: 'waiting',
          appointmentType: 'appointment',
          appointmentTime: '1:00 PM',
          timeWaiting: '0 min',
          lastVisitDate: '2024-01-20',
          nextAppointmentDate: '2024-02-20'
        },
        {
          id: '16',
          firstName: 'Megan',
          lastName: 'Garcia',
          healthCardNumber: '6789-012-345',
          dateOfBirth: '1993-07-22',
          phone: '(555) 567-8901',
          email: 'megan.garcia@email.com',
          address: '258 Cherry St',
          city: 'Toronto',
          province: 'ON',
          postalCode: 'M9M 4N2',
          emergencyContact: 'Carlos Garcia',
          emergencyPhone: '(555) 654-3210',
          primaryInsurance: 'OHIP',
          privateInsuranceProvider: 'Manulife',
          privateInsurancePolicyNumber: 'ML012345',
          privateInsuranceGroupNumber: 'GRP234',
          privateInsuranceEffectiveDate: '2024-01-01',
          privateInsuranceExpiryDate: '2024-12-31',
          secondaryInsurance: 'None',
          secondaryInsuranceProvider: '',
          secondaryInsurancePolicyNumber: '',
          secondaryInsuranceGroupNumber: '',
          secondaryInsuranceEffectiveDate: '',
          secondaryInsuranceExpiryDate: '',
          insuranceNotes: 'Employer coverage',
          gravida: 2,
          para: 1,
          gtpal: 'G2P1A0L1',
          gestationalAge: 26,
          reasonForVisit: 'Routine prenatal visit',
          age: 31,
          mrp: 'Dr. Johnson',
          status: 'waiting',
          appointmentType: 'appointment',
          appointmentTime: '1:30 PM',
          timeWaiting: '0 min',
          lastVisitDate: '2024-01-22',
          nextAppointmentDate: '2024-02-22'
        },
        {
          id: '17',
          firstName: 'Kayla',
          lastName: 'Martinez',
          healthCardNumber: '7890-123-456',
          dateOfBirth: '1998-01-09',
          phone: '(555) 678-9012',
          email: 'kayla.martinez@email.com',
          address: '369 Spruce Ave',
          city: 'Toronto',
          province: 'ON',
          postalCode: 'M1N 5O3',
          emergencyContact: 'Jose Martinez',
          emergencyPhone: '(555) 543-2109',
          primaryInsurance: 'OHIP',
          privateInsuranceProvider: 'Great-West Life',
          privateInsurancePolicyNumber: 'GWL123456',
          privateInsuranceGroupNumber: 'GRP567',
          privateInsuranceEffectiveDate: '2024-01-01',
          privateInsuranceExpiryDate: '2024-12-31',
          secondaryInsurance: 'None',
          secondaryInsuranceProvider: '',
          secondaryInsurancePolicyNumber: '',
          secondaryInsuranceGroupNumber: '',
          secondaryInsuranceEffectiveDate: '',
          secondaryInsuranceExpiryDate: '',
          insuranceNotes: 'Student coverage',
          gravida: 1,
          para: 0,
          gtpal: 'G1P0A0L0',
          gestationalAge: 20,
          reasonForVisit: 'Anatomy scan',
          age: 26,
          mrp: 'Dr. Brown',
          status: 'waiting',
          appointmentType: 'appointment',
          appointmentTime: '2:00 PM',
          timeWaiting: '0 min',
          lastVisitDate: '2024-01-25',
          nextAppointmentDate: '2024-02-25'
        },
        {
          id: '18',
          firstName: 'Tiffany',
          lastName: 'Robinson',
          healthCardNumber: '8901-234-567',
          dateOfBirth: '1990-05-16',
          phone: '(555) 789-0123',
          email: 'tiffany.robinson@email.com',
          address: '741 Poplar St',
          city: 'Toronto',
          province: 'ON',
          postalCode: 'M2O 6P4',
          emergencyContact: 'Mark Robinson',
          emergencyPhone: '(555) 432-1098',
          primaryInsurance: 'OHIP',
          privateInsuranceProvider: 'Blue Cross',
          privateInsurancePolicyNumber: 'BC234567',
          privateInsuranceGroupNumber: 'GRP890',
          privateInsuranceEffectiveDate: '2024-01-01',
          privateInsuranceExpiryDate: '2024-12-31',
          secondaryInsurance: 'None',
          secondaryInsuranceProvider: '',
          secondaryInsurancePolicyNumber: '',
          secondaryInsuranceGroupNumber: '',
          secondaryInsuranceEffectiveDate: '',
          secondaryInsuranceExpiryDate: '',
          insuranceNotes: 'Family coverage',
          gravida: 2,
          para: 1,
          gtpal: 'G2P1A0L1',
          gestationalAge: 30,
          reasonForVisit: 'Diabetes management',
          age: 34,
          mrp: 'Dr. Smith',
          status: 'waiting',
          appointmentType: 'appointment',
          appointmentTime: '2:30 PM',
          timeWaiting: '0 min',
          lastVisitDate: '2024-01-28',
          nextAppointmentDate: '2024-02-28'
        },
        {
          id: '19',
          firstName: 'Crystal',
          lastName: 'Clark',
          healthCardNumber: '9012-345-678',
          dateOfBirth: '1995-09-28',
          phone: '(555) 890-1234',
          email: 'crystal.clark@email.com',
          address: '852 Ash Ave',
          city: 'Toronto',
          province: 'ON',
          postalCode: 'M3P 7Q5',
          emergencyContact: 'Daniel Clark',
          emergencyPhone: '(555) 321-0987',
          primaryInsurance: 'OHIP',
          privateInsuranceProvider: 'Desjardins',
          privateInsurancePolicyNumber: 'DES345678',
          privateInsuranceGroupNumber: 'GRP123',
          privateInsuranceEffectiveDate: '2024-01-01',
          privateInsuranceExpiryDate: '2024-12-31',
          secondaryInsurance: 'None',
          secondaryInsuranceProvider: '',
          secondaryInsurancePolicyNumber: '',
          secondaryInsuranceGroupNumber: '',
          secondaryInsuranceEffectiveDate: '',
          secondaryInsuranceExpiryDate: '',
          insuranceNotes: 'Corporate coverage',
          gravida: 1,
          para: 0,
          gtpal: 'G1P0A0L0',
          gestationalAge: 12,
          reasonForVisit: 'Initial prenatal visit',
          age: 29,
          mrp: 'Dr. Johnson',
          status: 'waiting',
          appointmentType: 'appointment',
          appointmentTime: '3:00 PM',
          timeWaiting: '0 min',
          lastVisitDate: '2024-01-30',
          nextAppointmentDate: '2024-02-30'
        },
        {
          id: '20',
          firstName: 'Monica',
          lastName: 'Rodriguez',
          healthCardNumber: '0123-456-789',
          dateOfBirth: '1992-12-11',
          phone: '(555) 901-2345',
          email: 'monica.rodriguez@email.com',
          address: '963 Hickory St',
          city: 'Toronto',
          province: 'ON',
          postalCode: 'M4Q 8R6',
          emergencyContact: 'Luis Rodriguez',
          emergencyPhone: '(555) 210-9876',
          primaryInsurance: 'OHIP',
          privateInsuranceProvider: 'Industrial Alliance',
          privateInsurancePolicyNumber: 'IA456789',
          privateInsuranceGroupNumber: 'GRP456',
          privateInsuranceEffectiveDate: '2024-01-01',
          privateInsuranceExpiryDate: '2024-12-31',
          secondaryInsurance: 'None',
          secondaryInsuranceProvider: '',
          secondaryInsurancePolicyNumber: '',
          secondaryInsuranceGroupNumber: '',
          secondaryInsuranceEffectiveDate: '',
          secondaryInsuranceExpiryDate: '',
          insuranceNotes: 'Coverage through spouse employer',
          gravida: 3,
          para: 2,
          gtpal: 'G3P2A0L2',
          gestationalAge: 34,
          reasonForVisit: 'Routine prenatal visit',
          age: 32,
          mrp: 'Dr. Brown',
          status: 'waiting',
          appointmentType: 'appointment',
          appointmentTime: '3:30 PM',
          timeWaiting: '0 min',
          lastVisitDate: '2024-02-02',
          nextAppointmentDate: '2024-03-02'
        },
        {
          id: '21',
          firstName: 'Heather',
          lastName: 'Lewis',
          healthCardNumber: '1234-567-890',
          dateOfBirth: '1988-04-05',
          phone: '(555) 012-3456',
          email: 'heather.lewis@email.com',
          address: '174 Willow Ave',
          city: 'Toronto',
          province: 'ON',
          postalCode: 'M5R 9S7',
          emergencyContact: 'Thomas Lewis',
          emergencyPhone: '(555) 109-8765',
          primaryInsurance: 'OHIP',
          privateInsuranceProvider: 'Sun Life',
          privateInsurancePolicyNumber: 'SL567890',
          privateInsuranceGroupNumber: 'GRP789',
          privateInsuranceEffectiveDate: '2024-01-01',
          privateInsuranceExpiryDate: '2024-12-31',
          secondaryInsurance: 'None',
          secondaryInsuranceProvider: '',
          secondaryInsurancePolicyNumber: '',
          secondaryInsuranceGroupNumber: '',
          secondaryInsuranceEffectiveDate: '',
          secondaryInsuranceExpiryDate: '',
          insuranceNotes: 'Family coverage',
          gravida: 2,
          para: 1,
          gtpal: 'G2P1A0L1',
          gestationalAge: 24,
          reasonForVisit: 'High risk pregnancy monitoring',
          age: 36,
          mrp: 'Dr. Smith',
          status: 'waiting',
          appointmentType: 'appointment',
          appointmentTime: '4:00 PM',
          timeWaiting: '0 min',
          lastVisitDate: '2024-02-05',
          nextAppointmentDate: '2024-03-05'
        },
        {
          id: '22',
          firstName: 'Danielle',
          lastName: 'Lee',
          healthCardNumber: '2345-678-901',
          dateOfBirth: '1996-08-19',
          phone: '(555) 123-4567',
          email: 'danielle.lee@email.com',
          address: '285 Sycamore St',
          city: 'Toronto',
          province: 'ON',
          postalCode: 'M6S 0T8',
          emergencyContact: 'William Lee',
          emergencyPhone: '(555) 098-7654',
          primaryInsurance: 'OHIP',
          privateInsuranceProvider: 'Manulife',
          privateInsurancePolicyNumber: 'ML678901',
          privateInsuranceGroupNumber: 'GRP012',
          privateInsuranceEffectiveDate: '2024-01-01',
          privateInsuranceExpiryDate: '2024-12-31',
          secondaryInsurance: 'None',
          secondaryInsuranceProvider: '',
          secondaryInsurancePolicyNumber: '',
          secondaryInsuranceGroupNumber: '',
          secondaryInsuranceEffectiveDate: '',
          secondaryInsuranceExpiryDate: '',
          insuranceNotes: 'Student coverage',
          gravida: 1,
          para: 0,
          gtpal: 'G1P0A0L0',
          gestationalAge: 16,
          reasonForVisit: 'Routine prenatal visit',
          age: 28,
          mrp: 'Dr. Johnson',
          status: 'waiting',
          appointmentType: 'appointment',
          appointmentTime: '4:30 PM',
          timeWaiting: '0 min',
          lastVisitDate: '2024-02-08',
          nextAppointmentDate: '2024-03-08'
        },
        {
          id: '23',
          firstName: 'Amber',
          lastName: 'Walker',
          healthCardNumber: '3456-789-012',
          dateOfBirth: '1994-02-13',
          phone: '(555) 234-5678',
          email: 'amber.walker@email.com',
          address: '396 Chestnut Ave',
          city: 'Toronto',
          province: 'ON',
          postalCode: 'M7T 1U9',
          emergencyContact: 'Robert Walker',
          emergencyPhone: '(555) 987-6543',
          primaryInsurance: 'OHIP',
          privateInsuranceProvider: 'Great-West Life',
          privateInsurancePolicyNumber: 'GWL789012',
          privateInsuranceGroupNumber: 'GRP345',
          privateInsuranceEffectiveDate: '2024-01-01',
          privateInsuranceExpiryDate: '2024-12-31',
          secondaryInsurance: 'None',
          secondaryInsuranceProvider: '',
          secondaryInsurancePolicyNumber: '',
          secondaryInsuranceGroupNumber: '',
          secondaryInsuranceEffectiveDate: '',
          secondaryInsuranceExpiryDate: '',
          insuranceNotes: 'Self-employed coverage',
          gravida: 2,
          para: 1,
          gtpal: 'G2P1A0L1',
          gestationalAge: 28,
          reasonForVisit: 'Twin pregnancy monitoring',
          age: 30,
          mrp: 'Dr. Brown',
          status: 'waiting',
          appointmentType: 'appointment',
          appointmentTime: '5:00 PM',
          timeWaiting: '0 min',
          lastVisitDate: '2024-02-10',
          nextAppointmentDate: '2024-03-10'
        }
      ]
      setPatients(mockPatients)
      localStorage.setItem('comprehensivePatients', JSON.stringify(mockPatients))
    }
  }, [])

  const handleStatusUpdate = async (patientId: string, newStatus: string) => {
    setUpdatingStatus(patientId)
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500))
    
    setPatients(prev => prev.map(patient => 
      patient.id === patientId 
        ? { ...patient, status: newStatus as 'waiting' | 'being_seen' | 'discharged' }
        : patient
    ))
    
    // Update localStorage
    const updatedPatients = patients.map(patient => 
      patient.id === patientId 
        ? { ...patient, status: newStatus as 'waiting' | 'being_seen' | 'discharged' }
        : patient
    )
    localStorage.setItem('comprehensivePatients', JSON.stringify(updatedPatients))
    
    setUpdatingStatus(null)
  }

  const handlePatientClick = (patient: ComprehensivePatient) => {
    setSelectedPatient(patient)
    setShowVisitModal(true)
  }

  const handleSelectVisit = (visitId: string, isNewVisit: boolean, isFuture: boolean) => {
    if (!selectedPatient) return
    
    if (isNewVisit) {
      navigate(`/prenatal/chart/${selectedPatient.id}/opr?tab=part3&isNewVisit=true`)
    } else if (isFuture) {
      navigate(`/prenatal/chart/${selectedPatient.id}/opr?tab=part3&visitId=${visitId}&canEdit=true&isCompleted=false&isNewVisit=true`)
    } else {
      navigate(`/prenatal/chart/${selectedPatient.id}/opr?tab=part3&visitId=${visitId}&canEdit=false&isCompleted=true`)
    }
  }

  const handleNewVisit = () => {
    if (!selectedPatient) return
    navigate(`/prenatal/chart/${selectedPatient.id}/opr?tab=part3&isNewVisit=true`)
  }


  const filteredPatients = patients.filter(patient => {
    const matchesSearch = searchTerm === '' || 
      patient.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.healthCardNumber.includes(searchTerm)
    
    const matchesStatus = filterStatus === 'all' || patient.status === filterStatus
    const matchesProvider = filterProvider === 'all' || patient.mrp === filterProvider
    
    return matchesSearch && matchesStatus && matchesProvider
  })

  const uniqueProviders = [...new Set(patients.map(p => p.mrp))]

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Comprehensive Patient List</h1>
          <p className="text-gray-600 mt-2">All patients across all departments and care stages</p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="text"
                placeholder="Search patients..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Status Filter */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Statuses</option>
              <option value="waiting">Waiting</option>
              <option value="being_seen">Being Seen</option>
              <option value="discharged">Discharged</option>
            </select>

            {/* Provider Filter */}
            <select
              value={filterProvider}
              onChange={(e) => setFilterProvider(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Providers</option>
              {uniqueProviders.map(provider => (
                <option key={provider} value={provider}>{provider}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Patient Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Patient
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    G/P/GTPAL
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
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredPatients.map((patient) => (
                  <tr 
                    key={patient.id}
                    onClick={() => handlePatientClick(patient)}
                    className="hover:bg-gray-50 cursor-pointer transition-colors"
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
                      <br />
                      <span className="text-gray-500">{patient.gtpal}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {patient.gestationalAge}w
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {patient.reasonForVisit}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {patient.age}y
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {patient.mrp}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <select
                        value={patient.status}
                        onChange={(e) => {
                          e.stopPropagation()
                          handleStatusUpdate(patient.id, e.target.value)
                        }}
                        disabled={updatingStatus === patient.id}
                        className="text-sm border-0 bg-transparent focus:ring-0 p-0 cursor-pointer"
                      >
                        <option value="waiting">Waiting</option>
                        <option value="being_seen">Being Seen</option>
                        <option value="discharged">Discharged</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        patient.appointmentType === 'appointment' 
                          ? 'bg-blue-100 text-blue-800' 
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {patient.appointmentType === 'appointment' ? 'Appointment' : 'Walk-in'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handlePatientClick(patient)
                          }}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Empty State */}
        {filteredPatients.length === 0 && (
          <div className="text-center py-12">
            <User className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No patients found</h3>
            <p className="mt-1 text-sm text-gray-500">
              Try adjusting your search criteria or add a new patient.
            </p>
          </div>
        )}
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
    </div>
  )
}