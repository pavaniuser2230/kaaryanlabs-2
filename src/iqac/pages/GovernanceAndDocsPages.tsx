import React, { useMemo, useState } from 'react';
import { Bar, Line } from 'react-chartjs-2';
import {
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Plus,
  Search,
  ShieldCheck,
} from 'lucide-react';
import '../utils/chartSetup';
import { CHART_PALETTE, baseCartesianOptions } from '../utils/chartSetup';
import { useIQAC } from '../context/IQACContext';
import {
  EmptyState,
  ExportButton,
  Modal,
  PageHeader,
  PrimaryButton,
  ProgressBar,
  StatStrip,
} from '../components/SharedUI';
import { exportToCSV, exportToJSON, getStatusColorClass } from '../utils/exportUtils';
import type { DocumentItem, IQACMeeting, IQACSettingsState } from '../types';

/* ============================================================================
 * 19. MEETING MANAGEMENT
 * ========================================================================== */
export const MeetingsView: React.FC<{ onScheduleMeeting: () => void }> = ({
  onScheduleMeeting,
}) => {
  const { meetings, showToast } = useIQAC();
  const [selected, setSelected] = useState<IQACMeeting | null>(meetings[0] ?? null);

  return (
    <div className="space-y-6">
      <PageHeader
        title="IQAC Meeting Management"
        subtitle="Convene quarterly statutory IQAC meetings, circulate formal agendas, record quorum attendance, and publish Minutes of Meeting (MoM)."
        actions={
          <>
            <ExportButton
              onClick={() => {
                exportToCSV(
                  meetings.map((m) => ({
                    RefNo: m.meetingNo,
                    Title: m.title,
                    Date: m.date,
                    Time: m.time,
                    Venue: m.venue,
                    Chair: m.chairperson,
                    Attendees: m.attendeesCount,
                    Status: m.status,
                  })),
                  'IQAC_Meetings_Register.csv'
                );
                showToast('Meetings register exported');
              }}
            />
            <PrimaryButton onClick={onScheduleMeeting}>
              <Plus className="w-3.5 h-3.5" />
              <span>Schedule Meeting</span>
            </PrimaryButton>
          </>
        }
      />

      <StatStrip
        items={[
          { label: 'Meetings Convened (AY)', value: meetings.length, meta: 'Statutory quarterly & special' },
          { label: 'Upcoming Sessions', value: meetings.filter((m) => m.status === 'Upcoming').length, meta: 'Next: Dec 15, 2026', accent: true },
          { label: 'Published MoM Packs', value: meetings.filter((m) => m.status === 'Minutes Published').length, meta: 'Uploaded to university portal' },
          { label: 'Average Quorum', value: '94%', meta: 'Includes external NAAC advisor' },
        ]}
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-6 space-y-3">
          {meetings.map((m) => {
            const active = selected?.id === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelected(m)}
                className={`w-full text-left p-5 rounded-xl border transition-all cursor-pointer ${
                  active
                    ? 'bg-blue-50/40 border-blue-400 shadow-[0_2px_8px_rgba(37,99,235,0.08)]'
                    : 'bg-white border-slate-200/90 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-semibold text-blue-600">{m.meetingNo}</span>
                  <span className={getStatusColorClass(m.status)}>{m.status}</span>
                </div>
                <h3 className="text-sm font-semibold text-slate-900 mt-1.5 leading-snug">
                  {m.title}
                </h3>
                <p className="text-xs text-slate-500 mt-2">
                  {m.date} · {m.time} · {m.venue}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Chair: {m.chairperson} · {m.attendeesCount} members · {m.agendaItems.length} agenda items
                </p>
              </button>
            );
          })}
        </div>

        <div className="xl:col-span-6 bg-white border border-slate-200/90 rounded-xl p-6">
          {selected ? (
            <div className="space-y-5">
              <div className="pb-4 border-b border-slate-100">
                <p className="text-xs font-mono font-semibold text-blue-600">
                  {selected.meetingNo} · {selected.date}
                </p>
                <h2 className="text-lg font-bold text-slate-900 mt-1">{selected.title}</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Venue: {selected.venue} · Chair: {selected.chairperson}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-slate-900 mb-2.5">
                  Formal Meeting Agenda
                </h3>
                <ol className="space-y-2 text-xs text-slate-700 list-decimal pl-4">
                  {selected.agendaItems.map((ag, i) => (
                    <li key={i} className="leading-relaxed">
                      {ag}
                    </li>
                  ))}
                </ol>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <h3 className="text-xs font-semibold text-slate-900 mb-2.5">
                  Key Resolutions & Notes
                </h3>
                <ul className="space-y-2 text-xs text-slate-700">
                  {selected.keyResolutions.map((res, i) => (
                    <li key={i} className="leading-relaxed pl-3 border-l border-blue-300">
                      {res}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    exportToJSON(selected, `${selected.id}_Minutes.json`);
                    showToast(`Downloaded MoM dossier for ${selected.meetingNo}`);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download MoM Pack</span>
                </button>
              </div>
            </div>
          ) : (
            <EmptyState
              title="Select a meeting"
              description="Choose an IQAC meeting on the left to inspect its agenda and published resolutions."
            />
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 20. ACTION TAKEN REPORTS (ATR)
 * ========================================================================== */
export const ATRView: React.FC = () => {
  const { atrItems, addATRItem, updateATRStatus, showToast } = useIQAC();
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const [meetingRef, setMeetingRef] = useState('IQAC / 2026-27 / Q4');
  const [resolution, setResolution] = useState('');
  const [officer, setOfficer] = useState('');
  const [department, setDepartment] = useState('');
  const [targetDate, setTargetDate] = useState('2027-01-30');
  const [actionTaken, setActionTaken] = useState('');

  const filtered = useMemo(
    () =>
      statusFilter === 'All'
        ? atrItems
        : atrItems.filter((a) => a.status === statusFilter),
    [atrItems, statusFilter]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolution.trim()) return;
    addATRItem({
      meetingRef,
      resolution: resolution.trim(),
      responsibleOfficer: officer.trim() || 'HOD / Coordinator',
      department: department.trim() || 'Academic Affairs',
      targetDate,
      completion: 25,
      actionTaken: actionTaken.trim() || 'Implementation initiated following IQAC directive.',
      status: 'In Progress',
    });
    setResolution('');
    setOfficer('');
    setDepartment('');
    setActionTaken('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Action Taken Reports (ATR)"
        subtitle="Track compliance and closure evidence against every statutory IQAC meeting resolution and peer audit recommendation."
        actions={
          <>
            <ExportButton
              onClick={() => {
                exportToCSV(
                  atrItems.map((a) => ({
                    ID: a.id,
                    MeetingRef: a.meetingRef,
                    Resolution: a.resolution,
                    Officer: a.responsibleOfficer,
                    Department: a.department,
                    TargetDate: a.targetDate,
                    Completion: `${a.completion}%`,
                    Status: a.status,
                  })),
                  'IQAC_Action_Taken_Reports.csv'
                );
                showToast('ATR compliance register exported');
              }}
            />
            <PrimaryButton onClick={() => setModalOpen(true)}>
              <Plus className="w-3.5 h-3.5" />
              <span>Log ATR Entry</span>
            </PrimaryButton>
          </>
        }
      />

      <StatStrip
        items={[
          { label: 'Total Resolutions Tracked', value: atrItems.length, meta: 'Linked to IQAC MoMs' },
          { label: 'Closed & Verified', value: atrItems.filter((a) => a.status === 'Completed' || a.status === 'Approved').length, meta: 'Evidence uploaded', accent: true },
          { label: 'In Progress', value: atrItems.filter((a) => a.status === 'In Progress' || a.status === 'Pending Review').length, meta: 'Active departmental execution' },
          { label: 'Overdue Items', value: atrItems.filter((a) => a.status === 'Overdue').length, meta: 'Escalated to HOD' },
        ]}
      />

      <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-100">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {['All', 'Completed', 'Approved', 'In Progress', 'Pending Review', 'Overdue'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  statusFilter === st ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold text-slate-500">
                <th className="py-3 px-5">Resolution & Action Taken</th>
                <th className="py-3 px-4">Responsible Officer</th>
                <th className="py-3 px-4">Target Date</th>
                <th className="py-3 px-4 w-36">Progress</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-5 max-w-md">
                    <p className="text-[11px] font-mono text-blue-600 font-medium">
                      {a.id} · {a.meetingRef}
                    </p>
                    <p className="font-semibold text-slate-900 mt-0.5">{a.resolution}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{a.actionTaken}</p>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700">
                    {a.responsibleOfficer}
                    <p className="text-[11px] text-slate-500">{a.department}</p>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-600 tabular-nums">
                    {a.targetDate}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <ProgressBar
                        value={a.completion}
                        tone={
                          a.status === 'Overdue'
                            ? 'rose'
                            : a.completion >= 100
                            ? 'emerald'
                            : 'blue'
                        }
                      />
                      <span className="font-mono text-[11px] tabular-nums w-8 text-right">
                        {a.completion}%
                      </span>
                    </div>
                  </td>
                  <td className={`py-3.5 px-4 ${getStatusColorClass(a.status)}`}>{a.status}</td>
                  <td className="py-3.5 px-5 text-right">
                    {a.status !== 'Completed' && a.status !== 'Approved' ? (
                      <button
                        type="button"
                        onClick={() => updateATRStatus(a.id, 'Completed', 100)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md cursor-pointer"
                      >
                        <Check className="w-3 h-3" />
                        <span>Verify Close</span>
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-400">Closed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Log Action Taken Report">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Meeting Reference</label>
              <input type="text" value={meetingRef} onChange={(e) => setMeetingRef(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Target Date</label>
              <input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">IQAC Resolution</label>
            <input type="text" required value={resolution} onChange={(e) => setResolution(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Responsible Officer</label>
              <input type="text" value={officer} onChange={(e) => setOfficer(e.target.value)} placeholder="Dr. Rajeshwari Menon" className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Department</label>
              <input type="text" value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="CSE" className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Action Taken Summary</label>
            <textarea rows={3} value={actionTaken} onChange={(e) => setActionTaken(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg cursor-pointer">Cancel</button>
            <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer">Save ATR</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

/* ============================================================================
 * 21. DOCUMENT REPOSITORY
 * ========================================================================== */
export const DocumentRepositoryView: React.FC<{ onUploadDocument: () => void }> = ({
  onUploadDocument,
}) => {
  const { documents, toggleDocumentVerified, showToast } = useIQAC();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [previewDoc, setPreviewDoc] = useState<DocumentItem | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return documents.filter((d) => {
      const mC = catFilter === 'All' || d.category === catFilter;
      const mQ =
        !q ||
        d.title.toLowerCase().includes(q) ||
        d.docCode.toLowerCase().includes(q) ||
        d.criterionRef.toLowerCase().includes(q) ||
        d.department.toLowerCase().includes(q);
      return mC && mQ;
    });
  }, [documents, search, catFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="IQAC Document Repository"
        subtitle="Centralized statutory evidence vault for NAAC SSR, AQAR annexures, NBA SARs, Academic Audits, and signed Minutes of Meeting."
        actions={
          <PrimaryButton onClick={onUploadDocument}>
            <Plus className="w-3.5 h-3.5" />
            <span>Upload Evidence</span>
          </PrimaryButton>
        }
      />

      <StatStrip
        items={[
          { label: 'Indexed Documents', value: documents.length, meta: 'Version-controlled vault' },
          { label: 'IQAC Verified', value: `${documents.filter((d) => d.verified).length} / ${documents.length}`, meta: 'Audit-ready evidence', accent: true },
          { label: 'Pending Verification', value: documents.filter((d) => !d.verified).length, meta: 'Awaiting coordinator review' },
          { label: 'NAAC Criterion Coverage', value: '7 / 7', meta: 'All criteria mapped' },
        ]}
      />

      <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search doc code, title, criterion..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {['All', 'NAAC SSR', 'AQAR', 'NBA SAR', 'Academic Audit', 'Meeting Minutes'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCatFilter(c)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  catFilter === c ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold text-slate-500">
                <th className="py-3 px-5">Document</th>
                <th className="py-3 px-4">Category & Criterion</th>
                <th className="py-3 px-4">Uploaded By</th>
                <th className="py-3 px-4">File</th>
                <th className="py-3 px-4">Verification</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-5 max-w-sm">
                    <p className="font-mono text-[11px] font-semibold text-blue-600">{d.docCode}</p>
                    <p className="font-semibold text-slate-900 mt-0.5">{d.title}</p>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700">
                    {d.category}
                    <p className="text-[11px] text-slate-500">{d.criterionRef}</p>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700">
                    {d.uploadedBy}
                    <p className="text-[11px] text-slate-500">
                      {d.department} · {d.uploadedDate}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-600">
                    {d.fileType} · {d.fileSize}
                  </td>
                  <td className="py-3.5 px-4">
                    <button
                      type="button"
                      onClick={() => toggleDocumentVerified(d.id)}
                      className={`text-xs font-medium cursor-pointer hover:underline ${
                        d.verified ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {d.verified ? 'Verified' : 'Verify Now'}
                    </button>
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <button
                      type="button"
                      onClick={() => setPreviewDoc(d)}
                      className="text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.title ?? ''}
        subtitle={`${previewDoc?.docCode} · ${previewDoc?.category} · ${previewDoc?.criterionRef}`}
      >
        {previewDoc && (
          <div className="space-y-4 text-xs text-slate-700">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 grid grid-cols-2 gap-3">
              <div>
                <p className="text-slate-400">Department</p>
                <p className="font-semibold text-slate-900 mt-0.5">{previewDoc.department}</p>
              </div>
              <div>
                <p className="text-slate-400">Uploaded By</p>
                <p className="font-semibold text-slate-900 mt-0.5">{previewDoc.uploadedBy}</p>
              </div>
              <div>
                <p className="text-slate-400">Upload Date</p>
                <p className="font-mono font-semibold text-slate-900 mt-0.5">{previewDoc.uploadedDate}</p>
              </div>
              <div>
                <p className="text-slate-400">Format & Size</p>
                <p className="font-mono font-semibold text-slate-900 mt-0.5">
                  {previewDoc.fileType} · {previewDoc.fileSize}
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  exportToJSON(previewDoc, `${previewDoc.docCode}_metadata.json`);
                  showToast(`Exported ${previewDoc.docCode} evidence record`);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Record</span>
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

/* ============================================================================
 * 22. REPORTS & ANALYTICS
 * ========================================================================== */
export const ReportsAnalyticsView: React.FC = () => {
  const {
    academicYear,
    naacCriteria,
    nbaPrograms,
    departmentReports,
    academicAudits,
    fdpRecords,
    aqarSections,
    showToast,
  } = useIQAC();

  const reportPacks = [
    {
      title: 'NAAC Cycle 3 Criteria Readiness Dossier',
      desc: 'Consolidated Criterion I–VII completion, QnM/QlM counts, and estimated GPA matrix.',
      onCSV: () => {
        exportToCSV(
          naacCriteria.map((c) => ({
            Criterion: c.number,
            Title: c.title,
            Completion: `${c.completion}%`,
            GradePoint: c.gradePoint,
            Lead: c.leadCoordinator,
          })),
          `NAAC_Readiness_${academicYear}.csv`
        );
        showToast('NAAC Readiness CSV downloaded');
      },
      onJSON: () => {
        exportToJSON(naacCriteria, `NAAC_Readiness_${academicYear}.json`);
        showToast('NAAC Readiness JSON downloaded');
      },
    },
    {
      title: 'AQAR Statutory Filing Summary',
      desc: 'Part A and Part B criterion progress, linked supporting files, and approval status.',
      onCSV: () => {
        exportToCSV(
          aqarSections.map((a) => ({
            Criterion: a.criterion,
            Title: a.title,
            Owner: a.owner,
            Completion: `${a.completion}%`,
            Status: a.status,
          })),
          `AQAR_Summary_${academicYear}.csv`
        );
        showToast('AQAR Summary CSV downloaded');
      },
      onJSON: () => {
        exportToJSON(aqarSections, `AQAR_Summary_${academicYear}.json`);
        showToast('AQAR Summary JSON downloaded');
      },
    },
    {
      title: 'Department Quality Performance Scorecard',
      desc: 'All departments ranked by Composite Quality Index, AAA score, CO attainment, and feedback.',
      onCSV: () => {
        exportToCSV(
          departmentReports.map((d) => ({
            Department: d.department,
            QualityIndex: d.qualityIndex,
            AuditScore: d.auditScore,
            COAttainment: d.coAttainment,
            Feedback: d.feedbackRate,
            Publications: d.publications,
          })),
          `Department_Scorecard_${academicYear}.csv`
        );
        showToast('Department Scorecard CSV downloaded');
      },
      onJSON: () => {
        exportToJSON(departmentReports, `Department_Scorecard_${academicYear}.json`);
        showToast('Department Scorecard JSON downloaded');
      },
    },
    {
      title: 'NBA Tier-I & Academic Audit Bundle',
      desc: 'Program SAR scores (out of 1000) combined with internal & external AAA observations.',
      onCSV: () => {
        exportToCSV(
          nbaPrograms.map((p) => ({
            Program: p.program,
            Score: p.totalScore,
            SAR: `${p.sarCompletion}%`,
            COPO: `${p.coPoAttainment}%`,
            Status: p.status,
          })),
          `NBA_Audit_Bundle_${academicYear}.csv`
        );
        showToast('NBA & Audit CSV downloaded');
      },
      onJSON: () => {
        exportToJSON({ nbaPrograms, academicAudits, fdpRecords }, `IQAC_Full_Audit_Bundle_${academicYear}.json`);
        showToast('Full Audit JSON downloaded');
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Executive Analytics"
        subtitle="Generate board-ready NAAC, NBA, AQAR, and departmental analytics exports for Governing Council and Academic Council reviews."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200/90 rounded-xl p-6">
          <h2 className="text-base font-semibold text-slate-900">
            Multi-Year Accreditation & Audit Trajectory
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Institutional score progression across NAAC, NBA, and AAA reviews
          </p>
          <div className="h-[250px]">
            <Line
              data={{
                labels: ['2022', '2023', '2024', '2025', '2026'],
                datasets: [
                  {
                    label: 'NAAC Readiness (%)',
                    data: [68, 74, 79, 83, 86.2],
                    borderColor: CHART_PALETTE.primary,
                    backgroundColor: CHART_PALETTE.primarySoft,
                    fill: true,
                    tension: 0.35,
                  },
                  {
                    label: 'AAA Mean Score (%)',
                    data: [75, 79, 82, 85, 87.3],
                    borderColor: '#0D9488',
                    tension: 0.35,
                  },
                ],
              }}
              options={{
                ...baseCartesianOptions,
                scales: {
                  ...baseCartesianOptions.scales,
                  y: { ...baseCartesianOptions.scales?.y, min: 60, max: 100 },
                },
              }}
            />
          </div>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-xl p-6">
          <h2 className="text-base font-semibold text-slate-900">
            Publications & Research Output by Department
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Indexed papers contributed toward NAAC Metric 3.4.3
          </p>
          <div className="h-[250px]">
            <Bar
              data={{
                labels: departmentReports.slice(0, 8).map((d) => d.code),
                datasets: [
                  {
                    label: 'Indexed Papers',
                    data: departmentReports.slice(0, 8).map((d) => d.publications),
                    backgroundColor: CHART_PALETTE.primary,
                    borderRadius: 6,
                    barThickness: 22,
                  },
                ],
              }}
              options={baseCartesianOptions}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {reportPacks.map((pack) => (
          <div
            key={pack.title}
            className="bg-white border border-slate-200/90 rounded-xl p-6 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center gap-2 text-blue-600 mb-2">
                <FileText className="w-4 h-4" />
                <span className="text-xs font-semibold">Statutory Export Pack</span>
              </div>
              <h3 className="text-sm font-semibold text-slate-900">{pack.title}</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">{pack.desc}</p>
            </div>
            <div className="flex items-center gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={pack.onCSV}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download CSV</span>
              </button>
              <button
                type="button"
                onClick={pack.onJSON}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
              >
                <span>Export JSON</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
 * 23. NOTIFICATIONS
 * ========================================================================== */
export const NotificationsView: React.FC = () => {
  const { notifications, markNotificationRead, markAllNotificationsRead, setActiveModule } =
    useIQAC();
  const [filter, setFilter] = useState<'All' | 'Unread' | 'Accreditation' | 'Audit' | 'Meeting'>('All');

  const filtered = useMemo(() => {
    if (filter === 'All') return notifications;
    if (filter === 'Unread') return notifications.filter((n) => !n.read);
    return notifications.filter((n) => n.category === filter);
  }, [notifications, filter]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications & Compliance Alerts"
        subtitle="Stay ahead of NAAC DVV deadlines, AQAR filing milestones, pending HOD quality approvals, and scheduled IQAC meetings."
        actions={
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Mark All Read</span>
          </button>
        }
      />

      <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-100">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['All', 'Unread', 'Accreditation', 'Audit', 'Meeting'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  filter === tab ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {filtered.map((n) => (
            <div
              key={n.id}
              className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                !n.read ? 'bg-blue-50/35' : 'bg-white'
              }`}
            >
              <div className="min-w-0">
                <p className="text-[11px] text-slate-500">
                  <span className="font-semibold text-blue-600">{n.category}</span> · {n.timestamp}
                  {!n.read && <span className="ml-2 text-blue-700 font-semibold">· Unread</span>}
                </p>
                <h3 className="text-sm font-semibold text-slate-900 mt-1">{n.title}</h3>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{n.message}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {!n.read && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    className="px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
                  >
                    Mark Read
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    markNotificationRead(n.id);
                    setActiveModule(n.targetModule);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer"
                >
                  <span>Open Module</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <EmptyState
              title="All caught up"
              description="No alerts match the selected notification filter."
              actionLabel="Show All Alerts"
              onAction={() => setFilter('All')}
            />
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 24. SETTINGS
 * ========================================================================== */
export const SettingsView: React.FC = () => {
  const { settings, updateSettings } = useIQAC();
  const [form, setForm] = useState<IQACSettingsState>(settings);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="IQAC ERP Settings"
        subtitle="Configure Kaaryan Labs University institutional metadata, accreditation cycle parameters, approval workflows, and alert policies."
      />

      <form onSubmit={handleSave} className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 bg-white border border-slate-200/90 rounded-xl p-6 space-y-5">
          <h2 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-100">
            Institutional & Accreditation Profile
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                University Name
              </label>
              <input
                type="text"
                value={form.universityName}
                onChange={(e) => setForm({ ...form, universityName: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Official IQAC Email
              </label>
              <input
                type="email"
                value={form.iqacEmail}
                onChange={(e) => setForm({ ...form, iqacEmail: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Active NAAC Cycle
              </label>
              <input
                type="text"
                value={form.naacCycle}
                onChange={(e) => setForm({ ...form, naacCycle: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Current Grade
              </label>
              <input
                type="text"
                value={form.currentGrade}
                onChange={(e) => setForm({ ...form, currentGrade: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Target Grade
              </label>
              <input
                type="text"
                value={form.targetGrade}
                onChange={(e) => setForm({ ...form, targetGrade: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                AQAR Submission Window
              </label>
              <input
                type="text"
                value={form.aqarSubmissionWindow}
                onChange={(e) => setForm({ ...form, aqarSubmissionWindow: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Auto-Reminder Lead Time (Days)
              </label>
              <input
                type="number"
                min={1}
                max={30}
                value={form.autoReminderDays}
                onChange={(e) => setForm({ ...form, autoReminderDays: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg tabular-nums"
              />
            </div>
          </div>
        </div>

        <div className="xl:col-span-5 bg-white border border-slate-200/90 rounded-xl p-6 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-100">
              Governance & Verification Controls
            </h2>

            {[
              {
                key: 'requireDualVerification' as const,
                title: 'Require Dual-Signoff for SSR Evidence',
                desc: 'Both Department Coordinator and IQAC Director must approve QnM evidence before DVV lock.',
              },
              {
                key: 'emailDigestEnabled' as const,
                title: 'Weekly HOD Compliance Digest',
                desc: 'Dispatch automated Monday summary of pending AQAR & ATR closures to all 18 HODs.',
              },
              {
                key: 'publicSSRPortal' as const,
                title: 'Publish Approved AQAR & MoMs on University Site',
                desc: 'Automatically mirror signed minutes and AQAR dossiers to the statutory NAAC transparency page.',
              },
            ].map((toggle) => (
              <label
                key={toggle.key}
                className="flex items-start justify-between gap-4 py-2 cursor-pointer"
              >
                <div>
                  <p className="text-xs font-semibold text-slate-900">{toggle.title}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{toggle.desc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={form[toggle.key]}
                  onChange={(e) => setForm({ ...form, [toggle.key]: e.target.checked })}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer shrink-0"
                />
              </label>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              <span>Role: IQAC Director</span>
            </span>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
            >
              Save Settings
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
