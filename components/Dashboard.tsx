
import React from 'react';
import { Employee, LeaveRequest, LegalCase } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface DashboardProps {
  employees: Employee[];
  leaves: LeaveRequest[];
  legalCases: LegalCase[];
}

const Dashboard: React.FC<DashboardProps> = ({ employees, leaves, legalCases }) => {
  const stats = [
    { label: 'إجمالي الموظفين', value: employees.length, icon: 'fa-users', color: 'bg-indigo-500', trend: '+2%' },
    { label: 'إجازات معلقة', value: leaves.filter(l => l.status === 'pending').length, icon: 'fa-clock-rotate-left', color: 'bg-amber-500', trend: '5 requests' },
    { label: 'قضايا قانونية', value: legalCases.length, icon: 'fa-scale-balanced', color: 'bg-rose-500', trend: 'Active' },
    { label: 'كتلة الرواتب', value: employees.reduce((acc, curr) => acc + curr.salary, 0).toLocaleString(), icon: 'fa-money-bill-wave', color: 'bg-emerald-500', trend: 'AED' },
  ];

  const data = [
    { name: 'الإدارة', count: employees.filter(e => e.department === 'الإدارة').length },
    { name: 'المبيعات', count: employees.filter(e => e.department === 'المبيعات').length },
    { name: 'التشغيل', count: employees.filter(e => e.department === 'التشغيل').length },
    { name: 'أخرى', count: employees.filter(e => !['الإدارة', 'المبيعات', 'التشغيل'].includes(e.department)).length },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
            <div className={`${stat.color} w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-lg`}>
              <i className={`fa-solid ${stat.icon} text-xl`}></i>
            </div>
            <div>
              <p className="text-slate-500 text-xs font-semibold uppercase">{stat.label}</p>
              <div className="flex items-baseline gap-2">
                <h3 className="text-2xl font-bold text-slate-800">{stat.value}</h3>
                <span className="text-[10px] font-bold text-emerald-500">{stat.trend}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h4 className="font-bold text-slate-800 mb-6">توزيع الموظفين حسب القسم</h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={['#6366f1', '#10b981', '#f59e0b', '#ef4444'][index % 4]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h4 className="font-bold text-slate-800 mb-4 text-center border-b pb-2">أحدث الإجازات</h4>
          <div className="space-y-4">
            {leaves.slice(0, 5).map((leave, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                <div className={`w-2 h-10 rounded-full ${leave.status === 'approved' ? 'bg-emerald-400' : 'bg-amber-400'}`}></div>
                <div className="flex-1">
                  <p className="text-sm font-bold truncate">
                    {employees.find(e => e.id === leave.employeeId)?.name || 'موظف غير معروف'}
                  </p>
                  <p className="text-[10px] text-slate-500">{leave.startDate} - {leave.endDate}</p>
                </div>
                <span className={`text-[10px] px-2 py-1 rounded-full font-bold uppercase ${
                  leave.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                }`}>
                  {leave.status}
                </span>
              </div>
            ))}
            {leaves.length === 0 && <p className="text-center text-slate-400 py-10 text-sm italic">لا توجد طلبات إجازة حالياً</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
