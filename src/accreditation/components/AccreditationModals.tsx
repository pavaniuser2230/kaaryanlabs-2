import React, { useRef, useState } from 'react';
import { UploadCloud } from 'lucide-react';
import { Modal } from '../../iqac/components/SharedUI';
import { useAccreditation } from '../context/AccreditationContext';
import type { EvidenceDocument, GapAnalysisItem, TimelineMilestone } from '../types';

interface AccreditationModalsProps {
  activeModal: 'upload' | 'gap' | 'action-plan' | 'milestone' | null;
  onClose: () => void;
}

export const AccreditationModals: React.FC<AccreditationModalsProps> = ({
  activeModal,
  onClose,
}) => {
  const { addEvidenceDoc, addGapItem, addActionPlan, addTimelineMilestone } =
    useAccreditation();

  // Upload Document form state + validation
  const fileRef = useRef<HTMLInputElement>(null);
  const [docTitle, setDocTitle] = useState('');
  const [docFramework, setDocFramework] = useState<EvidenceDocument['framework']>('NAAC');
  const [docCriterion, setDocCriterion] = useState('Criterion III (3.2.2)');
  const [docDept, setDocDept] = useState('Computer Science & Engineering');
  const [selectedFile, setSelectedFile] = useState<{ name: string; size: string; type: 'PDF' | 'XLSX' | 'DOCX' } | null>(null);
  const [docError, setDocError] = useState('');

  // Gap form
  const [gapFramework, setGapFramework] = useState<GapAnalysisItem['framework']>('NAAC');
  const [gapCriterion, setGapCriterion] = useState('');
  const [gapDept, setGapDept] = useState('');
  const [gapDesc, setGapDesc] = useState('');
  const [gapSeverity, setGapSeverity] = useState<GapAnalysisItem['severity']>('High');
  const [gapImpact, setGapImpact] = useState('+6.0 SSR pts');
  const [gapOwner, setGapOwner] = useState('');
  const [gapDate, setGapDate] = useState('2027-01-15');
  const [gapError, setGapError] = useState('');

  // Action Plan form
  const [planTitle, setPlanTitle] = useState('');
  const [planGapRef, setPlanGapRef] = useState('GAP-01');
  const [planFramework, setPlanFramework] = useState<'NAAC' | 'NBA' | 'NIRF' | 'Compliance'>('NAAC');
  const [planDept, setPlanDept] = useState('');
  const [planOwner, setPlanOwner] = useState('');
  const [planDue, setPlanDue] = useState('2027-01-25');
  const [planError, setPlanError] = useState('');

  // Milestone form
  const [msFramework, setMsFramework] = useState<TimelineMilestone['framework']>('NAAC');
  const [msTitle, setMsTitle] = useState('');
  const [msDate, setMsDate] = useState('2027-02-05');
  const [msOwner, setMsOwner] = useState('');
  const [msDeliverable, setMsDeliverable] = useState('');
  const [msError, setMsError] = useState('');

  const onFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split('.').pop()?.toUpperCase();
    const type: 'PDF' | 'XLSX' | 'DOCX' =
      ext === 'XLSX' || ext === 'CSV' ? 'XLSX' : ext === 'DOCX' || ext === 'DOC' ? 'DOCX' : 'PDF';
    const sizeMB = `${Math.max(0.2, file.size / (1024 * 1024)).toFixed(1)} MB`;
    setSelectedFile({ name: file.name, size: sizeMB, type });
    setDocError('');
  };

  const submitUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (docTitle.trim().length < 5) {
      setDocError('Please enter a descriptive document title (minimum 5 characters).');
      return;
    }
    if (!docCriterion.trim()) {
      setDocError('Criterion or metric reference is required.');
      return;
    }
    const fname =
      selectedFile?.name ??
      `${docFramework}_${docTitle.trim().slice(0, 20).replace(/\s+/g, '_')}.pdf`;
    addEvidenceDoc({
      code: `${docFramework}-${Math.floor(Math.random() * 900 + 100)}`,
      title: docTitle.trim(),
      framework: docFramework,
      criterionRef: docCriterion.trim(),
      department: docDept.trim() || 'Accreditation Office',
      fileName: fname,
      fileType: selectedFile?.type ?? 'PDF',
      fileSize: selectedFile?.size ?? '2.4 MB',
      uploadedBy: 'Dr. Meenakshi Sundaram',
      uploadedDate: '2026-12-07',
      status: 'Pending Review',
    });
    setDocTitle('');
    setSelectedFile(null);
    setDocError('');
    onClose();
  };

  const submitGap = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gapCriterion.trim() || !gapDept.trim() || gapDesc.trim().length < 10) {
      setGapError('Criterion, Department, and a detailed gap description (10+ chars) are required.');
      return;
    }
    addGapItem({
      framework: gapFramework,
      criterion: gapCriterion.trim(),
      department: gapDept.trim(),
      gapDescription: gapDesc.trim(),
      severity: gapSeverity,
      scoreImpact: gapImpact.trim() || '+5.0 pts',
      owner: gapOwner.trim() || 'Department Coordinator',
      targetDate: gapDate,
      status: 'Open',
    });
    setGapCriterion('');
    setGapDept('');
    setGapDesc('');
    setGapOwner('');
    setGapError('');
    onClose();
  };

  const submitActionPlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (planTitle.trim().length < 5 || !planDept.trim()) {
      setPlanError('Please enter an action plan title (5+ chars) and responsible department.');
      return;
    }
    addActionPlan({
      gapRef: planGapRef.trim() || 'GAP-01',
      title: planTitle.trim(),
      framework: planFramework,
      department: planDept.trim(),
      owner: planOwner.trim() || 'HOD / Quality Coordinator',
      startDate: '2026-12-07',
      dueDate: planDue,
      progress: 15,
      status: 'In Progress',
    });
    setPlanTitle('');
    setPlanDept('');
    setPlanOwner('');
    setPlanError('');
    onClose();
  };

  const submitMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (msTitle.trim().length < 5 || !msDeliverable.trim()) {
      setMsError('Milestone title and primary deliverable are required.');
      return;
    }
    const diffDays = Math.max(
      1,
      Math.round((new Date(msDate).getTime() - new Date('2026-12-07').getTime()) / (1000 * 3600 * 24))
    );
    addTimelineMilestone({
      framework: msFramework,
      title: msTitle.trim(),
      date: msDate,
      daysLeft: diffDays,
      owner: msOwner.trim() || 'Accreditation Office',
      phase: 'Upcoming',
      deliverable: msDeliverable.trim(),
    });
    setMsTitle('');
    setMsOwner('');
    setMsDeliverable('');
    setMsError('');
    onClose();
  };

  const fieldCls =
    'w-full px-3 py-2 text-sm bg-white dark:bg-[#0D1526] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-slate-700/90 rounded-lg focus:border-blue-500 dark:focus:border-blue-400 focus:outline-none';
  const labelCls = 'block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1';
  const cancelBtnCls =
    'px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#0D1526] border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors';
  const submitBtnCls =
    'px-4 py-2 text-xs font-semibold text-white bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-400 rounded-lg cursor-pointer transition-colors';
  const errCls =
    'text-xs font-medium text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/70 rounded-lg px-3 py-2';

  return (
    <>
      {/* Document Upload Modal */}
      <Modal
        open={activeModal === 'upload'}
        onClose={onClose}
        title="Upload Accreditation Evidence"
        subtitle="Attach verified PDF, Excel, or Word supporting annexures to the SPSU Evidence Repository."
      >
        <form onSubmit={submitUpload} className="space-y-4">
          {docError && <p className={errCls}>{docError}</p>}
          <div>
            <label className={labelCls}>Document Title *</label>
            <input
              type="text"
              value={docTitle}
              onChange={(e) => {
                setDocTitle(e.target.value);
                setDocError('');
              }}
              placeholder="e.g., Audited Research Grant Utilization Certificates 2025-26"
              className={fieldCls}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Framework</label>
              <select
                value={docFramework}
                onChange={(e) =>
                  setDocFramework(e.target.value as EvidenceDocument['framework'])
                }
                className={fieldCls}
              >
                <option value="NAAC">NAAC</option>
                <option value="NBA">NBA</option>
                <option value="NIRF">NIRF</option>
                <option value="Compliance">Compliance</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Criterion / Metric Ref *</label>
              <input
                type="text"
                value={docCriterion}
                onChange={(e) => setDocCriterion(e.target.value)}
                className={fieldCls}
              />
            </div>
          </div>
          <div>
            <label className={labelCls}>Department / Cell</label>
            <input
              type="text"
              value={docDept}
              onChange={(e) => setDocDept(e.target.value)}
              className={fieldCls}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Attach File (PDF, XLSX, DOCX)
            </label>
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.xlsx,.xls,.csv,.docx,.doc"
              onChange={onFilePick}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="w-full border border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-blue-50/40 dark:hover:bg-blue-950/30 rounded-xl p-5 text-center transition-colors cursor-pointer"
            >
              <UploadCloud className="w-6 h-6 text-blue-600 dark:text-blue-400 mx-auto mb-1.5" />
              {selectedFile ? (
                <div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">{selectedFile.name}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {selectedFile.type} · {selectedFile.size} · Click to replace
                  </p>
                </div>
              ) : (
                <div>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                    Click to select a file from your device
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Supports signed PDFs, NAAC Excel templates, and DOCX annexures
                  </p>
                </div>
              )}
            </button>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className={cancelBtnCls}>
              Cancel
            </button>
            <button type="submit" className={submitBtnCls}>
              Upload Evidence
            </button>
          </div>
        </form>
      </Modal>

      {/* Log Gap Modal */}
      <Modal
        open={activeModal === 'gap'}
        onClose={onClose}
        title="Log Accreditation Gap"
        subtitle="Identify a readiness gap across NAAC, NBA, or NIRF criteria for corrective tracking."
      >
        <form onSubmit={submitGap} className="space-y-4">
          {gapError && <p className={errCls}>{gapError}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>Framework</label>
              <select
                value={gapFramework}
                onChange={(e) => setGapFramework(e.target.value as GapAnalysisItem['framework'])}
                className={fieldCls}
              >
                <option value="NAAC">NAAC</option>
                <option value="NBA">NBA</option>
                <option value="NIRF">NIRF</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Severity</label>
              <select
                value={gapSeverity}
                onChange={(e) => setGapSeverity(e.target.value as GapAnalysisItem['severity'])}
                className={fieldCls}
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Target Date</label>
              <input
                type="date"
                value={gapDate}
                onChange={(e) => setGapDate(e.target.value)}
                className={fieldCls}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Criterion *</label>
              <input
                type="text"
                value={gapCriterion}
                onChange={(e) => setGapCriterion(e.target.value)}
                placeholder="e.g., Criterion III (3.4.3)"
                className={fieldCls}
              />
            </div>
            <div>
              <label className={labelCls}>Department *</label>
              <input
                type="text"
                value={gapDept}
                onChange={(e) => setGapDept(e.target.value)}
                placeholder="e.g., Mechanical Engineering"
                className={fieldCls}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Owner</label>
              <input
                type="text"
                value={gapOwner}
                onChange={(e) => setGapOwner(e.target.value)}
                placeholder="Dr. Manoj Tiwari"
                className={fieldCls}
              />
            </div>
            <div>
              <label className={labelCls}>Score Impact</label>
              <input
                type="text"
                value={gapImpact}
                onChange={(e) => setGapImpact(e.target.value)}
                className={fieldCls}
              />
            </div>
          </div>
          <div>
            <label className={labelCls}>Gap Description *</label>
            <textarea
              rows={3}
              value={gapDesc}
              onChange={(e) => setGapDesc(e.target.value)}
              placeholder="Describe the compliance or metric shortfall..."
              className={fieldCls}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className={cancelBtnCls}>
              Cancel
            </button>
            <button type="submit" className={submitBtnCls}>
              Log Gap
            </button>
          </div>
        </form>
      </Modal>

      {/* Action Plan Modal */}
      <Modal
        open={activeModal === 'action-plan'}
        onClose={onClose}
        title="Create Corrective Action Plan"
        subtitle="Assign a measurable remediation milestone tied to an accreditation gap."
      >
        <form onSubmit={submitActionPlan} className="space-y-4">
          {planError && <p className={errCls}>{planError}</p>}
          <div>
            <label className={labelCls}>Action Plan Title *</label>
            <input
              type="text"
              value={planTitle}
              onChange={(e) => setPlanTitle(e.target.value)}
              placeholder="e.g., Complete Scopus DOI Audit for 2025-26 Faculty Papers"
              className={fieldCls}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>Framework</label>
              <select
                value={planFramework}
                onChange={(e) =>
                  setPlanFramework(e.target.value as 'NAAC' | 'NBA' | 'NIRF' | 'Compliance')
                }
                className={fieldCls}
              >
                <option value="NAAC">NAAC</option>
                <option value="NBA">NBA</option>
                <option value="NIRF">NIRF</option>
                <option value="Compliance">Compliance</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Gap Reference</label>
              <input
                type="text"
                value={planGapRef}
                onChange={(e) => setPlanGapRef(e.target.value)}
                className={`${fieldCls} font-mono`}
              />
            </div>
            <div>
              <label className={labelCls}>Due Date</label>
              <input
                type="date"
                value={planDue}
                onChange={(e) => setPlanDue(e.target.value)}
                className={fieldCls}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Department *</label>
              <input
                type="text"
                value={planDept}
                onChange={(e) => setPlanDept(e.target.value)}
                placeholder="Research Cell"
                className={fieldCls}
              />
            </div>
            <div>
              <label className={labelCls}>Responsible Officer</label>
              <input
                type="text"
                value={planOwner}
                onChange={(e) => setPlanOwner(e.target.value)}
                placeholder="Dr. Sanjay Kulkarni"
                className={fieldCls}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className={cancelBtnCls}>
              Cancel
            </button>
            <button type="submit" className={submitBtnCls}>
              Create Plan
            </button>
          </div>
        </form>
      </Modal>

      {/* Timeline Milestone Modal */}
      <Modal
        open={activeModal === 'milestone'}
        onClose={onClose}
        title="Add Accreditation Milestone"
        subtitle="Schedule a statutory submission, mock audit, or peer team visit date."
      >
        <form onSubmit={submitMilestone} className="space-y-4">
          {msError && <p className={errCls}>{msError}</p>}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Framework</label>
              <select
                value={msFramework}
                onChange={(e) => setMsFramework(e.target.value as TimelineMilestone['framework'])}
                className={fieldCls}
              >
                <option value="NAAC">NAAC</option>
                <option value="NBA">NBA</option>
                <option value="NIRF">NIRF</option>
                <option value="AQAR">AQAR</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Deadline Date</label>
              <input
                type="date"
                value={msDate}
                onChange={(e) => setMsDate(e.target.value)}
                className={fieldCls}
              />
            </div>
          </div>
          <div>
            <label className={labelCls}>Milestone Title *</label>
            <input
              type="text"
              value={msTitle}
              onChange={(e) => setMsTitle(e.target.value)}
              placeholder="e.g., Mock NAAC Peer Team Campus Inspection"
              className={fieldCls}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Owner</label>
              <input
                type="text"
                value={msOwner}
                onChange={(e) => setMsOwner(e.target.value)}
                placeholder="Accreditation Office"
                className={fieldCls}
              />
            </div>
            <div>
              <label className={labelCls}>Deliverable *</label>
              <input
                type="text"
                value={msDeliverable}
                onChange={(e) => setMsDeliverable(e.target.value)}
                placeholder="Signed Mock Assessment Sheet"
                className={fieldCls}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className={cancelBtnCls}>
              Cancel
            </button>
            <button type="submit" className={submitBtnCls}>
              Save Milestone
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
};
