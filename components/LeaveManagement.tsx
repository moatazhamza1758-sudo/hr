
import React, { useState } from 'react';
import { Employee, LeaveRequest, LeaveType } from '../types';

interface LeaveManagementProps {
  employees: Employee[];
  leaves: LeaveRequest[];
  setLeaves: React.Dispatch<React.SetStateAction<LeaveRequest[]>>;
}

const LeaveManagement: React.FC<LeaveManagementProps> = ({ employees, leaves, setLeaves }) => {
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    employeeId: '',
    type: LeaveType.ANNUAL,
    startDate: '',
    endDate: '',
    reason: '',
  });

  const handleAddLeave = (e: React.FormEvent) => {
    e.preventDefault();
    const newLeave: LeaveRequest = {
      id: Math.random().toString(36).substr(2, 9),
      ...formData,
      status: 'approved', // Auto-approve for demo
    };
    setLeaves([...leaves, newLeave]);
    setShowModal(false);
    setFormData({ employeeId: '', type: LeaveType.ANNUAL, startDate: '', endDate: '', reason: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold text-slate-800">إدارة الإجازات</h3>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-indigo-600 text-white px-6 py-2 rounded-xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all flex items-center gap-2"
        >
          <i className="fa-solid fa-plus"></i>
          طلب إجازة جديد
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-right border-collapse">
          <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 text-sm">
            <tr>
              <th className="p-4">الموظف</th>
              <th className="p-4">نوع الإجازة</th>
              <th className="p-4">من تاريخ</th>
              <th className="p-4">إلى تاريخ</th>
              <th className="p-4">السبب</th>
              <th className="p-4">الحالة</th>
              <th className="p-4">إجراء</th>
            </tr>
          </thead>
          <tbody>
            {leaves.map((leave) => (
              <tr key={leave.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                <td className="p-4">
                  <div className="font-bold">{employees.find(e => e.id === leave.employeeId)?.name}</div>
                  <div className="text-[10px] text-slate-400">{employees.find(e => e.id === leave.employeeId)?.jobTitle}</div>
                </td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-lg text-xs font-bold ${
                    leave.type === LeaveType.ANNUAL ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'
                  }`}>
                    {leave.type === LeaveType.ANNUAL ? 'سنوية' : 'مرضية'}
                  </span>
                </td>
                <td className="p-4 font-semibold">{leave.startDate}</td>
                <td className="p-4 font-semibold">{leave.endDate}</td>
                <td className="p-4 text-sm text-slate-600 max-w-xs truncate">{leave.reason}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                    leave.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {leave.status}
                  </span>
                </td>
                <td className="p-4">
                  <button 
                    onClick={() => setLeaves(leaves.filter(l => l.id !== leave.id))}
                    className="text-rose-500 hover:text-rose-700 w-8 h-8 rounded-lg hover:bg-rose-50"
                  >
                    <i className="fa-solid fa-trash-can"></i>
                  </button>
                </td>
              </tr>
            ))}
            {leaves.length === 0 && (
              <tr>
                <td colSpan={7} className="p-12 text-center text-slate-400">لا يوجد سجل إجازات حالياً</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b flex justify-between items-center">
              <h4 className="text-lg font-bold">إضافة إجازة جديدة</h4>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <i className="fa-solid fa-xmark text-xl"></i>
              </button>
            </div>
            <form onSubmit={handleAddLeave} className="p-6 space-y-4 text-right">
              <div>
                <label className="block text-sm font-semibold mb-1">الموظف</label>
                <select 
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 outline-none focus:border-indigo-500 transition-colors"
                  value={formData.employeeId}
                  onChange={e => setFormData({...formData, employeeId: e.target.value})}
                >
                  <option value="">اختر الموظف...</option>
                  {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">نوع الإجازة</label>
                <select 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 outline-none focus:border-indigo-500 transition-colors"
                  value={formData.type}
                  onChange={e => setFormData({...formData, type: e.target.value as LeaveType})}
                >
                  <option value={LeaveType.ANNUAL}>إجازة سنوية</option>
                  <option value={LeaveType.SICK}>إجازة مرضية</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">من تاريخ</label>
                  <input 
                    type="date" required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 outline-none focus:border-indigo-500 transition-colors"
                    value={formData.startDate}
                    onChange={e => setFormData({...formData, startDate: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">إلى تاريخ</label>
                  <input 
                    type="date" required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 outline-none focus:border-indigo-500 transition-colors"
                    value={formData.endDate}
                    onChange={e => setFormData({...formData, endDate: e.target.value})}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">السبب</label>
                <textarea 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 outline-none focus:border-indigo-500 transition-colors"
                  rows={3}
                  value={formData.reason}
                  onChange={e => setFormData({...formData, reason: e.target.value})}
                ></textarea>
              </div>
              <button 
                type="submit"
                className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold shadow-lg hover:bg-indigo-700 transition-all mt-4"
              >
                تثبيت الإجازة
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeaveManagement;
