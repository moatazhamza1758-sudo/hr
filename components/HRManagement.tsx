
import React, { useState } from 'react';
import { Employee } from '../types';

interface HRManagementProps {
  employees: Employee[];
  setEmployees: React.Dispatch<React.SetStateAction<Employee[]>>;
}

const HRManagement: React.FC<HRManagementProps> = ({ employees, setEmployees }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState<Partial<Employee>>({
    name: '',
    nameEn: '',
    jobTitle: '',
    department: 'التشغيل',
    salary: 0,
    mobile: '',
    nationality: '',
    passportNo: '',
    passportExp: '',
    eidNo: '',
    eidExp: '',
    visaStatus: 'valid',
    visaExp: ''
  });

  const handleEditClick = (emp: Employee) => {
    setEditingId(emp.id);
    setFormData({ ...emp });
    setShowModal(true);
  };

  const handleAddNewClick = () => {
    setEditingId(null);
    setFormData({ 
      name: '', nameEn: '', jobTitle: '', department: 'التشغيل', salary: 0, mobile: '',
      nationality: '', passportNo: '', passportExp: '', eidNo: '', eidExp: '', visaStatus: 'valid', visaExp: ''
    });
    setShowModal(true);
  };

  const handlePrintList = () => {
    window.print();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingId) {
      setEmployees(employees.map(emp => 
        emp.id === editingId ? { ...emp, ...formData } as Employee : emp
      ));
    } else {
      const newEmp: Employee = {
        id: Math.random().toString(36).substr(2, 9),
        name: formData.name || '',
        nameEn: formData.nameEn || '',
        jobTitle: formData.jobTitle || '',
        department: formData.department || '',
        salary: Number(formData.salary) || 0,
        mobile: formData.mobile || '',
        nationality: formData.nationality || '',
        passportNo: formData.passportNo || '',
        passportExp: formData.passportExp || '',
        eidNo: formData.eidNo || '',
        eidExp: formData.eidExp || '',
        visaStatus: formData.visaStatus as any || 'valid',
        visaExp: formData.visaExp || ''
      };
      setEmployees([...employees, newEmp]);
    }
    
    setShowModal(false);
    setEditingId(null);
  };

  const filtered = employees.filter(e => 
    e.name.includes(searchTerm) || 
    e.nameEn.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.jobTitle.includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 no-print">
        <div className="relative w-full md:w-96">
          <i className="fa-solid fa-magnifying-glass absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
          <input 
            type="text"
            placeholder="بحث عن موظف..."
            className="w-full bg-white border border-slate-200 rounded-2xl px-12 py-3 outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 transition-all shadow-sm"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <button 
            onClick={handlePrintList}
            className="bg-slate-100 text-slate-700 px-6 py-3 rounded-2xl font-bold border border-slate-200 hover:bg-slate-200 transition-all flex items-center gap-2"
          >
            <i className="fa-solid fa-print"></i>
            طباعة القائمة
          </button>
          <button 
            onClick={handleAddNewClick}
            className="flex-1 md:flex-none bg-indigo-600 text-white px-8 py-3 rounded-2xl font-bold shadow-lg hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
          >
            <i className="fa-solid fa-user-plus"></i>
            تسجيل موظف جديد
          </button>
        </div>
      </div>

      <div className="print-only hidden p-8 text-center border-b mb-8">
        <h2 className="text-2xl font-bold">كشف الموظفين العام</h2>
        <p className="text-slate-500">سجل القوى العاملة - {new Date().toLocaleDateString('ar-AE')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((emp) => (
          <div key={emp.id} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-xl hover:shadow-indigo-100/50 transition-all group printable-content">
            <div className="flex justify-between items-start mb-6">
              <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-500 transition-colors">
                <i className="fa-solid fa-user text-3xl"></i>
              </div>
              <div className="flex gap-2 no-print">
                <button 
                  onClick={() => handleEditClick(emp)}
                  className="w-8 h-8 rounded-lg bg-slate-50 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                >
                  <i className="fa-solid fa-pen text-xs"></i>
                </button>
                <button 
                  onClick={() => setEmployees(employees.filter(e => e.id !== emp.id))}
                  className="w-8 h-8 rounded-lg bg-slate-50 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                >
                  <i className="fa-solid fa-trash text-xs"></i>
                </button>
              </div>
            </div>
            
            <h4 className="text-lg font-bold text-slate-800">{emp.name}</h4>
            <p className="text-xs text-slate-400 font-bold mb-4">{emp.nameEn}</p>
            
            <div className="space-y-2 mb-6 text-sm">
              <div className="flex items-center gap-3">
                <i className="fa-solid fa-briefcase w-4 text-slate-300"></i>
                <span className="text-slate-600 font-semibold">{emp.jobTitle}</span>
              </div>
              <div className="flex items-center gap-3">
                <i className="fa-solid fa-id-card w-4 text-slate-300"></i>
                <span className="text-slate-600 text-xs">EID: {emp.eidNo || 'N/A'}</span>
              </div>
              <div className="flex items-center gap-3">
                <i className="fa-solid fa-passport w-4 text-slate-300"></i>
                <span className="text-slate-600 text-xs">Passport: {emp.passportNo || 'N/A'}</span>
              </div>
            </div>

            <div className="pt-4 border-t flex justify-between items-center">
              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase">Basic Salary</p>
                <p className="font-bold text-indigo-600">{emp.salary.toLocaleString()} AED</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                emp.visaStatus === 'valid' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'
              }`}>
                {emp.visaStatus} Visa
              </span>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4 modal-overlay-bg no-print">
          <div className="bg-white rounded-[2rem] w-full max-w-4xl shadow-2xl animate-in fade-in zoom-in duration-300 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b flex justify-between items-center bg-slate-900 text-white no-print">
              <div>
                <h4 className="text-xl font-bold">{editingId ? 'تعديل بيانات الموظف' : 'تسجيل موظف جديد'}</h4>
                <p className="text-xs text-slate-400">يرجى إدخال كافة بيانات الموظف والوثائق الرسمية</p>
              </div>
              <button onClick={() => { setShowModal(false); setEditingId(null); }} className="bg-white/10 w-10 h-10 rounded-full hover:bg-white/20 transition-colors">
                <i className="fa-solid fa-xmark text-lg"></i>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-6 text-right overflow-y-auto no-scrollbar">
              <div className="space-y-4">
                <h5 className="font-bold text-indigo-600 border-r-4 border-indigo-600 pr-3">البيانات الشخصية والوظيفية</h5>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1">الاسم بالعربي</label>
                    <input type="text" required className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">Name in English</label>
                    <input type="text" required className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2" value={formData.nameEn} onChange={e => setFormData({...formData, nameEn: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">الجنسية</label>
                    <input type="text" required className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2" value={formData.nationality} onChange={e => setFormData({...formData, nationality: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">المسمى الوظيفي</label>
                    <input type="text" required className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2" value={formData.jobTitle} onChange={e => setFormData({...formData, jobTitle: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">القسم</label>
                    <select className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2" value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})}>
                      <option value="الإدارة">الإدارة</option>
                      <option value="المبيعات">المبيعات</option>
                      <option value="التشغيل">التشغيل</option>
                      <option value="المخازن">المخازن</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">الراتب الأساسي</label>
                    <input type="number" required className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2" value={formData.salary} onChange={e => setFormData({...formData, salary: parseFloat(e.target.value)})} />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h5 className="font-bold text-indigo-600 border-r-4 border-indigo-600 pr-3">وثائق الهوية والإقامة</h5>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1">رقم الهوية الإماراتية</label>
                    <input type="text" placeholder="784-0000-0000000-0" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2" value={formData.eidNo} onChange={e => setFormData({...formData, eidNo: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">تاريخ انتهاء الهوية</label>
                    <input type="date" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2" value={formData.eidExp} onChange={e => setFormData({...formData, eidExp: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">رقم جواز السفر</label>
                    <input type="text" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2" value={formData.passportNo} onChange={e => setFormData({...formData, passportNo: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">انتهاء جواز السفر</label>
                    <input type="date" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2" value={formData.passportExp} onChange={e => setFormData({...formData, passportExp: e.target.value})} />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h5 className="font-bold text-indigo-600 border-r-4 border-indigo-600 pr-3">بيانات التأشيرة والتواصل</h5>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1">حالة التأشيرة</label>
                    <select className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2" value={formData.visaStatus} onChange={e => setFormData({...formData, visaStatus: e.target.value as any})}>
                      <option value="valid">سارية (Valid)</option>
                      <option value="expiring">شارفت على الانتهاء</option>
                      <option value="expired">منتهية (Expired)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">تاريخ انتهاء الإقامة</label>
                    <input type="date" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2" value={formData.visaExp} onChange={e => setFormData({...formData, visaExp: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">رقم التواصل</label>
                    <input type="text" required className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2" value={formData.mobile} onChange={e => setFormData({...formData, mobile: e.target.value})} />
                  </div>
                </div>
              </div>

              <div className="pt-6 flex gap-3 no-print">
                <button type="submit" className="flex-1 bg-indigo-600 text-white py-4 rounded-2xl font-bold shadow-xl shadow-indigo-200 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2">
                  <i className="fa-solid fa-check-double"></i>
                  {editingId ? 'حفظ التعديلات' : 'إتمام تسجيل الموظف وحفظ البيانات'}
                </button>
                <button type="button" onClick={() => { setShowModal(false); setEditingId(null); }} className="px-8 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all">
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default HRManagement;
