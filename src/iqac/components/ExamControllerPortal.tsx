import React from 'react';
import { ArrowLeft, CalendarCheck, ClipboardList, FileCheck, GraduationCap } from 'lucide-react';
import { useIQAC } from '../context/IQACContext';
import { PageHeader, StatStrip } from './SharedUI';

export const ExamControllerPortal: React.FC = () => {
  const { setPortalMode, setActiveModule } = useIQAC();

  const examSessions = [
    { code: 'EXM-26-ODD', program: 'B.Tech All Branches (Sem III, V, VII)', papers: 184, evaluated: '96.4%', resultDate: '2026-12-19', status: 'Moderation Active' },
    { code: 'EXM-26-MBA', program: 'MBA & Management Studies (Sem I, III)', papers: 42, evaluated: '100%', resultDate: '2026-12-12', status: 'Ready to Publish' },
    { code: 'EXM-26-MSC', program: 'M.Sc Biotechnology & Sciences', papers: 36, evaluated: '91.2%', resultDate: '2026-12-22', status: 'Valuation Ongoing' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Examination Controller Dashboard"
        subtitle="Kaaryan Labs University ERP — Assessment governance, question paper moderation, result publication, and OBE exam integration."
        actions={
          <button
            type="button"
            onClick={() => {
              setPortalMode('iqac');
              setActiveModule('dashboard');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to IQAC Dashboard</span>
          </button>
        }
      />

      <StatStrip
        items={[
          { label: 'Active Exam Sessions', value: '12', meta: 'Odd Semester 2026-27' },
          { label: 'Scripts Evaluated', value: '48,920', meta: '95.8% digital evaluation', accent: true },
          { label: 'CO-Tagged Papers', value: '100%', meta: 'Synced with IQAC OBE Engine' },
          { label: 'Result SLA', value: '14 Days', meta: 'Zero delayed declarations' },
        ]}
      />

      <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Current Examination & IQAC OBE Sync Status
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Direct assessment data feeds automatically into IQAC Course Outcome & NAAC Criterion II metrics.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setPortalMode('iqac');
              setActiveModule('co-assessment');
            }}
            className="text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
          >
            Open CO Attainment in IQAC
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-semibold text-slate-500">
                <th className="py-3 px-6">Session Code</th>
                <th className="py-3 px-4">Program Cohort</th>
                <th className="py-3 px-4 text-right">Question Papers</th>
                <th className="py-3 px-4 text-right">Evaluation</th>
                <th className="py-3 px-4">Target Result Date</th>
                <th className="py-3 px-6">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {examSessions.map((s) => (
                <tr key={s.code} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-6 font-mono font-semibold text-slate-900">{s.code}</td>
                  <td className="py-3.5 px-4 text-slate-800 font-medium">{s.program}</td>
                  <td className="py-3.5 px-4 text-right tabular-nums text-slate-700">{s.papers}</td>
                  <td className="py-3.5 px-4 text-right tabular-nums font-semibold text-blue-700">{s.evaluated}</td>
                  <td className="py-3.5 px-4 font-mono text-slate-600">{s.resultDate}</td>
                  <td className="py-3.5 px-6 font-medium text-emerald-700">{s.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { icon: ClipboardList, title: 'Bloom’s Taxonomy Audit', desc: 'All Odd Sem papers audited for L3–L6 cognitive rigor.' },
          { icon: FileCheck, title: 'Digital Answer Moderation', desc: 'Double-valuation threshold active for variance > 15%.' },
          { icon: CalendarCheck, title: 'Revaluation & Grievance', desc: '100% online transcript & script verification portal.' },
          { icon: GraduationCap, title: 'NAD / ABC Credit Sync', desc: '98.4% student credits pushed to Academic Bank of Credits.' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="bg-white border border-slate-200/90 rounded-xl p-5">
              <Icon className="w-5 h-5 text-blue-600 mb-3" />
              <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">{item.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
