import React, { useState } from 'react';
import { Modal } from './SharedUI';
import { useIQAC } from '../context/IQACContext';
import type { DocumentItem, QualityInitiative } from '../types';

interface QuickActionModalsProps {
  activeAction: 'initiative' | 'meeting' | 'document' | null;
  onClose: () => void;
}

export const QuickActionModals: React.FC<QuickActionModalsProps> = ({
  activeAction,
  onClose,
}) => {
  const { addQualityInitiative, addMeeting, addDocument } = useIQAC();

  // Initiative Form
  const [initTitle, setInitTitle] = useState('');
  const [initCategory, setInitCategory] = useState<QualityInitiative['category']>('Accreditation Prep');
  const [initLead, setInitLead] = useState('IQAC Core Team');
  const [initTarget, setInitTarget] = useState('2027-03-31');
  const [initSummary, setInitSummary] = useState('');

  // Meeting Form
  const [mtgTitle, setMtgTitle] = useState('');
  const [mtgDate, setMtgDate] = useState('2026-12-28');
  const [mtgTime, setMtgTime] = useState('11:00 AM – 12:30 PM');
  const [mtgVenue, setMtgVenue] = useState('Senate Conference Hall');
  const [mtgAgenda, setMtgAgenda] = useState('');

  // Document Form
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState<DocumentItem['category']>('NAAC SSR');
  const [docCriterion, setDocCriterion] = useState('Criterion II (2.6.2)');
  const [docDept, setDocDept] = useState('Computer Science & Engineering');

  const submitInitiative = (e: React.FormEvent) => {
    e.preventDefault();
    if (!initTitle.trim()) return;
    addQualityInitiative({
      title: initTitle.trim(),
      category: initCategory,
      leadUnit: initLead,
      startDate: '2026-12-07',
      targetDate: initTarget,
      progress: 15,
      budgetUtilized: '₹ 0.5L / ₹ 3.0L',
      status: 'In Progress',
      impactSummary: initSummary.trim() || 'Initiated via IQAC Quick Action workspace.',
    });
    setInitTitle('');
    setInitSummary('');
    onClose();
  };

  const submitMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mtgTitle.trim()) return;
    addMeeting({
      meetingNo: `IQAC / 2026-27 / SP-${Math.floor(Math.random() * 80 + 10)}`,
      title: mtgTitle.trim(),
      date: mtgDate,
      time: mtgTime,
      venue: mtgVenue,
      chairperson: 'Prof. Raghavendra Rao (VC)',
      attendeesCount: 22,
      agendaCount: mtgAgenda.trim() ? mtgAgenda.split('\n').filter(Boolean).length : 3,
      status: 'Upcoming',
      agendaItems: mtgAgenda.trim()
        ? mtgAgenda.split('\n').filter(Boolean)
        : ['Review action taken report', 'Accreditation compliance check', 'Department readiness update'],
      keyResolutions: ['Agenda scheduled via IQAC portal.'],
    });
    setMtgTitle('');
    setMtgAgenda('');
    onClose();
  };

  const submitDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle.trim()) return;
    addDocument({
      docCode: `EVD-${Math.floor(Math.random() * 900 + 100)}`,
      title: docTitle.trim(),
      category: docCategory,
      criterionRef: docCriterion,
      department: docDept,
      uploadedBy: 'Dr. Meenakshi Sundaram',
      uploadedDate: '2026-12-07',
      fileType: 'PDF',
      fileSize: '3.4 MB',
      verified: false,
    });
    setDocTitle('');
    onClose();
  };

  return (
    <>
      <Modal
        open={activeAction === 'initiative'}
        onClose={onClose}
        title="Launch Quality Initiative"
        subtitle="Register a new institutional quality improvement initiative tracked by IQAC."
      >
        <form onSubmit={submitInitiative} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Initiative Title
            </label>
            <input
              type="text"
              required
              value={initTitle}
              onChange={(e) => setInitTitle(e.target.value)}
              placeholder="e.g., Campus-wide NPTEL Credit Transfer Integration"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
              <select
                value={initCategory}
                onChange={(e) =>
                  setInitCategory(e.target.value as QualityInitiative['category'])
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-blue-500 focus:outline-none bg-white"
              >
                <option value="Accreditation Prep">Accreditation Prep</option>
                <option value="OBE Automation">OBE Automation</option>
                <option value="Curriculum Reform">Curriculum Reform</option>
                <option value="Faculty Mentoring">Faculty Mentoring</option>
                <option value="Green Campus">Green Campus</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Target Completion Date
              </label>
              <input
                type="date"
                value={initTarget}
                onChange={(e) => setInitTarget(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Lead Department / Cell
            </label>
            <input
              type="text"
              value={initLead}
              onChange={(e) => setInitLead(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Expected Impact & Deliverable
            </label>
            <textarea
              rows={3}
              value={initSummary}
              onChange={(e) => setInitSummary(e.target.value)}
              placeholder="Outline measurable outcomes for NAAC/NBA readiness..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
            >
              Create Initiative
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={activeAction === 'meeting'}
        onClose={onClose}
        title="Schedule IQAC Meeting"
        subtitle="Convene a statutory quarterly review or accreditation working group meeting."
      >
        <form onSubmit={submitMeeting} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Meeting Title
            </label>
            <input
              type="text"
              required
              value={mtgTitle}
              onChange={(e) => setMtgTitle(e.target.value)}
              placeholder="e.g., Pre-Submission AQAR 2025-26 Audit Review"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Date</label>
              <input
                type="date"
                required
                value={mtgDate}
                onChange={(e) => setMtgDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Time Slot</label>
              <input
                type="text"
                value={mtgTime}
                onChange={(e) => setMtgTime(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Venue</label>
            <input
              type="text"
              value={mtgVenue}
              onChange={(e) => setMtgVenue(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Agenda Points (one per line)
            </label>
            <textarea
              rows={3}
              value={mtgAgenda}
              onChange={(e) => setMtgAgenda(e.target.value)}
              placeholder="Review DVV clarifications&#10;Approve FDP calendar&#10;Evaluate department audit closures"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
            >
              Schedule Meeting
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={activeAction === 'document'}
        onClose={onClose}
        title="Upload Supporting Evidence"
        subtitle="Index official NAAC, NBA, AQAR, or Academic Audit documentation in the IQAC vault."
      >
        <form onSubmit={submitDocument} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Document Title
            </label>
            <input
              type="text"
              required
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              placeholder="e.g., Verified CO Attainment Register – Odd 2026"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
              <select
                value={docCategory}
                onChange={(e) => setDocCategory(e.target.value as DocumentItem['category'])}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-blue-500 focus:outline-none bg-white"
              >
                <option value="NAAC SSR">NAAC SSR</option>
                <option value="AQAR">AQAR</option>
                <option value="NBA SAR">NBA SAR</option>
                <option value="Academic Audit">Academic Audit</option>
                <option value="Meeting Minutes">Meeting Minutes</option>
                <option value="Policy Manual">Policy Manual</option>
                <option value="Feedback Report">Feedback Report</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Criterion Reference
              </label>
              <input
                type="text"
                value={docCriterion}
                onChange={(e) => setDocCriterion(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Department</label>
            <input
              type="text"
              value={docDept}
              onChange={(e) => setDocDept(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
            >
              Upload to Vault
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
};
