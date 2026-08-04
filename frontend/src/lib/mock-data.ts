import type { TranslationKey } from '@/lib/i18n'

export interface Patient {
  id: string
  name: string
  nameAr?: string
  nationalId: string
  phone: string
  email: string
  gender: 'male' | 'female'
  dob: string
  bloodType: string
  insurance: string
  status: 'active' | 'inactive' | 'critical'
  lastVisit: string
  nextAppointment: string | null
  avatar?: string
  allergies: string[]
  chronicDiseases: string[]
  emergencyContact: string
  address: string
  balance: number
}

export interface Doctor {
  id: string
  name: string
  nameAr?: string
  specialty: string
  department: string
  phone: string
  email: string
  avatar?: string
  status: 'available' | 'busy' | 'off-duty' | 'on-leave'
  rating: number
  patientsToday: number
  totalPatients: number
  experience: number
  education: string
  licenseNo: string
  fee: number
  schedule: { day: string; start: string; end: string }[]
}

export interface Appointment {
  id: string
  patientId: string
  patientName: string
  doctorId: string
  doctorName: string
  doctorSpecialty: string
  date: string
  time: string
  duration: number
  status: 'scheduled' | 'waiting' | 'in-progress' | 'completed' | 'cancelled' | 'no-show'
  type: 'consultation' | 'follow-up' | 'emergency' | 'telemedicine' | 'lab' | 'imaging'
  notes: string
  room: string
}

export interface Prescription {
  id: string
  patientId: string
  patientName: string
  doctorId: string
  doctorName: string
  date: string
  medications: {
    name: string
    dosage: string
    frequency: string
    duration: string
    instructions: string
  }[]
  notes: string
  status: 'active' | 'completed' | 'expired'
}

export interface LabTest {
  id: string
  patientId: string
  patientName: string
  doctorId: string
  doctorName: string
  testName: string
  category: string
  status: 'ordered' | 'collected' | 'processing' | 'completed' | 'approved'
  orderedDate: string
  completedDate: string | null
  results: { parameter: string; value: string; unit: string; reference: string; flag?: 'high' | 'low' | 'critical' }[]
  priority: 'routine' | 'urgent' | 'stat'
}

export interface Invoice {
  id: string
  patientId: string
  patientName: string
  date: string
  amount: number
  paid: number
  status: 'paid' | 'pending' | 'overdue' | 'partial' | 'cancelled'
  items: { description: string; qty: number; price: number }[]
  paymentMethod: 'cash' | 'card' | 'insurance' | 'installment'
  insuranceProvider: string | null
}

export interface Medicine {
  id: string
  name: string
  genericName: string
  category: string
  dosageForm: string
  strength: string
  stock: number
  minStock: number
  price: number
  batchNo: string
  expiryDate: string
  supplier: string
  status: 'in-stock' | 'low-stock' | 'out-of-stock' | 'expired'
}

export interface Employee {
  id: string
  name: string
  role: string
  department: string
  email: string
  phone: string
  status: 'active' | 'on-leave' | 'terminated'
  joinDate: string
  salary: number
  avatar?: string
}

export interface Room {
  id: string
  name: string
  type: 'ipd' | 'icu' | 'operation' | 'recovery' | 'consultation' | 'emergency'
  floor: number
  bedCount: number
  occupiedBeds: number
  status: 'available' | 'occupied' | 'maintenance' | 'cleaning'
  rate: number
}

// Mock Data
export const mockPatients: Patient[] = [
  {
    id: 'P001', name: 'Sarah Johnson', nationalId: 'ID-9876543210', phone: '+1-555-0101',
    email: 'sarah.j@email.com', gender: 'female', dob: '1985-03-15', bloodType: 'A+',
    insurance: 'BlueCross Premium', status: 'active', lastVisit: '2025-01-10',
    nextAppointment: '2025-01-17', allergies: ['Penicillin', 'Sulfa'], chronicDiseases: ['Diabetes Type 2'],
    emergencyContact: '+1-555-0199', address: '123 Medical Ave, Suite 100', balance: 450,
  },
  {
    id: 'P002', name: 'Ahmed Al-Rashid', nationalId: 'ID-9876543211', phone: '+971-50-1234567',
    email: 'ahmed.r@email.com', gender: 'male', dob: '1978-07-22', bloodType: 'O+',
    insurance: 'Daman National', status: 'active', lastVisit: '2025-01-12',
    nextAppointment: '2025-01-19', allergies: [], chronicDiseases: ['Hypertension'],
    emergencyContact: '+971-50-7654321', address: '45 Health Street, Abu Dhabi', balance: 0,
  },
  {
    id: 'P003', name: 'Maria Garcia', nationalId: 'ID-9876543212', phone: '+34-612-345678',
    email: 'maria.g@email.com', gender: 'female', dob: '1992-11-08', bloodType: 'B-',
    insurance: 'Sanitas Gold', status: 'active', lastVisit: '2025-01-08',
    nextAppointment: null, allergies: ['Aspirin', 'Ibuprofen'], chronicDiseases: [],
    emergencyContact: '+34-612-987654', address: '78 Clinica Blvd, Madrid', balance: 1200,
  },
  {
    id: 'P004', name: 'James Wilson', nationalId: 'ID-9876543213', phone: '+44-20-7946-0958',
    email: 'james.w@email.com', gender: 'male', dob: '1965-01-30', bloodType: 'AB+',
    insurance: 'NHS Private', status: 'critical', lastVisit: '2025-01-14',
    nextAppointment: '2025-01-15', allergies: ['Codeine'], chronicDiseases: ['COPD', 'Heart Failure'],
    emergencyContact: '+44-20-7946-0959', address: '12 Harley St, London', balance: 5800,
  },
  {
    id: 'P005', name: 'Fatima Hassan', nationalId: 'ID-9876543214', phone: '+20-100-1234567',
    email: 'fatima.h@email.com', gender: 'female', dob: '1990-05-20', bloodType: 'O-',
    insurance: 'Bupa Arabia', status: 'active', lastVisit: '2025-01-11',
    nextAppointment: '2025-01-18', allergies: [], chronicDiseases: [],
    emergencyContact: '+20-100-7654321', address: '56 Zamalek, Cairo', balance: 320,
  },
  {
    id: 'P006', name: 'Chen Wei', nationalId: 'ID-9876543215', phone: '+86-139-1234-5678',
    email: 'chen.w@email.com', gender: 'male', dob: '1988-09-12', bloodType: 'A-',
    insurance: 'Ping An Health', status: 'active', lastVisit: '2025-01-13',
    nextAppointment: null, allergies: ['Latex'], chronicDiseases: ['Asthma'],
    emergencyContact: '+86-139-8765-4321', address: '888 Health Rd, Shanghai', balance: 0,
  },
  {
    id: 'P007', name: 'Olivia Brown', nationalId: 'ID-9876543216', phone: '+61-4-1234-5678',
    email: 'olivia.b@email.com', gender: 'female', dob: '2000-02-28', bloodType: 'B+',
    insurance: 'Medibank Private', status: 'inactive', lastVisit: '2024-12-20',
    nextAppointment: null, allergies: [], chronicDiseases: [],
    emergencyContact: '+61-4-9876-5432', address: '33 Sydney Rd, Melbourne', balance: 0,
  },
  {
    id: 'P008', name: 'Mohammed Al-Farsi', nationalId: 'ID-9876543217', phone: '+968-9001-2345',
    email: 'mohammed.f@email.com', gender: 'male', dob: '1972-12-05', bloodType: 'O+',
    insurance: 'Oman Insurance', status: 'active', lastVisit: '2025-01-14',
    nextAppointment: '2025-01-21', allergies: ['Morphine'], chronicDiseases: ['Diabetes Type 2', 'Hyperlipidemia'],
    emergencyContact: '+968-9005-4321', address: '101 Sultan Qaboos St, Muscat', balance: 750,
  },
]

export const mockDoctors: Doctor[] = [
  {
    id: 'D001', name: 'Dr. Emily Carter', specialty: 'Cardiology', department: 'Cardiology',
    phone: '+1-555-0201', email: 'emily.c@hospital.com', status: 'available',
    rating: 4.9, patientsToday: 12, totalPatients: 3450, experience: 15,
    education: 'MD - Harvard Medical School', licenseNo: 'LIC-C001', fee: 250,
    schedule: [
      { day: 'Mon', start: '08:00', end: '16:00' },
      { day: 'Tue', start: '08:00', end: '16:00' },
      { day: 'Wed', start: '08:00', end: '12:00' },
      { day: 'Thu', start: '08:00', end: '16:00' },
      { day: 'Fri', start: '09:00', end: '13:00' },
    ],
  },
  {
    id: 'D002', name: 'Dr. Khalid Mansour', nameAr: 'د. خالد منصور', specialty: 'Orthopedics', department: 'Orthopedics',
    phone: '+971-50-2345678', email: 'khalid.m@hospital.com', status: 'busy',
    rating: 4.8, patientsToday: 8, totalPatients: 2800, experience: 12,
    education: 'MD - Ain Shams University', licenseNo: 'LIC-C002', fee: 200,
    schedule: [
      { day: 'Sun', start: '09:00', end: '17:00' },
      { day: 'Mon', start: '09:00', end: '17:00' },
      { day: 'Tue', start: '09:00', end: '17:00' },
      { day: 'Wed', start: '09:00', end: '13:00' },
      { day: 'Thu', start: '09:00', end: '17:00' },
    ],
  },
  {
    id: 'D003', name: 'Dr. Lisa Park', specialty: 'Pediatrics', department: 'Pediatrics',
    phone: '+1-555-0203', email: 'lisa.p@hospital.com', status: 'available',
    rating: 4.95, patientsToday: 15, totalPatients: 4100, experience: 18,
    education: 'MD - Johns Hopkins', licenseNo: 'LIC-C003', fee: 220,
    schedule: [
      { day: 'Mon', start: '08:00', end: '14:00' },
      { day: 'Tue', start: '08:00', end: '14:00' },
      { day: 'Wed', start: '08:00', end: '14:00' },
      { day: 'Thu', start: '08:00', end: '14:00' },
      { day: 'Fri', start: '08:00', end: '12:00' },
    ],
  },
  {
    id: 'D004', name: 'Dr. Omar Abdel Nasser', nameAr: 'د. عمر عبد الناصر', specialty: 'Dermatology', department: 'Dermatology',
    phone: '+20-100-2345678', email: 'omar.a@hospital.com', status: 'available',
    rating: 4.7, patientsToday: 10, totalPatients: 1900, experience: 8,
    education: 'MD - Cairo University', licenseNo: 'LIC-C004', fee: 180,
    schedule: [
      { day: 'Sun', start: '10:00', end: '18:00' },
      { day: 'Mon', start: '10:00', end: '18:00' },
      { day: 'Tue', start: '10:00', end: '18:00' },
      { day: 'Wed', start: '10:00', end: '14:00' },
      { day: 'Thu', start: '10:00', end: '18:00' },
    ],
  },
  {
    id: 'D005', name: 'Dr. Anna Schmidt', specialty: 'Gynecology', department: 'OB-GYN',
    phone: '+49-170-1234567', email: 'anna.s@hospital.com', status: 'on-leave',
    rating: 4.85, patientsToday: 0, totalPatients: 3200, experience: 20,
    education: 'MD - Charité Berlin', licenseNo: 'LIC-C005', fee: 280,
    schedule: [
      { day: 'Mon', start: '07:00', end: '15:00' },
      { day: 'Tue', start: '07:00', end: '15:00' },
      { day: 'Wed', start: '07:00', end: '15:00' },
      { day: 'Thu', start: '07:00', end: '15:00' },
    ],
  },
  {
    id: 'D006', name: 'Dr. Raj Patel', specialty: 'Neurology', department: 'Neurology',
    phone: '+91-98765-43210', email: 'raj.p@hospital.com', status: 'available',
    rating: 4.75, patientsToday: 6, totalPatients: 2100, experience: 14,
    education: 'MD - AIIMS Delhi', licenseNo: 'LIC-C006', fee: 240,
    schedule: [
      { day: 'Mon', start: '09:00', end: '17:00' },
      { day: 'Tue', start: '09:00', end: '17:00' },
      { day: 'Wed', start: '09:00', end: '17:00' },
      { day: 'Thu', start: '09:00', end: '17:00' },
      { day: 'Fri', start: '09:00', end: '13:00' },
    ],
  },
]

export const mockAppointments: Appointment[] = [
  { id: 'A001', patientId: 'P001', patientName: 'Sarah Johnson', doctorId: 'D001', doctorName: 'Dr. Emily Carter', doctorSpecialty: 'Cardiology', date: '2025-01-15', time: '09:00', duration: 30, status: 'scheduled', type: 'consultation', notes: 'Follow-up cardiac evaluation', room: 'Room 101' },
  { id: 'A002', patientId: 'P002', patientName: 'Ahmed Al-Rashid', doctorId: 'D002', doctorName: 'Dr. Khalid Mansour', doctorSpecialty: 'Orthopedics', date: '2025-01-15', time: '09:30', duration: 45, status: 'waiting', type: 'follow-up', notes: 'Post-op knee check', room: 'Room 102' },
  { id: 'A003', patientId: 'P004', patientName: 'James Wilson', doctorId: 'D001', doctorName: 'Dr. Emily Carter', doctorSpecialty: 'Cardiology', date: '2025-01-15', time: '10:00', duration: 60, status: 'in-progress', type: 'emergency', notes: 'Chest pain evaluation', room: 'ER Room 1' },
  { id: 'A004', patientId: 'P005', patientName: 'Fatima Hassan', doctorId: 'D004', doctorName: 'Dr. Omar Abdel Nasser', doctorSpecialty: 'Dermatology', date: '2025-01-15', time: '10:30', duration: 20, status: 'scheduled', type: 'consultation', notes: 'Skin rash assessment', room: 'Room 203' },
  { id: 'A005', patientId: 'P006', patientName: 'Chen Wei', doctorId: 'D003', doctorName: 'Dr. Lisa Park', doctorSpecialty: 'Pediatrics', date: '2025-01-15', time: '11:00', duration: 30, status: 'completed', type: 'follow-up', notes: 'Asthma management', room: 'Room 104' },
  { id: 'A006', patientId: 'P008', patientName: 'Mohammed Al-Farsi', doctorId: 'D001', doctorName: 'Dr. Emily Carter', doctorSpecialty: 'Cardiology', date: '2025-01-15', time: '11:30', duration: 30, status: 'scheduled', type: 'follow-up', notes: 'Diabetes management', room: 'Room 101' },
  { id: 'A007', patientId: 'P003', patientName: 'Maria Garcia', doctorId: 'D006', doctorName: 'Dr. Raj Patel', doctorSpecialty: 'Neurology', date: '2025-01-15', time: '12:00', duration: 45, status: 'scheduled', type: 'consultation', notes: 'Migraine evaluation', room: 'Room 301' },
  { id: 'A008', patientId: 'P001', patientName: 'Sarah Johnson', doctorId: 'D003', doctorName: 'Dr. Lisa Park', doctorSpecialty: 'Pediatrics', date: '2025-01-15', time: '14:00', duration: 30, status: 'scheduled', type: 'telemedicine', notes: 'Virtual check-up', room: 'Virtual' },
  { id: 'A009', patientId: 'P007', patientName: 'Olivia Brown', doctorId: 'D004', doctorName: 'Dr. Omar Abdel Nasser', doctorSpecialty: 'Dermatology', date: '2025-01-14', time: '10:00', duration: 30, status: 'cancelled', type: 'consultation', notes: 'Patient cancelled', room: 'Room 203' },
  { id: 'A010', patientId: 'P002', patientName: 'Ahmed Al-Rashid', doctorId: 'D002', doctorName: 'Dr. Khalid Mansour', doctorSpecialty: 'Orthopedics', date: '2025-01-14', time: '11:00', duration: 30, status: 'no-show', type: 'follow-up', notes: 'Patient did not attend', room: 'Room 102' },
]

export const mockPrescriptions: Prescription[] = [
  {
    id: 'RX001', patientId: 'P001', patientName: 'Sarah Johnson', doctorId: 'D001', doctorName: 'Dr. Emily Carter',
    date: '2025-01-15',
    medications: [
      { name: 'Metformin 500mg', dosage: '500mg', frequency: 'Twice daily', duration: '30 days', instructions: 'Take after meals' },
      { name: 'Lisinopril 10mg', dosage: '10mg', frequency: 'Once daily', duration: '30 days', instructions: 'Take in the morning' },
      { name: 'Aspirin 81mg', dosage: '81mg', frequency: 'Once daily', duration: '30 days', instructions: 'Take with food' },
    ],
    notes: 'Monitor blood sugar levels weekly', status: 'active',
  },
  {
    id: 'RX002', patientId: 'P002', patientName: 'Ahmed Al-Rashid', doctorId: 'D002', doctorName: 'Dr. Khalid Mansour',
    date: '2025-01-14',
    medications: [
      { name: 'Ibuprofen 400mg', dosage: '400mg', frequency: 'Three times daily', duration: '7 days', instructions: 'Take with food' },
      { name: 'Panadol Extra', dosage: '1000mg', frequency: 'Every 6 hours as needed', duration: '7 days', instructions: 'Max 4 per day' },
    ],
    notes: 'Post-operative pain management', status: 'active',
  },
  {
    id: 'RX003', patientId: 'P004', patientName: 'James Wilson', doctorId: 'D001', doctorName: 'Dr. Emily Carter',
    date: '2025-01-14',
    medications: [
      { name: 'Furosemide 40mg', dosage: '40mg', frequency: 'Once daily', duration: '30 days', instructions: 'Take in the morning' },
      { name: 'Potassium Chloride', dosage: '20mEq', frequency: 'Once daily', duration: '30 days', instructions: 'Take with meals' },
      { name: 'Spironolactone 25mg', dosage: '25mg', frequency: 'Once daily', duration: '30 days', instructions: 'Monitor potassium' },
    ],
    notes: 'Heart failure management - monitor renal function', status: 'active',
  },
]

export const mockLabTests: LabTest[] = [
  {
    id: 'LAB001', patientId: 'P001', patientName: 'Sarah Johnson', doctorId: 'D001', doctorName: 'Dr. Emily Carter',
    testName: 'Complete Blood Count (CBC)', category: 'Hematology', status: 'approved',
    orderedDate: '2025-01-15', completedDate: '2025-01-15', priority: 'routine',
    results: [
      { parameter: 'WBC', value: '7.2', unit: '×10³/µL', reference: '4.5-11.0' },
      { parameter: 'RBC', value: '4.8', unit: '×10⁶/µL', reference: '4.5-5.5' },
      { parameter: 'Hemoglobin', value: '13.5', unit: 'g/dL', reference: '12.0-16.0' },
      { parameter: 'Platelets', value: '245', unit: '×10³/µL', reference: '150-400' },
      { parameter: 'Hematocrit', value: '40.2', unit: '%', reference: '37-48' },
    ],
  },
  {
    id: 'LAB002', patientId: 'P001', patientName: 'Sarah Johnson', doctorId: 'D001', doctorName: 'Dr. Emily Carter',
    testName: 'HbA1c', category: 'Biochemistry', status: 'completed',
    orderedDate: '2025-01-15', completedDate: '2025-01-15', priority: 'routine',
    results: [
      { parameter: 'HbA1c', value: '7.8', unit: '%', reference: '<6.5', flag: 'high' },
    ],
  },
  {
    id: 'LAB003', patientId: 'P004', patientName: 'James Wilson', doctorId: 'D001', doctorName: 'Dr. Emily Carter',
    testName: 'BNP', category: 'Cardiac Markers', status: 'processing',
    orderedDate: '2025-01-15', completedDate: null, priority: 'stat',
    results: [],
  },
  {
    id: 'LAB004', patientId: 'P005', patientName: 'Fatima Hassan', doctorId: 'D004', doctorName: 'Dr. Omar Abdel Nasser',
    testName: 'Thyroid Panel (TSH, T3, T4)', category: 'Endocrinology', status: 'collected',
    orderedDate: '2025-01-15', completedDate: null, priority: 'routine',
    results: [],
  },
  {
    id: 'LAB005', patientId: 'P008', patientName: 'Mohammed Al-Farsi', doctorId: 'D001', doctorName: 'Dr. Emily Carter',
    testName: 'Lipid Panel', category: 'Biochemistry', status: 'ordered',
    orderedDate: '2025-01-15', completedDate: null, priority: 'routine',
    results: [],
  },
  {
    id: 'LAB006', patientId: 'P006', patientName: 'Chen Wei', doctorId: 'D003', doctorName: 'Dr. Lisa Park',
    testName: 'Allergy Panel - IgE', category: 'Immunology', status: 'approved',
    orderedDate: '2025-01-14', completedDate: '2025-01-14', priority: 'routine',
    results: [
      { parameter: 'Total IgE', value: '450', unit: 'IU/mL', reference: '<100', flag: 'high' },
      { parameter: 'Latex IgE', value: '3.2', unit: 'kUA/L', reference: '<0.35', flag: 'high' },
      { parameter: 'Dust Mite IgE', value: '0.1', unit: 'kUA/L', reference: '<0.35' },
    ],
  },
]

export const mockInvoices: Invoice[] = [
  { id: 'INV001', patientId: 'P001', patientName: 'Sarah Johnson', date: '2025-01-15', amount: 750, paid: 500, status: 'partial', items: [{ description: 'Cardiology Consultation', qty: 1, price: 250 }, { description: 'CBC Test', qty: 1, price: 150 }, { description: 'HbA1c Test', qty: 1, price: 200 }, { description: 'ECG', qty: 1, price: 150 }], paymentMethod: 'insurance', insuranceProvider: 'BlueCross Premium' },
  { id: 'INV002', patientId: 'P002', patientName: 'Ahmed Al-Rashid', date: '2025-01-14', amount: 200, paid: 200, status: 'paid', items: [{ description: 'Orthopedic Follow-up', qty: 1, price: 200 }], paymentMethod: 'insurance', insuranceProvider: 'Daman National' },
  { id: 'INV003', patientId: 'P004', patientName: 'James Wilson', date: '2025-01-15', amount: 5800, paid: 0, status: 'pending', items: [{ description: 'ER Visit', qty: 1, price: 500 }, { description: 'Cardiac Monitoring', qty: 1, price: 1500 }, { description: 'BNP Test', qty: 1, price: 200 }, { description: 'Chest X-Ray', qty: 1, price: 300 }, { description: 'Medications', qty: 1, price: 180 }, { description: 'Room Charge (3 days)', qty: 3, price: 800 }], paymentMethod: 'insurance', insuranceProvider: 'NHS Private' },
  { id: 'INV004', patientId: 'P005', patientName: 'Fatima Hassan', date: '2025-01-15', amount: 580, paid: 580, status: 'paid', items: [{ description: 'Dermatology Consultation', qty: 1, price: 180 }, { description: 'Thyroid Panel', qty: 1, price: 400 }], paymentMethod: 'cash', insuranceProvider: null },
  { id: 'INV005', patientId: 'P003', patientName: 'Maria Garcia', date: '2025-01-10', amount: 350, paid: 0, status: 'overdue', items: [{ description: 'Neurology Consultation', qty: 1, price: 240 }, { description: 'EEG', qty: 1, price: 110 }], paymentMethod: 'cash', insuranceProvider: null },
]

export const mockMedicines: Medicine[] = [
  { id: 'M001', name: 'Metformin 500mg', genericName: 'Metformin', category: 'Antidiabetic', dosageForm: 'Tablet', strength: '500mg', stock: 2500, minStock: 500, price: 15, batchNo: 'B2024-001', expiryDate: '2026-03', supplier: 'PharmaCorp', status: 'in-stock' },
  { id: 'M002', name: 'Lisinopril 10mg', genericName: 'Lisinopril', category: 'ACE Inhibitor', dosageForm: 'Tablet', strength: '10mg', stock: 1800, minStock: 300, price: 22, batchNo: 'B2024-002', expiryDate: '2026-06', supplier: 'MedSupply', status: 'in-stock' },
  { id: 'M003', name: 'Aspirin 81mg', genericName: 'Aspirin', category: 'Antiplatelet', dosageForm: 'Tablet', strength: '81mg', stock: 5000, minStock: 1000, price: 5, batchNo: 'B2024-003', expiryDate: '2027-01', supplier: 'GenericPharma', status: 'in-stock' },
  { id: 'M004', name: 'Amoxicillin 250mg', genericName: 'Amoxicillin', category: 'Antibiotic', dosageForm: 'Capsule', strength: '250mg', stock: 120, minStock: 200, price: 18, batchNo: 'B2024-004', expiryDate: '2025-08', supplier: 'BioMed', status: 'low-stock' },
  { id: 'M005', name: 'Insulin Glargine', genericName: 'Insulin Glargine', category: 'Antidiabetic', dosageForm: 'Injection', strength: '100U/mL', stock: 50, minStock: 30, price: 85, batchNo: 'B2024-005', expiryDate: '2025-11', supplier: 'InsuCo', status: 'in-stock' },
  { id: 'M006', name: 'Omeprazole 20mg', genericName: 'Omeprazole', category: 'PPI', dosageForm: 'Capsule', strength: '20mg', stock: 3000, minStock: 500, price: 12, batchNo: 'B2024-006', expiryDate: '2026-09', supplier: 'GastroPharm', status: 'in-stock' },
  { id: 'M007', name: 'Paracetamol 500mg', genericName: 'Paracetamol', category: 'Analgesic', dosageForm: 'Tablet', strength: '500mg', stock: 0, minStock: 1000, price: 3, batchNo: 'B2024-007', expiryDate: '2025-04', supplier: 'GenericPharma', status: 'out-of-stock' },
  { id: 'M008', name: 'Ciprofloxacin 500mg', genericName: 'Ciprofloxacin', category: 'Antibiotic', dosageForm: 'Tablet', strength: '500mg', stock: 15, minStock: 100, price: 25, batchNo: 'B2024-008', expiryDate: '2025-03', supplier: 'BioMed', status: 'low-stock' },
]

export const mockEmployees: Employee[] = [
  { id: 'E001', name: 'Nurse Rachel Kim', role: 'Head Nurse', department: 'Emergency', email: 'rachel.k@hospital.com', phone: '+1-555-0301', status: 'active', joinDate: '2019-03-15', salary: 5500 },
  { id: 'E002', name: 'Dr. Emily Carter', role: 'Specialist', department: 'Cardiology', email: 'emily.c@hospital.com', phone: '+1-555-0201', status: 'active', joinDate: '2015-06-01', salary: 25000 },
  { id: 'E003', name: 'Ahmed Ibrahim', role: 'Lab Technician', department: 'Laboratory', email: 'ahmed.i@hospital.com', phone: '+971-50-3456789', status: 'active', joinDate: '2021-01-10', salary: 4000 },
  { id: 'E004', name: 'Sara Li', role: 'Receptionist', department: 'Front Desk', email: 'sara.l@hospital.com', phone: '+86-139-2345-6789', status: 'active', joinDate: '2022-07-20', salary: 2800 },
  { id: 'E005', name: 'Tom Mitchell', role: 'Pharmacist', department: 'Pharmacy', email: 'tom.m@hospital.com', phone: '+1-555-0305', status: 'on-leave', joinDate: '2020-02-14', salary: 6500 },
  { id: 'E006', name: 'Dr. Khalid Mansour', role: 'Specialist', department: 'Orthopedics', email: 'khalid.m@hospital.com', phone: '+971-50-2345678', status: 'active', joinDate: '2017-09-01', salary: 22000 },
  { id: 'E007', name: 'Maria Santos', role: 'Billing Clerk', department: 'Billing', email: 'maria.s@hospital.com', phone: '+34-612-456789', status: 'active', joinDate: '2021-11-01', salary: 3200 },
  { id: 'E008', name: 'Radiologist Dr. Kim', role: 'Radiologist', department: 'Radiology', email: 'kim.r@hospital.com', phone: '+82-10-1234-5678', status: 'active', joinDate: '2018-04-15', salary: 20000 },
]

export const mockRooms: Room[] = [
  { id: 'R001', name: 'Room 101', type: 'consultation', floor: 1, bedCount: 1, occupiedBeds: 0, status: 'available', rate: 0 },
  { id: 'R002', name: 'Room 102', type: 'consultation', floor: 1, bedCount: 1, occupiedBeds: 1, status: 'occupied', rate: 0 },
  { id: 'R003', name: 'Ward A-101', type: 'ipd', floor: 2, bedCount: 4, occupiedBeds: 3, status: 'occupied', rate: 800 },
  { id: 'R004', name: 'Ward A-102', type: 'ipd', floor: 2, bedCount: 4, occupiedBeds: 4, status: 'occupied', rate: 800 },
  { id: 'R005', name: 'Ward B-201', type: 'ipd', floor: 3, bedCount: 4, occupiedBeds: 2, status: 'available', rate: 1000 },
  { id: 'R006', name: 'ICU-1', type: 'icu', floor: 3, bedCount: 1, occupiedBeds: 1, status: 'occupied', rate: 2500 },
  { id: 'R007', name: 'ICU-2', type: 'icu', floor: 3, bedCount: 1, occupiedBeds: 0, status: 'available', rate: 2500 },
  { id: 'R008', name: 'OR-1', type: 'operation', floor: 2, bedCount: 1, occupiedBeds: 0, status: 'cleaning', rate: 0 },
  { id: 'R009', name: 'OR-2', type: 'operation', floor: 2, bedCount: 1, occupiedBeds: 1, status: 'occupied', rate: 0 },
  { id: 'R010', name: 'Recovery Bay 1', type: 'recovery', floor: 2, bedCount: 2, occupiedBeds: 1, status: 'available', rate: 500 },
  { id: 'R011', name: 'ER Room 1', type: 'emergency', floor: 1, bedCount: 1, occupiedBeds: 1, status: 'occupied', rate: 0 },
  { id: 'R012', name: 'ER Room 2', type: 'emergency', floor: 1, bedCount: 1, occupiedBeds: 0, status: 'available', rate: 0 },
]

// Dashboard KPI data
export const dashboardKPIs = {
  todayPatients: 47,
  todayAppointments: 52,
  todayRevenue: 18450,
  todayExpenses: 8230,
  outstandingBills: 125800,
  insuranceClaims: 34,
  monthlyGrowth: 12.5,
  noShowRate: 4.2,
  bedOccupancy: 78.5,
  avgWaitTime: 14,
}

// Revenue chart data
export const revenueData = [
  { month: 'Jan', revenue: 185000, expenses: 98000, profit: 87000 },
  { month: 'Feb', revenue: 192000, expenses: 102000, profit: 90000 },
  { month: 'Mar', revenue: 178000, expenses: 95000, profit: 83000 },
  { month: 'Apr', revenue: 205000, expenses: 108000, profit: 97000 },
  { month: 'May', revenue: 215000, expenses: 112000, profit: 103000 },
  { month: 'Jun', revenue: 198000, expenses: 105000, profit: 93000 },
  { month: 'Jul', revenue: 225000, expenses: 115000, profit: 110000 },
  { month: 'Aug', revenue: 218000, expenses: 110000, profit: 108000 },
  { month: 'Sep', revenue: 235000, expenses: 120000, profit: 115000 },
  { month: 'Oct', revenue: 242000, expenses: 118000, profit: 124000 },
  { month: 'Nov', revenue: 255000, expenses: 125000, profit: 130000 },
  { month: 'Dec', revenue: 268000, expenses: 130000, profit: 138000 },
]

// Department distribution
export const departmentData = [
  { nameKey: 'dashboard.dept.cardiology' as const, value: 320, color: '#038387' },
  { nameKey: 'dashboard.dept.orthopedics' as const, value: 250, color: '#0a5e61' },
  { nameKey: 'dashboard.dept.pediatrics' as const, value: 410, color: '#05a3a8' },
  { nameKey: 'dashboard.dept.dermatology' as const, value: 190, color: '#14b8a6' },
  { nameKey: 'dashboard.dept.obgyn' as const, value: 280, color: '#2dd4bf' },
  { nameKey: 'dashboard.dept.neurology' as const, value: 210, color: '#5eead4' },
  { nameKey: 'dashboard.dept.emergency' as const, value: 180, color: '#99f6e4' },
] as const

// Live activity feed
export interface LiveActivity {
  id: number
  type: 'appointment' | 'lab' | 'billing' | 'emergency' | 'prescription' | 'room'
  messageKey: TranslationKey
  name?: string
  test?: string
  amount?: string
  reason?: string
  rxId?: string
  room?: string
  departmentKey?: TranslationKey
  timeKey: TranslationKey
  timeMinutes?: number
  timeHours?: number
  icon: string
}

export const liveActivities: LiveActivity[] = [
  { id: 1, type: 'appointment', messageKey: 'dashboard.activity.checkin', name: 'Sarah Johnson', departmentKey: 'dashboard.dept.cardiology', timeKey: 'time.agoMinutes', timeMinutes: 2, icon: 'Calendar' },
  { id: 2, type: 'lab', messageKey: 'dashboard.activity.labResults', test: 'CBC', name: 'Ahmed Al-Rashid', timeKey: 'time.agoMinutes', timeMinutes: 5, icon: 'FlaskConical' },
  { id: 3, type: 'billing', messageKey: 'dashboard.activity.payment', amount: '$750', name: 'Fatima Hassan', timeKey: 'time.agoMinutes', timeMinutes: 8, icon: 'CreditCard' },
  { id: 4, type: 'emergency', messageKey: 'dashboard.activity.emergency', name: 'James Wilson', reason: 'Chest Pain', timeKey: 'time.agoMinutes', timeMinutes: 12, icon: 'AlertTriangle' },
  { id: 5, type: 'prescription', messageKey: 'dashboard.activity.prescription', rxId: 'RX003', name: 'James Wilson', timeKey: 'time.agoMinutes', timeMinutes: 15, icon: 'FileText' },
  { id: 6, type: 'room', messageKey: 'dashboard.activity.roomReady', room: '102', timeKey: 'time.agoMinutes', timeMinutes: 18, icon: 'BedDouble' },
  { id: 7, type: 'appointment', messageKey: 'dashboard.activity.followUpDone', name: 'Chen Wei', departmentKey: 'dashboard.dept.pediatrics', timeKey: 'time.agoMinutes', timeMinutes: 22, icon: 'CalendarCheck' },
  { id: 8, type: 'lab', messageKey: 'dashboard.activity.labOrdered', test: 'Thyroid Panel', name: 'Fatima Hassan', timeKey: 'time.agoMinutes', timeMinutes: 25, icon: 'TestTubes' },
]
