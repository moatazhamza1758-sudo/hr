
import React from 'react';
import { Employee, AttendanceRecord, AttendanceStatus } from '../types';
import { ATTENDANCE_KEYS, MONTHS_AR } from '../constants';
import { printElement } from '../services/printService';

interface AttendanceProps {
  employees: Employee[];
  attendance: AttendanceRecord;
  setAttendance: React.Dispatch<React.SetStateAction<AttendanceRecord>>;
  month: number;
  year: number;
  setMonth: (m: number) => void;
  setYear: (y: number) => void;
}

const Attendance: React.FC<AttendanceProps> = ({ employees, attendance, setAttendance, month, year, setMonth, setYear }) => {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const getCellClass = (empId: string, day: number) => {
    const dateKey = `${year}-${month}-${day}`;
    const status = attendance[empId]?.[dateKey];
    if (!status) return 'bg-white text-slate-300';
    return ATTENDANCE_KEYS.find(k => k.key === status)?.color || 'bg-white';
  };

  const handlePrint = () => {
    printElement('attendance-table-container', `سجل الحضور - ${MONTHS_AR[month]} ${year}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border no-print">
        <div className="flex items-center gap-4">
           <select 
            value={month} 
            onChange={e => setMonth(parseInt(e.target.value))}
            className="bg-slate-50 border rounded-lg px-4 py-2 font-bold outline-none cursor-pointer"
           >
             {MONTHS_AR.map((m, i) => <option key={i} value={i}>{m}</option>)}
           </select>
           <input 
            type="number" 
            value={year} 
            onChange={e => setYear(parseInt(e.target.value))}
            className="w-24 bg-slate-50 border rounded-lg px-4 py-2 font-bold outline-none"
           />
           <button 
             onClick={handlePrint}
             className="bg-indigo-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-sm"
           >
             <i className="fa-solid fa-print"></i>
             طباعة الكشف
           </button>
        </div>
        
        <div className="flex flex-wrap gap-2">
          {ATTENDANCE_KEYS.map((k) => (
            <div key={k.key} className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-full border text-[10px] font-bold">
               <span className={`w-3 h-3 rounded-full ${k.color.split(' ')[0]}`}></span>
               <span>{k.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden overflow-x-auto no-scrollbar" id="attendance-table-container">
        <table className="w-full text-center border-collapse min-w-[1200px]">
          <thead>
            <tr className="bg-slate-800 text-white text-[10px]">
              <th className="sticky right-0 bg-slate-800 p-2 min-w-[180px] z-20">الموظف</th>
              {daysArray.map(day => (
                <th key={day} className="p-2 border-r border-slate-700 min-w-[35px]">{day}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {employees.map((emp) => (
              <tr key={emp.id} className="border-b border-slate-50 transition-colors">
                <td className="sticky right-0 p-2 border-l shadow-xl z-10 text-right bg-white">
                  <div className="text-xs font-bold truncate max-w-[140px]">{emp.name}</div>
                </td>
                {daysArray.map(day => {
                  const dateKey = `${year}-${month}-${day}`;
                  const currentVal = attendance[emp.id]?.[dateKey] || '';
                  return (
                    <td key={day} className={`p-0 border-r relative ${getCellClass(emp.id, day)}`}>
                      <div className="w-full h-8 flex items-center justify-center text-[10px] font-bold">
                        {currentVal || '-'}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Attendance;
