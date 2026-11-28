import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  User,
  UserRole,
  Discipline,
  MonitorProfile,
  AvailabilitySlot,
  AppointmentRequest,
  ChatMessage,
  NotificationItem,
  TeacherReferral,
  RequestStatus,
  AttendanceStatus,
} from '../types';
import {
  INITIAL_USERS,
  INITIAL_DISCIPLINES,
  INITIAL_MONITOR_PROFILES,
  INITIAL_SLOTS,
  INITIAL_APPOINTMENTS,
  INITIAL_MESSAGES,
  INITIAL_NOTIFICATIONS,
  INITIAL_TEACHER_REFERRALS,
} from '../data/initialData';

export interface ActionResult {
  ok: boolean;
  error?: string;
}

interface AppContextType {
  currentUser: User | null;
  users: User[];
  disciplines: Discipline[];
  monitorProfiles: MonitorProfile[];
  slots: AvailabilitySlot[];
  appointments: AppointmentRequest[];
  messages: ChatMessage[];
  notifications: NotificationItem[];
  teacherReferrals: TeacherReferral[];
  unreadNotificationCount: number;

  // Auth Actions
  setCurrentUser: (user: User | null) => void;
  switchUser: (userId: string) => void;
  loginUser: (email: string) => ActionResult;
  registerUser: (data: {
    name: string;
    email: string;
    role: UserRole;
    grade?: string;
    phone?: string;
    bio?: string;
  }) => ActionResult & { user?: User };
  logoutUser: () => void;

  // Appointment workflow
  createAppointment: (data: {
    monitorId: string;
    disciplineId: string;
    topic: string;
    description: string;
    slotId?: string;
    requestedDate: string;
    startTime: string;
    endTime: string;
    location: string;
  }) => AppointmentRequest;
  updateAppointmentStatus: (
    id: string,
    status: RequestStatus,
    reasonOrNotes?: string
  ) => void;
  markAttendance: (id: string, attendance: AttendanceStatus, notes?: string) => void;

  // Availability Slots
  addSlot: (slotData: Omit<AvailabilitySlot, 'id' | 'isBooked'>) => ActionResult;
  deleteSlot: (slotId: string) => void;
  toggleSlotActive: (slotId: string) => void;

  // Monitor profile
  updateMonitorProfile: (userId: string, data: Partial<MonitorProfile>) => void;

  // Chat
  sendMessage: (receiverId: string, text: string, requestId?: string) => void;

  // Notifications
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;

  // Teacher referrals
  createTeacherReferral: (data: {
    studentName: string;
    studentGrade: string;
    discipline: string;
    topic: string;
    notes: string;
  }) => void;

  // Admin actions
  approveMonitor: (userId: string) => void;
  addDiscipline: (data: Omit<Discipline, 'id' | 'activeMonitorsCount'>) => ActionResult;
  toggleUserStatus: (userId: string) => void;
  adminCreateUser: (data: {
    name: string;
    email: string;
    role: UserRole;
    grade?: string;
    disciplines?: string[];
  }) => ActionResult & { user?: User };
  updateUser: (userId: string, data: Partial<User>) => ActionResult;
  deleteUser: (userId: string) => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY = 'nexo_platform_state_v2';

const formatNow = () => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_users`);
      return saved ? JSON.parse(saved) : INITIAL_USERS;
    } catch {
      return INITIAL_USERS;
    }
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const savedId = localStorage.getItem(`${STORAGE_KEY}_current_user_id`);
      if (savedId) {
        const found = users.find(u => u.id === savedId);
        if (found && found.status !== 'suspended') return found;
      }
    } catch {
      // fallback
    }
    return users.find(u => u.id === 'user_student_1') || users[0];
  });

  const [rawDisciplines, setRawDisciplines] = useState<Discipline[]>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_disciplines`);
      return saved ? JSON.parse(saved) : INITIAL_DISCIPLINES;
    } catch {
      return INITIAL_DISCIPLINES;
    }
  });

  const [monitorProfiles, setMonitorProfiles] = useState<MonitorProfile[]>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_monitor_profiles`);
      return saved ? JSON.parse(saved) : INITIAL_MONITOR_PROFILES;
    } catch {
      return INITIAL_MONITOR_PROFILES;
    }
  });

  const [slots, setSlots] = useState<AvailabilitySlot[]>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_slots`);
      return saved ? JSON.parse(saved) : INITIAL_SLOTS;
    } catch {
      return INITIAL_SLOTS;
    }
  });

  const [appointments, setAppointments] = useState<AppointmentRequest[]>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_appointments`);
      return saved ? JSON.parse(saved) : INITIAL_APPOINTMENTS;
    } catch {
      return INITIAL_APPOINTMENTS;
    }
  });

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_messages`);
      return saved ? JSON.parse(saved) : INITIAL_MESSAGES;
    } catch {
      return INITIAL_MESSAGES;
    }
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_notifications`);
      return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
    } catch {
      return INITIAL_NOTIFICATIONS;
    }
  });

  const [teacherReferrals, setTeacherReferrals] = useState<TeacherReferral[]>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_referrals`);
      return saved ? JSON.parse(saved) : INITIAL_TEACHER_REFERRALS;
    } catch {
      return INITIAL_TEACHER_REFERRALS;
    }
  });

  // Dynamically compute activeMonitorsCount per discipline from real users + monitorProfiles
  const disciplines = useMemo<Discipline[]>(() => {
    const activeMonitorIds = new Set(
      users
        .filter(u => u.role === 'monitor' && u.status === 'active')
        .map(u => u.id)
    );
    return rawDisciplines.map(d => {
      const count = monitorProfiles.filter(
        p =>
          p.isApproved &&
          activeMonitorIds.has(p.userId) &&
          p.disciplines.includes(d.name)
      ).length;
      return { ...d, activeMonitorsCount: count };
    });
  }, [rawDisciplines, monitorProfiles, users]);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_KEY}_users`, JSON.stringify(users));
      localStorage.setItem(`${STORAGE_KEY}_disciplines`, JSON.stringify(rawDisciplines));
      localStorage.setItem(`${STORAGE_KEY}_monitor_profiles`, JSON.stringify(monitorProfiles));
      localStorage.setItem(`${STORAGE_KEY}_slots`, JSON.stringify(slots));
      localStorage.setItem(`${STORAGE_KEY}_appointments`, JSON.stringify(appointments));
      localStorage.setItem(`${STORAGE_KEY}_messages`, JSON.stringify(messages));
      localStorage.setItem(`${STORAGE_KEY}_notifications`, JSON.stringify(notifications));
      localStorage.setItem(`${STORAGE_KEY}_referrals`, JSON.stringify(teacherReferrals));
      if (currentUser) {
        localStorage.setItem(`${STORAGE_KEY}_current_user_id`, currentUser.id);
      } else {
        localStorage.removeItem(`${STORAGE_KEY}_current_user_id`);
      }
    } catch {
      // Storage errors handled silently
    }
  }, [
    users,
    currentUser,
    rawDisciplines,
    monitorProfiles,
    slots,
    appointments,
    messages,
    notifications,
    teacherReferrals,
  ]);

  const switchUser = (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (user && user.status !== 'suspended') {
      setCurrentUser(user);
    }
  };

  const loginUser = (email: string): ActionResult => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      return { ok: false, error: 'Informe seu e-mail institucional.' };
    }

    const existing = users.find(u => u.email.toLowerCase() === cleanEmail);
    if (!existing) {
      return {
        ok: false,
        error: 'E-mail não cadastrado. Utilize a aba Cadastrar ou um dos acessos rápidos abaixo.',
      };
    }

    if (existing.status === 'suspended') {
      return {
        ok: false,
        error: 'Esta conta está suspensa pela coordenação. Procure a administração escolar.',
      };
    }

    setCurrentUser(existing);
    return { ok: true };
  };

  const registerUser = (data: {
    name: string;
    email: string;
    role: UserRole;
    grade?: string;
    phone?: string;
    bio?: string;
  }): ActionResult & { user?: User } => {
    const cleanEmail = data.email.trim().toLowerCase();
    const duplicate = users.find(u => u.email.toLowerCase() === cleanEmail);
    if (duplicate) {
      return {
        ok: false,
        error: 'Já existe uma conta cadastrada com este e-mail institucional.',
      };
    }

    const newUser: User = {
      id: `user_${Date.now()}`,
      name: data.name.trim(),
      email: cleanEmail,
      role: data.role,
      grade:
        data.grade?.trim() ||
        (data.role === 'student'
          ? '1º Ano - Ensino Médio'
          : data.role === 'teacher'
          ? 'Corpo Docente'
          : '3º Ano - Ensino Médio'),
      phone: data.phone || '(11) 99000-0000',
      status: data.role === 'monitor' ? 'pending_approval' : 'active',
      bio: data.bio?.trim() || '',
      joinedDate: new Date().toISOString().split('T')[0],
    };

    setUsers(prev => [newUser, ...prev]);

    if (data.role === 'monitor') {
      const newProfile: MonitorProfile = {
        userId: newUser.id,
        disciplines: [rawDisciplines[0]?.name || 'Matemática'],
        specificTopics: ['Conteúdos gerais'],
        bio: data.bio?.trim() || 'Novo monitor aguardando aprovação pedagógica.',
        totalSessionsCompleted: 0,
        ratingAverage: 5.0,
        ratingCount: 0,
        availableDays: ['Quarta-feira'],
        classroom: 'Sala de Monitoria 101',
        isApproved: false,
      };
      setMonitorProfiles(prev => [...prev, newProfile]);
    }

    setCurrentUser(newUser);
    return { ok: true, user: newUser };
  };

  const logoutUser = () => {
    setCurrentUser(null);
  };

  const createAppointment = (data: {
    monitorId: string;
    disciplineId: string;
    topic: string;
    description: string;
    slotId?: string;
    requestedDate: string;
    startTime: string;
    endTime: string;
    location: string;
  }): AppointmentRequest => {
    if (!currentUser) {
      throw new Error('Usuário não autenticado.');
    }

    // RN03 & RN05: Check slot availability before booking
    if (data.slotId) {
      const targetSlot = slots.find(s => s.id === data.slotId);
      if (!targetSlot || !targetSlot.active || targetSlot.isBooked) {
        throw new Error('Este horário não está mais disponível. Selecione outro horário.');
      }
    }

    const monitor = users.find(u => u.id === data.monitorId);
    const discipline = disciplines.find(d => d.id === data.disciplineId);
    const dateStr = formatNow();

    const newReq: AppointmentRequest = {
      id: `req_${Date.now()}`,
      studentId: currentUser.id,
      studentName: currentUser.name,
      studentGrade: currentUser.grade || 'Ensino Médio',
      monitorId: data.monitorId,
      monitorName: monitor ? monitor.name : 'Monitor',
      disciplineId: data.disciplineId,
      disciplineName: discipline ? discipline.name : 'Disciplina',
      topic: data.topic,
      description: data.description,
      slotId: data.slotId,
      requestedDate: data.requestedDate,
      startTime: data.startTime,
      endTime: data.endTime,
      location: data.location,
      status: 'pending',
      attendanceStatus: 'pending',
      createdAt: dateStr,
      updatedAt: dateStr,
    };

    setAppointments(prev => [newReq, ...prev]);

    if (data.slotId) {
      setSlots(prev =>
        prev.map(s => (s.id === data.slotId ? { ...s, isBooked: true } : s))
      );
    }

    const newNotif: NotificationItem = {
      id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      userId: data.monitorId,
      title: 'Nova Solicitação de Monitoria',
      message: `${currentUser.name} solicitou atendimento em ${discipline?.name || 'sua disciplina'} (${data.requestedDate} às ${data.startTime}).`,
      type: 'request_created',
      relatedRequestId: newReq.id,
      read: false,
      createdAt: dateStr,
    };
    setNotifications(prev => [newNotif, ...prev]);

    return newReq;
  };

  // Pure top-level state transitions (no side-effect setters inside state updaters)
  const updateAppointmentStatus = (
    id: string,
    status: RequestStatus,
    reasonOrNotes?: string
  ) => {
    const targetApp = appointments.find(a => a.id === id);
    if (!targetApp) return;

    const dateStr = formatNow();

    setAppointments(prev =>
      prev.map(app =>
        app.id === id
          ? {
              ...app,
              status,
              rejectionReason: status === 'rejected' ? reasonOrNotes : app.rejectionReason,
              completionNotes: status === 'completed' ? reasonOrNotes : app.completionNotes,
              updatedAt: dateStr,
            }
          : app
      )
    );

    // Free weekly slot on rejection, cancellation, or completion
    if (
      (status === 'rejected' || status === 'cancelled' || status === 'completed') &&
      targetApp.slotId
    ) {
      setSlots(prev =>
        prev.map(s => (s.id === targetApp.slotId ? { ...s, isBooked: false } : s))
      );
    }

    // Increment monitor session counter when transitioning to completed
    if (status === 'completed' && targetApp.status !== 'completed') {
      setMonitorProfiles(prev =>
        prev.map(p =>
          p.userId === targetApp.monitorId
            ? { ...p, totalSessionsCompleted: p.totalSessionsCompleted + 1 }
            : p
        )
      );
    }

    // Determine recipient & notification content
    let recipientId = targetApp.studentId;
    let notifTitle = 'Status do Atendimento Atualizado';
    let notifMsg = `Sua solicitação de monitoria com ${targetApp.monitorName} foi atualizada.`;
    let notifType: NotificationItem['type'] = 'request_confirmed';

    if (status === 'confirmed') {
      notifTitle = 'Atendimento Confirmado!';
      notifMsg = `${targetApp.monitorName} confirmou seu atendimento de ${targetApp.disciplineName} para ${targetApp.requestedDate} às ${targetApp.startTime}.`;
      notifType = 'request_confirmed';
    } else if (status === 'rejected') {
      notifTitle = 'Solicitação Não Aceita';
      notifMsg = `${targetApp.monitorName} não pôde aceitar o horário. Motivo: ${reasonOrNotes || 'Indisponibilidade de horário'}.`;
      notifType = 'request_rejected';
    } else if (status === 'cancelled') {
      // Notify whichever party did not initiate the cancellation
      const cancelledByMonitor = currentUser?.id === targetApp.monitorId;
      recipientId = cancelledByMonitor ? targetApp.studentId : targetApp.monitorId;
      notifTitle = 'Atendimento Cancelado';
      notifMsg = cancelledByMonitor
        ? `${targetApp.monitorName} precisou cancelar a sessão de ${targetApp.disciplineName} em ${targetApp.requestedDate}.`
        : `${targetApp.studentName} cancelou o atendimento de ${targetApp.disciplineName} em ${targetApp.requestedDate}.`;
      notifType = 'request_cancelled';
    } else if (status === 'completed') {
      notifTitle = 'Monitoria Concluída';
      notifMsg = `Seu atendimento de ${targetApp.disciplineName} foi registrado como concluído.`;
      notifType = 'session_completed';
    }

    const newNotif: NotificationItem = {
      id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      userId: recipientId,
      title: notifTitle,
      message: notifMsg,
      type: notifType,
      relatedRequestId: targetApp.id,
      read: false,
      createdAt: dateStr,
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const markAttendance = (id: string, attendance: AttendanceStatus, notes?: string) => {
    const targetApp = appointments.find(a => a.id === id);
    if (!targetApp) return;

    const dateStr = formatNow();
    const resolvedNotes =
      notes?.trim() ||
      (attendance === 'absent'
        ? 'Estudante ausente sem aviso prévio.'
        : 'Atendimento realizado com sucesso.');

    setAppointments(prev =>
      prev.map(app =>
        app.id === id
          ? {
              ...app,
              status: 'completed',
              attendanceStatus: attendance,
              completionNotes: resolvedNotes,
              updatedAt: dateStr,
            }
          : app
      )
    );

    // Free recurring weekly slot after completion
    if (targetApp.slotId) {
      setSlots(prev =>
        prev.map(s => (s.id === targetApp.slotId ? { ...s, isBooked: false } : s))
      );
    }

    // Increment monitor counter when completing a session for the first time
    if (targetApp.status !== 'completed') {
      setMonitorProfiles(prev =>
        prev.map(p =>
          p.userId === targetApp.monitorId
            ? { ...p, totalSessionsCompleted: p.totalSessionsCompleted + 1 }
            : p
        )
      );
    }

    const newNotif: NotificationItem = {
      id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      userId: targetApp.studentId,
      title: 'Monitoria Concluída',
      message:
        attendance === 'present'
          ? `Seu atendimento de ${targetApp.disciplineName} com ${targetApp.monitorName} foi concluído.`
          : `Seu atendimento de ${targetApp.disciplineName} em ${targetApp.requestedDate} foi marcado como ausência.`,
      type: 'session_completed',
      relatedRequestId: targetApp.id,
      read: false,
      createdAt: dateStr,
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const addSlot = (slotData: Omit<AvailabilitySlot, 'id' | 'isBooked'>): ActionResult => {
    if (slotData.startTime >= slotData.endTime) {
      return { ok: false, error: 'O horário de término deve ser após o horário de início.' };
    }

    const hasConflict = slots.some(
      s =>
        s.monitorId === slotData.monitorId &&
        s.dayOfWeek === slotData.dayOfWeek &&
        slotData.startTime < s.endTime &&
        slotData.endTime > s.startTime
    );

    if (hasConflict) {
      return {
        ok: false,
        error: `Já existe um horário cadastrado na ${slotData.dayOfWeek} que conflita com ${slotData.startTime}–${slotData.endTime}.`,
      };
    }

    const newSlot: AvailabilitySlot = {
      ...slotData,
      id: `slot_${Date.now()}`,
      isBooked: false,
    };
    setSlots(prev => [...prev, newSlot]);
    return { ok: true };
  };

  const deleteSlot = (slotId: string) => {
    const slot = slots.find(s => s.id === slotId);
    if (slot?.isBooked) return;
    setSlots(prev => prev.filter(s => s.id !== slotId));
  };

  const toggleSlotActive = (slotId: string) => {
    const slot = slots.find(s => s.id === slotId);
    if (slot?.isBooked) return;
    setSlots(prev =>
      prev.map(s => (s.id === slotId ? { ...s, active: !s.active } : s))
    );
  };

  const updateMonitorProfile = (userId: string, data: Partial<MonitorProfile>) => {
    setMonitorProfiles(prev =>
      prev.map(p => (p.userId === userId ? { ...p, ...data } : p))
    );
  };

  const sendMessage = (receiverId: string, text: string, requestId?: string) => {
    if (!currentUser || !text.trim()) return;

    const newMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      requestId,
      senderId: currentUser.id,
      receiverId,
      text: text.trim(),
      timestamp: formatNow(),
      read: false,
    };

    setMessages(prev => [...prev, newMsg]);
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsAsRead = () => {
    if (!currentUser) return;
    setNotifications(prev =>
      prev.map(n => (n.userId === currentUser.id ? { ...n, read: true } : n))
    );
  };

  const createTeacherReferral = (data: {
    studentName: string;
    studentGrade: string;
    discipline: string;
    topic: string;
    notes: string;
  }) => {
    if (!currentUser) return;
    const dateStr = new Date().toISOString().split('T')[0];

    const newRef: TeacherReferral = {
      id: `ref_${Date.now()}`,
      teacherId: currentUser.id,
      teacherName: currentUser.name,
      studentName: data.studentName,
      studentGrade: data.studentGrade,
      discipline: data.discipline,
      topic: data.topic,
      notes: data.notes,
      date: dateStr,
      status: 'pending',
    };

    setTeacherReferrals(prev => [newRef, ...prev]);
  };

  const approveMonitor = (userId: string) => {
    setUsers(prev =>
      prev.map(u => (u.id === userId ? { ...u, status: 'active' } : u))
    );
    setMonitorProfiles(prev =>
      prev.map(p => (p.userId === userId ? { ...p, isApproved: true } : p))
    );
  };

  const addDiscipline = (
    data: Omit<Discipline, 'id' | 'activeMonitorsCount'>
  ): ActionResult => {
    const cleanName = data.name.trim();
    const exists = rawDisciplines.some(
      d => d.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (exists) {
      return { ok: false, error: 'Esta disciplina já está cadastrada.' };
    }

    const newDisc: Discipline = {
      ...data,
      name: cleanName,
      id: `disc_${Date.now()}`,
      activeMonitorsCount: 0,
    };
    setRawDisciplines(prev => [...prev, newDisc]);
    return { ok: true };
  };

  const toggleUserStatus = (userId: string) => {
    if (currentUser?.id === userId) return;
    setUsers(prev =>
      prev.map(u => {
        if (u.id !== userId) return u;
        return {
          ...u,
          status: u.status === 'active' ? 'suspended' : 'active',
        };
      })
    );
  };

  const adminCreateUser = (data: {
    name: string;
    email: string;
    role: UserRole;
    grade?: string;
    disciplines?: string[];
  }): ActionResult & { user?: User } => {
    const cleanEmail = data.email.trim().toLowerCase();
    if (users.some(u => u.email.toLowerCase() === cleanEmail)) {
      return { ok: false, error: 'Já existe um usuário cadastrado com este e-mail.' };
    }

    const newUser: User = {
      id: `user_${Date.now()}`,
      name: data.name.trim(),
      email: cleanEmail,
      role: data.role,
      grade:
        data.grade?.trim() ||
        (data.role === 'teacher' ? 'Corpo Docente' : '2º Ano - Ensino Médio'),
      status: 'active',
      joinedDate: new Date().toISOString().split('T')[0],
    };
    setUsers(prev => [newUser, ...prev]);

    if (data.role === 'monitor') {
      setMonitorProfiles(prev => [
        ...prev,
        {
          userId: newUser.id,
          disciplines:
            data.disciplines && data.disciplines.length > 0
              ? data.disciplines
              : [rawDisciplines[0]?.name || 'Matemática'],
          specificTopics: ['Revisão Geral', 'Resolução de Exercícios'],
          bio: 'Monitor credenciado pela coordenação.',
          totalSessionsCompleted: 0,
          ratingAverage: 5.0,
          ratingCount: 0,
          availableDays: ['Terça-feira', 'Quinta-feira'],
          classroom: 'Sala de Estudos 101',
          isApproved: true,
        },
      ]);
    }
    return { ok: true, user: newUser };
  };

  const updateUser = (userId: string, data: Partial<User>): ActionResult => {
    if (data.email) {
      const cleanEmail = data.email.trim().toLowerCase();
      const conflict = users.some(
        u => u.id !== userId && u.email.toLowerCase() === cleanEmail
      );
      if (conflict) {
        return { ok: false, error: 'Este e-mail já está em uso por outro usuário.' };
      }
    }

    setUsers(prev =>
      prev.map(u =>
        u.id === userId
          ? {
              ...u,
              ...data,
              email: data.email ? data.email.trim().toLowerCase() : u.email,
            }
          : u
      )
    );

    if (data.role === 'monitor') {
      const hasProfile = monitorProfiles.some(p => p.userId === userId);
      if (!hasProfile) {
        setMonitorProfiles(prev => [
          ...prev,
          {
            userId,
            disciplines: [rawDisciplines[0]?.name || 'Matemática'],
            specificTopics: ['Revisão Geral'],
            bio: 'Monitor credenciado pela coordenação.',
            totalSessionsCompleted: 0,
            ratingAverage: 5.0,
            ratingCount: 0,
            availableDays: ['Terça-feira'],
            classroom: 'Sala de Estudos 101',
            isApproved: true,
          },
        ]);
      }
    }

    if (currentUser?.id === userId) {
      setCurrentUser(prev => (prev ? { ...prev, ...data } : prev));
    }

    return { ok: true };
  };

  const deleteUser = (userId: string) => {
    if (currentUser?.id === userId) return;
    setUsers(prev => prev.filter(u => u.id !== userId));
    setMonitorProfiles(prev => prev.filter(p => p.userId !== userId));
    setSlots(prev => prev.filter(s => s.monitorId !== userId));
  };

  const resetDemoData = () => {
    localStorage.removeItem(`${STORAGE_KEY}_users`);
    localStorage.removeItem(`${STORAGE_KEY}_disciplines`);
    localStorage.removeItem(`${STORAGE_KEY}_monitor_profiles`);
    localStorage.removeItem(`${STORAGE_KEY}_slots`);
    localStorage.removeItem(`${STORAGE_KEY}_appointments`);
    localStorage.removeItem(`${STORAGE_KEY}_messages`);
    localStorage.removeItem(`${STORAGE_KEY}_notifications`);
    localStorage.removeItem(`${STORAGE_KEY}_referrals`);
    localStorage.removeItem(`${STORAGE_KEY}_current_user_id`);

    setUsers(INITIAL_USERS);
    setRawDisciplines(INITIAL_DISCIPLINES);
    setMonitorProfiles(INITIAL_MONITOR_PROFILES);
    setSlots(INITIAL_SLOTS);
    setAppointments(INITIAL_APPOINTMENTS);
    setMessages(INITIAL_MESSAGES);
    setNotifications(INITIAL_NOTIFICATIONS);
    setTeacherReferrals(INITIAL_TEACHER_REFERRALS);
    setCurrentUser(INITIAL_USERS[0]);
  };

  const unreadNotificationCount = currentUser
    ? notifications.filter(n => n.userId === currentUser.id && !n.read).length
    : 0;

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        disciplines,
        monitorProfiles,
        slots,
        appointments,
        messages,
        notifications,
        teacherReferrals,
        unreadNotificationCount,
        setCurrentUser,
        switchUser,
        loginUser,
        registerUser,
        logoutUser,
        createAppointment,
        updateAppointmentStatus,
        markAttendance,
        addSlot,
        deleteSlot,
        toggleSlotActive,
        updateMonitorProfile,
        sendMessage,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        createTeacherReferral,
        approveMonitor,
        addDiscipline,
        toggleUserStatus,
        adminCreateUser,
        updateUser,
        deleteUser,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
