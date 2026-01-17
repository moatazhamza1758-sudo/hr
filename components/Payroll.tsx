
import React, { useState } from 'react';
import { Employee, AttendanceRecord, FinancialRecord, AttendanceStatus } from '../types';
import { MONTHS_AR } from '../constants';
import { printElement } from '../services/printService';

interface PayrollProps {
  employees: Employee[];
  attendance: AttendanceRecord;
  financials: FinancialRecord[];
  month: number;
  year: number;
}

const Payroll: React.FC<PayrollProps> = ({ employees, attendance, financials, month, year }) => {
  const LATE_PENALTY = 25;
  const [selectedPayslip, setSelectedPayslip] = useState<any>(null);

  const calculateNet = (emp: Employee) => {
    const dailyRate = emp.salary / 30;
    const empAttendance = attendance[emp.id] || {};
    let absentD = 0, unexcusedD = 0, lateD = 0, halfDayD = 0;
    let lateC = 0, absentC = 0, unexcusedC = 0, halfDayC = 0;

    Object.entries(empAttendance).forEach(([dateKey, status]) => {
      const [y, m] = dateKey.split('-');
      if (parseInt(y) === year && parseInt(m) === month) {
        if (status === AttendanceStatus.ABSENT) { absentD += dailyRate; absentC++; }
        else if (status === AttendanceStatus.UNEXCUSED) { unexcusedD += dailyRate; unexcusedC++; }
        else if (status === AttendanceStatus.LATE) { lateD += LATE_PENALTY; lateC++; }
        else if (status === AttendanceStatus.HALF_DAY) { halfDayD += (dailyRate / 2); halfDayC++; }
      }
    });

    const monthlyFin = financials.filter(f => {
      const fDate = new Date(f.date);
      return emp.id === f.employeeId && fDate.getFullYear() === year && fDate.getMonth() === month;
    });

    const totalB = monthlyFin.filter(f => f.type === 'bonus').reduce((a, b) => a + b.amount, 0);
    const totalD = monthlyFin.filter(f => f.type === 'deduction').reduce((a, b) => a + b.amount, 0);

    const netAmount = emp.salary - (absentD + unexcusedD + lateD + halfDayD) + totalB - totalD;

    return {
      basic: emp.salary,
      totalAttD: absentD + unexcusedD + lateD + halfDayD,
      extraBonus: totalB,
      extraDeduct: totalD,
      net: netAmount,
      counts: { lateC, absentC, unexcusedC, halfDayC },
      details: { monthlyFin }
    };
  };

  // بيانات الرواتب لكامل الموظفين
  const payrollData = employees.map(emp => ({
    emp,
    calc: calculateNet(emp)
  }));

  // حساب المجاميع الكلية للكشف العام
  const totalNetSum = payrollData.reduce((acc, curr) => acc + curr.calc.net, 0);
  const totalBasicSum = payrollData.reduce((acc, curr) => acc + curr.calc.basic, 0);
  const totalBonusSum = payrollData.reduce((acc, curr) => acc + curr.calc.extraBonus, 0);
  const totalDeductSum = payrollData.reduce((acc, curr) => acc + (curr.calc.totalAttD + curr.calc.extraDeduct), 0);

  const handlePrintPayroll = () => {
    printElement('payroll-table-content', `كشف الرواتب العام - ${MONTHS_AR[month]} ${year}`);
  };

  const handlePrintPayslip = () => {
    if (selectedPayslip) {
      printElement('payslip-content-area', `قسيمة راتب - ${selectedPayslip.emp.name}`);
    }
  };

  return (
    <div className="space-y-6 page-enter">
      <div className="flex justify-between items-center no-print">
        <div>
           <h3 className="text-xl font-bold text-slate-800">الرواتب والمستحقات</h3>
           <p className="text-slate-500 text-sm">إدارة صرف الرواتب لشهر {MONTHS_AR[month]} {year}</p>
        </div>
        <button 
          onClick={handlePrintPayroll}
          className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:bg-emerald-700 transition-all flex items-center gap-2"
        >
          <i className="fa-solid fa-print"></i>
          طباعة الكشف العام
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden" id="payroll-table-content">
        <table className="w-full text-right border-collapse">
          <thead className="bg-slate-900 text-white text-xs">
            <tr>
              <th className="p-4">الموظف</th>
              <th className="p-4">الراتب الأساسي</th>
              <th className="p-4">خصم الدوام</th>
              <th className="p-4">مكافآت</th>
              <th className="p-4">خصومات أخرى</th>
              <th className="p-4 bg-indigo-600">صافي المستحق</th>
              <th className="p-4 no-print text-center">الإجراء</th>
            </tr>
          </thead>
          <tbody>
            {payrollData.map(({ emp, calc }) => (
              <tr key={emp.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                <td className="p-4">
                  <div className="font-bold text-slate-800">{emp.name}</div>
                  <div className="text-[10px] text-slate-400">{emp.jobTitle}</div>
                </td>
                <td className="p-4">{calc.basic.toLocaleString()}</td>
                <td className="p-4 text-rose-500 font-semibold">{calc.totalAttD > 0 ? `-${calc.totalAttD.toFixed(0)}` : '0'}</td>
                <td className="p-4 text-emerald-500 font-semibold">+{calc.extraBonus}</td>
                <td className="p-4 text-rose-600">-{calc.extraDeduct}</td>
                <td className="p-4 font-black bg-indigo-50/30 text-indigo-900">{calc.net.toLocaleString()} AED</td>
                <td className="p-4 no-print text-center">
                  <button 
                    onClick={() => setSelectedPayslip({ emp, calc })}
                    className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                    title="عرض قسيمة الراتب"
                  >
                    <i className="fa-solid fa-file-invoice"></i>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-slate-100 border-t-2 border-slate-900">
            <tr className="font-black text-slate-900">
              <td className="p-4 text-lg">المجموع الكلي</td>
              <td className="p-4">{totalBasicSum.toLocaleString()}</td>
              <td className="p-4 text-rose-600">-{totalDeductSum.toFixed(0)}</td>
              <td className="p-4 text-emerald-600">+{totalBonusSum.toLocaleString()}</td>
              <td className="p-4"></td>
              <td className="p-4 text-xl bg-indigo-600 text-white shadow-inner">
                {totalNetSum.toLocaleString()} AED
              </td>
              <td className="p-4 no-print"></td>
            </tr>
          </tfoot>
        </table>
      </div>

      {selectedPayslip && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4" onClick={() => setSelectedPayslip(null)}>
          <div className="bg-white rounded-[2rem] w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 bg-slate-900 text-white flex justify-between items-center no-print shrink-0">
              <h4 className="font-bold text-sm">معاينة قسيمة الراتب الفردية</h4>
              <div className="flex gap-2">
                <button onClick={handlePrintPayslip} className="bg-white text-slate-900 px-4 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-indigo-50 transition-colors">
                  <i className="fa-solid fa-print"></i>
                  طباعة القسيمة
                </button>
                <button onClick={() => setSelectedPayslip(null)} className="w-10 h-10 rounded-full hover:bg-white/10 transition-colors">
                  <i className="fa-solid fa-xmark"></i>
                </button>
              </div>
            </div>
            
            <div className="p-10 space-y-6 bg-white overflow-y-auto no-scrollbar" id="payslip-content-area">
               <div className="flex justify-between items-start border-b-2 border-slate-900 pb-4">
                  <div className="text-right">
                    <h2 className="text-xl font-black uppercase tracking-tight">قسيمة راتب شهرية</h2>
                    <p className="text-indigo-600 font-bold">{MONTHS_AR[month]} - {year}</p>
                  </div>
                  <div className="text-xl font-black italic text-slate-900">HR PRO GLOBAL</div>
               </div>
               
               <div className="grid grid-cols-2 gap-4 bg-slate-50 p-6 rounded-2xl text-sm border">
                  <div><span className="text-slate-400">الاسم:</span> <span className="font-bold">{selectedPayslip.emp.name}</span></div>
                  <div><span className="text-slate-400">الوظيفة:</span> <span className="font-bold">{selectedPayslip.emp.jobTitle}</span></div>
                  <div><span className="text-slate-400">الرقم الوظيفي:</span> <span className="font-bold">{selectedPayslip.emp.id}</span></div>
                  <div><span className="text-slate-400">القسم:</span> <span className="font-bold">{selectedPayslip.emp.department}</span></div>
               </div>

               <div className="space-y-4">
                  <div className="flex justify-between p-3 border-b text-slate-700">
                    <span>الراتب الأساسي</span>
                    <span className="font-bold">{selectedPayslip.calc.basic.toLocaleString()} AED</span>
                  </div>
                  <div className="flex justify-between p-3 border-b text-rose-600">
                    <span>إجمالي الخصومات (الدوام والمخالفات)</span>
                    <span className="font-bold">-{ (selectedPayslip.calc.totalAttD + selectedPayslip.calc.extraDeduct).toFixed(0) }</span>
                  </div>
                  <div className="flex justify-between p-3 border-b text-emerald-600">
                    <span>إجمالي المكافآت والحوافز</span>
                    <span className="font-bold">+{selectedPayslip.calc.extraBonus}</span>
                  </div>
                  <div className="flex justify-between p-6 bg-slate-900 text-white rounded-2xl mt-8 shadow-xl">
                    <span className="text-lg font-bold">صافي الراتب المستحق</span>
                    <span className="text-2xl font-black">{selectedPayslip.calc.net.toLocaleString()} AED</span>
                  </div>
               </div>

               <div className="mt-12 pt-12 border-t grid grid-cols-2 gap-10 text-center opacity-70">
                  <div className="space-y-4">
                     <div className="border-b border-slate-900 h-10 w-32 mx-auto"></div>
                     <p className="text-[10px] font-bold">توقيع المحاسب</p>
                  </div>
                  <div className="space-y-4">
                     <div className="border-b border-slate-900 h-10 w-32 mx-auto"></div>
                     <p className="text-[10px] font-bold">توقيع الموظف</p>
                  </div>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Payroll;
