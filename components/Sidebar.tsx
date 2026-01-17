
import React from 'react';

interface SidebarProps {
  activeSection: string;
  setActiveSection: (section: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeSection, setActiveSection }) => {
  const menuItems = [
    { id: 'dashboard', icon: 'fa-chart-pie', label: 'لوحة التحكم', labelEn: 'Dashboard' },
    { id: 'hr', icon: 'fa-users', label: 'الموظفين', labelEn: 'HR Management' },
    { id: 'attendance', icon: 'fa-calendar-check', label: 'الحضور والانصراف', labelEn: 'Attendance' },
    { id: 'leaves', icon: 'fa-plane-departure', label: 'الإجازات', labelEn: 'Leaves' },
    { id: 'legal', icon: 'fa-scale-balanced', label: 'الشؤون القانونية', labelEn: 'Legal Affairs' },
    { id: 'payroll', icon: 'fa-file-invoice-dollar', label: 'الرواتب', labelEn: 'Payroll' },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col h-screen sticky top-0">
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
          <i className="fa-solid fa-globe text-white text-xl"></i>
        </div>
        <div>
          <h2 className="text-white font-bold leading-none">V68 PRO</h2>
          <span className="text-[10px] text-indigo-400 font-bold tracking-widest uppercase">Smart HR</span>
        </div>
      </div>

      <nav className="flex-1 py-4 overflow-y-auto no-scrollbar">
        <div className="px-4 mb-2">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Main Menu</span>
        </div>
        <ul className="space-y-1">
          {menuItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center gap-3 px-6 py-3 transition-all duration-200 border-r-4 ${
                  activeSection === item.id
                    ? 'bg-slate-800 text-indigo-400 border-indigo-500'
                    : 'border-transparent hover:bg-slate-800/50 hover:text-slate-100'
                }`}
              >
                <i className={`fa-solid ${item.icon} w-5 text-lg`}></i>
                <div className="text-right">
                  <div className="text-sm font-semibold">{item.label}</div>
                  <div className="text-[10px] opacity-60 leading-none">{item.labelEn}</div>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 mt-auto border-t border-slate-800">
        <button className="w-full flex items-center gap-3 px-4 py-2 text-rose-400 hover:bg-rose-900/20 rounded-lg transition-colors">
          <i className="fa-solid fa-power-off"></i>
          <span className="font-semibold text-sm">تسجيل الخروج</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
