export interface LeaveRecord {
  id: string;
  type: string;
  startDate: string;
  endDate: string;
  status: 'approved' | 'pending' | 'rejected';
}

export type Tab = 'home' | 'history' | 'schedule' | 'profile' | 'leave';

export interface AttendanceRecord {
  id: string;
  date: string;
  dayOfWeek: string;
  checkIn: string;
  checkOut: string;
  totalHours: string;
  month: string;
  day: string;
}

export interface LeaveRequest {
  id: string;
  type: string;
  date: string;
  status: 'approved' | 'pending' | 'rejected';
}

export interface UserProfile {
  id: string;
  pin: string;
  name: string;
  role: string;
  department: string;
  avatar_url: string;
  monthly_hours: number;
  punctuality: number;
}
