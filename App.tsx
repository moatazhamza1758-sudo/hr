
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Employee, 
  LeaveRequest, 
  LegalCase, 
  AttendanceRecord, 
  FinancialRecord, 
  LeaveType, 
  AttendanceStatus 
} from './types';
import { INITIAL_EMPLOYEES, MONTHS_AR } from './constants';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import HRManagement from './components/HRManagement';
import Attendance from './components/Attendance';
import LeaveManagement from './components/LeaveManagement';
import LegalAffairs from './components/LegalAffairs';
import Payroll from './components/Payroll';

const App: React.FC = () => {
  const [activeSection, setActiveSection] = useState('dashboard');
  
  // State Initialization
  const [employees, setEmployees] = useState<Employee[]>(() => {
    const saved = localStorage.getItem('hr_employees');
    const parsed = saved ? JSON.parse(saved) : [];
    return parsed.length >= INITIAL_EMPLOYEES.length ? parsed : INITIAL_EMPLOYEES;
  });

  const [leaves, setLeaves] = useState<LeaveRequest[]>(() => {
    const saved = localStorage.getItem('hr_leaves');
    if (saved) return JSON.parse(saved);
    return [{
      id: 'L1',
      employeeId: '4',
      type: LeaveType.ANNUAL,
      startDate: `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-05`,
      endDate: `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-10`,
      reason: 'إجازة سنوية لزيارة العائلة',
      status: 'approved'
    }];
  });

  const [legalCases, setLegalCases] = useState<LegalCase[]>(() => {
    const saved = localStorage.getItem('hr_legal');
    if (saved) return JSON.parse(saved);
    return [{
      id: 'LEG1',
      employeeId: '5',
      incidentDate: `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-02`,
      sanctionType: 'خصم من الراتب',
      description: 'إتلاف معدات العمل بسبب الإهمال',
      legalReport: 'بناءً على التحقيق الإداري رقم 12، تبين إهمال الموظف في اتباع إجراءات السلامة مما أدى لتضرر الرافعة. تقرر خصم 500 درهم.',
      penaltyAmount: 500,
      createdAt: new Date().toISOString()
    }];
  });

  const [financials, setFinancials] = useState<FinancialRecord[]>(() => {
    const saved = localStorage.getItem('hr_financials');
    if (saved) return JSON.parse(saved);
    const currM = String(new Date().getMonth() + 1).padStart(2, '0');
    const currY = new Date().getFullYear();
    return [
      { id: 'F1', employeeId: '2', type: 'bonus', amount: 1000, reason: 'مكافأة تحقيق تارجت المبيعات', date: `${currY}-${currM}-28` },
      { id: 'F2', employeeId: '5', type: 'deduction', amount: 500, reason: 'خصم قانوني - إتلاف معدات', date: `${currY}-${currM}-02` }
    ];
  });

  const [attendance, setAttendance] = useState<AttendanceRecord>(() => {
    const saved = localStorage.getItem('hr_attendance');
    if (saved) return JSON.parse(saved);
    
    const seed: AttendanceRecord = {};
    const year = new Date().getFullYear();
    const month = new Date().getMonth();
    
    INITIAL_EMPLOYEES.forEach(emp => {
      seed[emp.id] = {};
      for (let d = 1; d <= 20; d++) {
        const key = `${year}-${month}-${d}`;
        const rand = Math.random();
        if (rand < 0.8) seed[emp.id][key] = AttendanceStatus.PRESENT;
        else if (rand < 0.9) seed[emp.id][key] = AttendanceStatus.LATE;
        else if (rand < 0.95) seed[emp.id][key] = AttendanceStatus.ABSENT;
        else seed[emp.id][key] = AttendanceStatus.HALF_DAY;
        
        const dateObj = new Date(year, month, d);
        if (dateObj.getDay() === 0) seed[emp.id][key] = AttendanceStatus.OFF;
      }
    });
    return seed;
  });

  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  const syncAttendanceFromLeaves = useCallback(() => {
    const newAttendance = { ...attendance };
    let changed = false;

    leaves.filter(l => l.status === 'approved').forEach(leave => {
      const start = new Date(leave.startDate);
      const end = new Date(leave.endDate);
      const empId = leave.employeeId;
      if (!newAttendance[empId]) newAttendance[empId] = {};

      let current = new Date(start);
      while (current <= end) {
        const dateKey = `${current.getFullYear()}-${current.getMonth()}-${current.getDate()}`;
        const leaveStatus = leave.type === LeaveType.ANNUAL ? AttendanceStatus.ANNUAL_LEAVE : AttendanceStatus.SICK_LEAVE;
        if (newAttendance[empId][dateKey] !== leaveStatus) {
          newAttendance[empId][dateKey] = leaveStatus;
          changed = true;
        }
        current.setDate(current.getDate() + 1);
      }
    });

    if (changed) setAttendance(newAttendance);
  }, [leaves, attendance]);

  useEffect(() => {
    localStorage.setItem('hr_employees', JSON.stringify(employees));
    localStorage.setItem('hr_leaves', JSON.stringify(leaves));
    localStorage.setItem('hr_legal', JSON.stringify(legalCases));
    localStorage.setItem('hr_attendance', JSON.stringify(attendance));
    localStorage.setItem('hr_financials', JSON.stringify(financials));
  }, [employees, leaves, legalCases, attendance, financials]);

  useEffect(() => {
    syncAttendanceFromLeaves();
  }, [leaves]);

  const renderContent = () => {
    switch (activeSection) {
      case 'dashboard': return <Dashboard employees={employees} leaves={leaves} legalCases={legalCases} />;
      case 'hr': return <HRManagement employees={employees} setEmployees={setEmployees} />;
      case 'attendance': return <Attendance employees={employees} attendance={attendance} setAttendance={setAttendance} month={currentMonth} year={currentYear} setMonth={setCurrentMonth} setYear={setCurrentYear} />;
      case 'leaves': return <LeaveManagement employees={employees} leaves={leaves} setLeaves={setLeaves} />;
      case 'legal': return <LegalAffairs employees={employees} legalCases={legalCases} setLegalCases={setLegalCases} setFinancials={setFinancials} />;
      case 'payroll': return <Payroll employees={employees} attendance={attendance} financials={financials} month={currentMonth} year={currentYear} />;
      default: return <Dashboard employees={employees} leaves={leaves} legalCases={legalCases} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 main-app-container">
      <div className="no-print">
        <Sidebar activeSection={activeSection} setActiveSection={setActiveSection} />
      </div>
      <main className="flex-1 p-4 md:p-8 app-content-area">
        <header className="flex justify-between items-center mb-8 no-print">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">HR Pro Global</h1>
            <p className="text-slate-500 text-sm">نظام إدارة الموارد البشرية الذكي</p>
          </div>
          <div className="flex items-center gap-4">
             <div className="bg-white p-2 rounded-full shadow-sm cursor-pointer hover:bg-slate-50 transition-colors">
                <i className="fa-solid fa-bell text-slate-400"></i>
             </div>
             <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full shadow-sm border">
                <span className="text-sm font-semibold">المدير العام</span>
                <div className="w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center text-white text-xs">AD</div>
             </div>
          </div>
        </header>
        <div className="printable-section-wrapper">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
