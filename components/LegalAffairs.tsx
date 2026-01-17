
import React, { useState } from 'react';
import { Employee, LegalCase, FinancialRecord } from '../types';
import { generateLegalReport } from '../services/gemini';
import { printElement } from '../services/printService';

interface LegalAffairsProps {
  employees: Employee[];
  legalCases: LegalCase[];
  setLegalCases: React.Dispatch<React.SetStateAction<LegalCase[]>>;
  setFinancials: React.Dispatch<React.SetStateAction<FinancialRecord[]>>;
}

const LegalAffairs: React.FC<LegalAffairsProps> = ({ employees, legalCases, setLegalCases, setFinancials }) => {
  const [showModal, setShowModal] = useState(false);
  const [loadingAI, setLoadingAI] = useState(false);
  const [formData, setFormData] = useState({
    employeeId: '',
    incidentDate: new Date().toISOString().split('T')[0],
    sanctionType: 'إنذار خطي',
    description: '',
    penaltyAmount: 0,
  });

  const handleAddLegal = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingAI(true);
    
    const emp = employees.find(ev => ev.id === formData.employeeId);
    const aiReport = await generateLegalReport(emp?.name || 'موظف', formData.description, formData.sanctionType);

    const newCase: LegalCase = {
      id: Math.random().toString(36).substr(2, 9),
      ...formData,
      legalReport: aiReport || 'تقرير تلقائي',
      createdAt: new Date().toISOString(),
    };

    setLegalCases([newCase, ...legalCases]);

    if (formData.penaltyAmount > 0) {
      const newFin: FinancialRecord = {
        id: Math.random().toString(36).substr(2, 9),
        employeeId: formData.employeeId,
        type: 'deduction',
        amount: formData.penaltyAmount,
        reason: `خصم قانوني: ${formData.sanctionType}`,
        date: formData.incidentDate,
      };
      setFinancials(prev => [...prev, newFin]);
    }

    setLoadingAI(false);
    setShowModal(false);
    setFormData({ employeeId: '', incidentDate: new Date().toISOString().split('T')[0], sanctionType: 'إنذار خطي', description: '', penaltyAmount: 0 });
  };

  const [viewReport, setViewReport] = useState<LegalCase | null>(null);

  const handlePrint = () => {
    if (viewReport) {
      printElement('legal-report-content', `تقرير قانوني - ${employees.find(e => e.id === viewReport.employeeId)?.name}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center no-print">
        <div>
          <h3 className="text-xl font-bold text-slate-800">الشؤون القانونية</h3>
          <p className="text-slate-500 text-sm">إدارة المخالفات والتقارير القانونية الذكية</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-slate-800 text-white px-6 py-2 rounded-xl font-bold shadow-lg hover:bg-slate-900 transition-all flex items-center gap-2"
        >
          <i className="fa-solid fa-gavel"></i>
          إضافة مخالفة / عقوبة
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden" id="legal-table-print">
        <table className="w-full text-right border-collapse">
          <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 text-sm">
            <tr>
              <th className="p-4">الموظف</th>
              <th className="p-4">تاريخ الواقعة</th>
              <th className="p-4">نوع العقوبة</th>
              <th className="p-4">المبلغ المخصوم</th>
              <th className="p-4 no-print text-center">التقرير القانوني</th>
              <th className="p-4 no-print text-center">إجراء</th>
            </tr>
          </thead>
          <tbody>
            {legalCases.map((cs) => (
              <tr key={cs.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                <td className="p-4">
                  <div className="font-bold text-slate-800">{employees.find(e => e.id === cs.employeeId)?.name}</div>
                </td>
                <td className="p-4 font-semibold text-slate-600">{cs.incidentDate}</td>
                <td className="p-4 text-xs font-bold">{cs.sanctionType}</td>
                <td className="p-4 font-bold text-rose-600">{cs.penaltyAmount > 0 ? `${cs.penaltyAmount} AED` : '-'}</td>
                <td className="p-4 no-print text-center">
                   <button 
                    onClick={() => setViewReport(cs)}
                    className="flex items-center justify-center gap-2 bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white px-3 py-1.5 rounded-lg font-bold text-xs transition-all mx-auto"
                   >
                     <i className="fa-solid fa-file-contract"></i>
                     عرض التقرير
                   </button>
                </td>
                <td className="p-4 no-print text-center">
                  <button 
                    onClick={() => setLegalCases(legalCases.filter(l => l.id !== cs.id))}
                    className="text-slate-300 hover:text-rose-500 p-2"
                  >
                    <i className="fa-solid fa-trash-can"></i>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="p-6 bg-slate-800 text-white flex justify-between items-center">
              <h4 className="text-lg font-bold">تسجيل واقعة قانونية</h4>
              <button onClick={() => setShowModal(false)} className="text-slate-400">
                <i className="fa-solid fa-xmark text-xl"></i>
              </button>
            </div>
            <form onSubmit={handleAddLegal} className="p-6 space-y-4 text-right">
              <select required className="w-full bg-slate-50 border rounded-xl px-4 py-2 outline-none" value={formData.employeeId} onChange={e => setFormData({...formData, employeeId: e.target.value})}>
                <option value="">اختر الموظف...</option>
                {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.name}</option>)}
              </select>
              <input type="date" required className="w-full bg-slate-50 border rounded-xl px-4 py-2 outline-none" value={formData.incidentDate} onChange={e => setFormData({...formData, incidentDate: e.target.value})} />
              <textarea required rows={4} className="w-full bg-slate-50 border rounded-xl px-4 py-2 outline-none" placeholder="شرح تفصيلي للواقعة..." value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}></textarea>
              <button type="submit" disabled={loadingAI} className="w-full bg-slate-800 text-white py-3 rounded-xl font-bold hover:bg-slate-900 transition-all">
                {loadingAI ? 'جاري توليد التقرير الذكي...' : 'حفظ وتوليد التقرير'}
              </button>
            </form>
          </div>
        </div>
      )}

      {viewReport && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-md z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-[1.5rem] w-full max-w-4xl shadow-2xl h-[90vh] flex flex-col overflow-hidden">
             <div className="p-6 border-b flex justify-between items-center bg-slate-900 text-white shrink-0">
                <h4 className="font-bold">معاينة التقرير النهائي</h4>
                <div className="flex gap-3">
                   <button 
                    onClick={handlePrint} 
                    className="bg-white text-slate-900 px-6 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-50 transition-colors shadow-lg"
                   >
                     <i className="fa-solid fa-print"></i>
                     تأكيد الطباعة
                   </button>
                   <button onClick={() => setViewReport(null)} className="bg-white/10 w-10 h-10 rounded-xl flex items-center justify-center">
                     <i className="fa-solid fa-xmark"></i>
                   </button>
                </div>
             </div>
             <div className="flex-1 p-10 overflow-y-auto bg-slate-100">
                <div className="bg-white p-12 border shadow-sm mx-auto max-w-3xl min-h-[1000px]" id="legal-report-content">
                   <div className="flex justify-between items-center border-b-4 border-slate-900 pb-4 mb-8">
                      <div className="text-right">
                        <h1 className="text-2xl font-black">قرار إداري رقم {viewReport.id.toUpperCase()}</h1>
                        <p className="text-xs font-bold text-slate-500 uppercase">Official HR Decision Report</p>
                      </div>
                      <div className="text-xl font-black italic">HR PRO GLOBAL</div>
                   </div>
                   
                   <div className="grid grid-cols-2 gap-8 mb-10 text-sm">
                      <div className="space-y-2">
                        <p className="border-b pb-1"><strong>اسم الموظف:</strong> {employees.find(e => e.id === viewReport.employeeId)?.name}</p>
                        <p className="border-b pb-1"><strong>الرقم الوظيفي:</strong> {viewReport.employeeId}</p>
                      </div>
                      <div className="text-left space-y-2">
                        <p className="border-b pb-1"><strong>تاريخ الواقعة:</strong> {viewReport.incidentDate}</p>
                        <p className="border-b pb-1"><strong>نوع العقوبة:</strong> <span className="text-rose-600 font-bold">{viewReport.sanctionType}</span></p>
                      </div>
                   </div>

                   <div className="whitespace-pre-line leading-relaxed text-slate-800 text-justify border p-6 rounded-xl bg-slate-50/50 mb-12">
                      {viewReport.legalReport}
                   </div>

                   <div className="mt-20 flex justify-between px-10">
                      <div className="text-center">
                         <div className="border-b border-black w-40 h-10 mb-2"></div>
                         <p className="text-xs font-bold uppercase">مدير الموارد البشرية</p>
                      </div>
                      <div className="text-center">
                         <div className="border-b border-black w-40 h-10 mb-2"></div>
                         <p className="text-xs font-bold uppercase">توقيع الموظف بالعلم</p>
                      </div>
                   </div>
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LegalAffairs;
