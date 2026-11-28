export type UserRole = 'student' | 'monitor' | 'teacher' | 'admin';

export type RequestStatus = 'pending' | 'confirmed' | 'rejected' | 'cancelled' | 'completed';

export type AttendanceStatus = 'pending' | 'present' | 'absent';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  grade?: string; // e.g. "3º Ano - Ensino Médio", "2º Ano - Técnico em Informática"
  phone?: string;
  status: 'active' | 'pending_approval' | 'suspended';
  bio?: string;
  joinedDate: string;
}

export interface Discipline {
  id: string;
  name: string;
  category: 'Exatas' | 'Humanas' | 'Biológicas' | 'Linguagens';
  icon: string;
  demandPercentage?: number; // Based on NEXUS field study (e.g. 83.3% for Exatas)
  description: string;
  activeMonitorsCount: number;
}

export interface AvailabilitySlot {
  id: string;
  monitorId: string;
  dayOfWeek: 'Segunda-feira' | 'Terça-feira' | 'Quarta-feira' | 'Quinta-feira' | 'Sexta-feira' | 'Sábado';
  startTime: string; // e.g. "14:00"
  endTime: string;   // e.g. "15:00"
  location: string;  // e.g. "Sala de Estudos 204", "Laboratório de Ciências", "Biblioteca - Mesa 4", "Online (Google Meet institucional)"
  isBooked: boolean;
  active: boolean;
}

export interface MonitorProfile {
  userId: string;
  disciplines: string[]; // Discipline names or IDs
  specificTopics: string[]; // e.g. ["Trigonometria", "Funções Exponenciais", "Cálculo I"]
  bio: string;
  totalSessionsCompleted: number;
  ratingAverage: number;
  ratingCount: number;
  availableDays: string[];
  classroom: string; // Sala preferencial
  isApproved: boolean;
}

export interface AppointmentRequest {
  id: string;
  studentId: string;
  studentName: string;
  studentGrade: string;
  monitorId: string;
  monitorName: string;
  disciplineId: string;
  disciplineName: string;
  topic: string;
  description: string; // Detalhe da dúvida ou dificuldade
  slotId?: string;
  requestedDate: string; // YYYY-MM-DD
  startTime: string;
  endTime: string;
  location: string;
  status: RequestStatus;
  attendanceStatus: AttendanceStatus;
  rejectionReason?: string;
  completionNotes?: string;
  teacherReferredBy?: string; // Nome do professor que indicou, se houver
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  requestId?: string;
  senderId: string;
  receiverId: string;
  text: string;
  timestamp: string;
  read: boolean;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'request_created' | 'request_confirmed' | 'request_rejected' | 'request_cancelled' | 'session_completed' | 'reminder' | 'teacher_referral';
  relatedRequestId?: string;
  read: boolean;
  createdAt: string;
}

export interface TeacherReferral {
  id: string;
  teacherId: string;
  teacherName: string;
  studentName: string;
  studentGrade: string;
  discipline: string;
  topic: string;
  notes: string;
  date: string;
  status: 'pending' | 'connected';
}
