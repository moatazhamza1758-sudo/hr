
export enum LeaveType {
  ANNUAL = 'V',
  SICK = 'S',
}

export enum AttendanceStatus {
  PRESENT = 'A',
  LATE = 'L',
  HALF_DAY = 'H',
  ABSENT = 'X',
  UNEXCUSED = 'U',
  OFF = 'O',
  ANNUAL_LEAVE = 'V',
  SICK_LEAVE = 'S',
}

export interface Employee {
  id: string;
  name: string;
  nameEn: string;
  mobile: string;
  jobTitle: string;
  department: string;
  salary: number;
  nationality: string;
  passportNo: string;
  passportExp: string;
  eidNo: string;
  eidExp: string;
  visaStatus: 'valid' | 'expired' | 'expiring';
  visaExp: string;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  type: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface LegalCase {
  id: string;
  employeeId: string;
  incidentDate: string;
  sanctionType: string;
  description: string;
  legalReport: string;
  penaltyAmount: number;
  createdAt: string;
}

export interface FinancialRecord {
  id: string;
  employeeId: string;
  type: 'bonus' | 'deduction';
  amount: number;
  reason: string;
  date: string;
}

export interface AttendanceRecord {
  [employeeId: string]: {
    [dateKey: string]: AttendanceStatus;
  };
}
