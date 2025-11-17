
// User types
export type UserRole = 'admin' | 'department_head' | 'teacher' | 'student';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  departmentId?: string;
}

// Department types
export type DepartmentType = 'ING' | 'MASTER' | 'LICENCE';

export interface Department {
  id: string;
  name: string;
  type: DepartmentType;
  directorName: string;
  directorEmail: string;
}

// Teacher role types for PFE presentations
export type TeacherPFERole = 'supervisor' | 'reporter' | 'jury_president';

// Class types
export interface Class {
  id: string;
  name: string;
  departmentId: string;
}

// Project types
export interface Project {
  id: string;
  studentName: string;
  studentEmail: string;
  title: string;
  supervisorId: string;
  supervisorName: string;
  departmentId: string;
  classId?: string;
  juryPresidentId?: string;
  juryPresidentName?: string;
  rapporteurId?: string;
  rapporteurName?: string;
  date?: string;
  time?: string;
  room?: string;
}

// Teacher availability types
export interface TimeSlot {
  date: string;
  startTime: string;
  endTime: string;
  role?: TeacherPFERole; // Add role to the time slot
}

export interface TeacherAvailability {
  teacherId: string;
  availableSlots: TimeSlot[];
}

export interface Teacher {
  id: string;
  name: string;
  email: string;
  departmentId: string;
  supervisedProjects: number;
  roles?: TeacherPFERole[]; // New field to track which PFE roles a teacher can perform
}

// Room types
export interface Room {
  id: string;
  name: string;
  capacity: number;
  availability: TimeSlot[];
}

// Schedule types
export interface ScheduleEntry {
  projectId: string;
  date: string;
  time: string;
  room: string;
  studentName: string;
  projectTitle: string;
  supervisor: string;
  juryPresident?: string;
  rapporteur?: string;
}

// Export format for Excel
export interface ProjectExportData {
  ID_Project: string;
  'Nom étudiant': string;
  email: string;
  'titre pfe': string;
  encadrant: string;
  'president Jury': string;
  rapporteur: string;
  date: string;
  heure: string;
  salle: string;
}
