import React, { useMemo, useState } from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Plus, Search } from 'lucide-react';
import '../utils/chartSetup';
import { CHART_PALETTE } from '../utils/chartSetup';
import { useIQAC } from '../context/IQACContext';
import {
  ExportButton,
  Modal,
  PageHeader,
  PrimaryButton,
  ProgressBar,
  StatStrip,
} from '../components/SharedUI';
import { exportToCSV, getStatusColorClass } from '../utils/exportUtils';
import type { BestPracticeRecord, ExtensionActivity, QualityInitiative, ResearchRecord } from '../types';

/* ============================================================================
 * 14. BEST PRACTICES
 * ========================================================================== */
export const BestPracticesView: React.FC = () => {
  const { bestPractices, addBestPractice, showToast } = useIQAC();
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [domain, setDomain] = useState<BestPracticeRecord['domain']>('Teaching-Learning');
  const [coordinator, setCoordinator] = useState('');
  const [objectives, setObjectives] = useState('');
  const [practice, setPractice] = useState('');
  const [evidenceOfSuccess, setEvidenceOfSuccess] = useState('');
  const [impactMetric, setImpactMetric] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addBestPractice({
      title: title.trim(),
      domain,
      implementedSince: '2025-26',
      coordinator: coordinator.trim() || 'Dr. Meenakshi Sundaram',
      objectives: objectives.trim() || 'Enhance measurable academic quality and student outcomes.',
      context: 'Developed in alignment with Kaaryan Labs University strategic plan.',
      practice: practice.trim() || 'Structured semester-wide implementation tracked via IQAC ERP.',
      evidenceOfSuccess: evidenceOfSuccess.trim() || 'Verified across 18 departments with documented KPI gains.',
      impactMetric: impactMetric.trim() || 'Institutionalized Across Campus',
      status: 'Scaling',
    });
    setTitle('');
    setObjectives('');
    setPractice('');
    setEvidenceOfSuccess('');
    setImpactMetric('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Institutional Best Practices"
        subtitle="Document, review, and showcase high-impact institutional practices formatted for NAAC Criterion 7.2.1."
        actions={
          <>
            <ExportButton
              onClick={() => {
                exportToCSV(
                  bestPractices.map((b) => ({
                    Title: b.title,
                    Domain: b.domain,
                    Since: b.implementedSince,
                    Coordinator: b.coordinator,
                    Impact: b.impactMetric,
                    Status: b.status,
                  })),
                  'NAAC_Best_Practices.csv'
                );
                showToast('Best practices dossier exported');
              }}
            />
            <PrimaryButton onClick={() => setModalOpen(true)}>
              <Plus className="w-3.5 h-3.5" />
              <span>Document Best Practice</span>
            </PrimaryButton>
          </>
        }
      />

      <div className="space-y-5">
        {bestPractices.map((bp, idx) => (
          <article
            key={bp.id}
            className="bg-white border border-slate-200/90 rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <p className="text-xs text-slate-500">
                  Best Practice 0{idx + 1} · {bp.domain} · Implemented since {bp.implementedSince} · Lead: {bp.coordinator}
                </p>
                <h2 className="text-lg font-bold text-slate-900 mt-1">{bp.title}</h2>
              </div>
              <div className="text-left sm:text-right shrink-0">
                <p className="text-sm font-mono font-bold text-blue-600">{bp.impactMetric}</p>
                <p className={`text-xs mt-0.5 ${getStatusColorClass(bp.status)}`}>{bp.status}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 text-xs leading-relaxed">
              <div>
                <h3 className="font-semibold text-slate-900 mb-1">1. Objectives of the Practice</h3>
                <p className="text-slate-600">{bp.objectives}</p>
                <h3 className="font-semibold text-slate-900 mt-4 mb-1">2. The Context</h3>
                <p className="text-slate-600">{bp.context}</p>
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 mb-1">3. The Practice</h3>
                <p className="text-slate-600">{bp.practice}</p>
                <h3 className="font-semibold text-slate-900 mt-4 mb-1">4. Evidence of Success</h3>
                <p className="text-slate-700 font-medium">{bp.evidenceOfSuccess}</p>
              </div>
            </div>
          </article>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Document Institutional Best Practice"
        subtitle="Record structured NAAC 7.2.1 evidence for a proven university practice."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Practice Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Domain</label>
              <select
                value={domain}
                onChange={(e) => setDomain(e.target.value as BestPracticeRecord['domain'])}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                <option value="Teaching-Learning">Teaching-Learning</option>
                <option value="Sustainability">Sustainability</option>
                <option value="Student Inclusion">Student Inclusion</option>
                <option value="Digital Governance">Digital Governance</option>
                <option value="Industry Synergy">Industry Synergy</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Headline Impact Metric</label>
              <input
                type="text"
                value={impactMetric}
                onChange={(e) => setImpactMetric(e.target.value)}
                placeholder="e.g., +14% First-Attempt Pass"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Coordinator</label>
            <input
              type="text"
              value={coordinator}
              onChange={(e) => setCoordinator(e.target.value)}
              placeholder="Dr. Shalini Menon"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Objectives</label>
            <textarea rows={2} value={objectives} onChange={(e) => setObjectives(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">The Practice</label>
            <textarea rows={2} value={practice} onChange={(e) => setPractice(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Evidence of Success</label>
            <textarea rows={2} value={evidenceOfSuccess} onChange={(e) => setEvidenceOfSuccess(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg cursor-pointer">Cancel</button>
            <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer">Save Practice</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

/* ============================================================================
 * 15. INSTITUTIONAL DISTINCTIVENESS
 * ========================================================================== */
export const DistinctivenessView: React.FC = () => {
  const { showToast } = useIQAC();
  const [title, setTitle] = useState(
    'Translational Deep-Tech Innovation & Regional Rural Empowerment Ecosystem'
  );
  const [narrative, setNarrative] = useState(
    'Kaaryan Labs University distinguishes itself by uniting rigorous undergraduate translational engineering with direct regional problem-solving. Every undergraduate cohort completes a 4-credit Living Lab immersion partnering with MSMEs, district hospitals, and 5 adopted Gram Panchayats—converting academic prototypes into deployed community technologies.'
  );

  const pillars = [
    {
      index: '01',
      heading: 'Living Lab Translational Curriculum',
      metric: '100% UG Participation',
      detail: 'All 18 departments embed real regional engineering & management challenges into Semester VI and VII studio credits.',
    },
    {
      index: '02',
      heading: 'Kaaryan Deep-Tech Venture Foundry',
      metric: '38 Incubated Startups',
      detail: 'On-campus prototyping fab-labs, seed grants up to ₹10L, and patent filing clinics open to students and faculty alike.',
    },
    {
      index: '03',
      heading: 'Rural Technology Adoption Corridor',
      metric: '14,200 Citizens Reached',
      detail: 'Low-cost soil telemetry, solar cold-storage units, and digital literacy kiosks co-designed with local self-help groups.',
    },
    {
      index: '04',
      heading: 'Open-Source Academic ERP & Transparency',
      metric: '96% Digital Governance',
      detail: 'Real-time student outcome dashboards, transparent examination moderation, and paperless statutory accreditation trails.',
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Institutional Distinctiveness"
        subtitle="Articulate and substantiate Kaaryan Labs University’s singular area of institutional excellence for NAAC Criterion 7.3.1."
        actions={
          <PrimaryButton onClick={() => showToast('Distinctiveness narrative saved for SSR 7.3.1')}>
            <span>Save NAAC 7.3.1 Draft</span>
          </PrimaryButton>
        }
      />

      <StatStrip
        items={[
          { label: 'NAAC Metric Reference', value: '7.3.1 (QlM)', meta: 'Weightage: 20 points', accent: true },
          { label: 'Incubated Ventures', value: '38', meta: '₹ 14.6 Cr external funding raised' },
          { label: 'Living Lab Prototypes', value: '216', meta: 'Deployed across 2022–2026' },
          { label: 'Adopted Villages', value: '5', meta: 'Unnat Bharat Abhiyan cluster' },
        ]}
      />

      <div className="bg-white border border-slate-200/90 rounded-xl p-6 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Distinctiveness Theme Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm font-semibold text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Executive Narrative (NAAC SSR 7.3.1 Submission Copy)
          </label>
          <textarea
            rows={4}
            value={narrative}
            onChange={(e) => setNarrative(e.target.value)}
            className="w-full px-3.5 py-2.5 text-xs leading-relaxed text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {pillars.map((p) => (
          <div
            key={p.index}
            className="bg-white border border-slate-200/90 rounded-xl p-6 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-blue-600">Pillar {p.index}</span>
                <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                  {p.metric}
                </span>
              </div>
              <h3 className="text-base font-semibold text-slate-900 mt-2">{p.heading}</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">{p.detail}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
 * 16. RESEARCH & INNOVATION
 * ========================================================================== */
export const ResearchView: React.FC = () => {
  const { researchRecords, addResearchRecord, showToast } = useIQAC();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ResearchRecord['category']>('Scopus/WoS Journal');
  const [department, setDepartment] = useState('CSE');
  const [pi, setPi] = useState('');
  const [agency, setAgency] = useState('');
  const [amount, setAmount] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return researchRecords.filter((r) => {
      const mC = catFilter === 'All' || r.category === catFilter;
      const mQ =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.principalInvestigator.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q);
      return mC && mQ;
    });
  }, [researchRecords, search, catFilter]);

  const categoryCounts = useMemo(() => {
    const cats: ResearchRecord['category'][] = [
      'Scopus/WoS Journal',
      'Patent Filed',
      'Funded Grant',
      'Consultancy',
      'Seed Money',
    ];
    return cats.map((c) => researchRecords.filter((r) => r.category === c).length);
  }, [researchRecords]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addResearchRecord({
      title: title.trim(),
      category,
      department,
      principalInvestigator: pi.trim() || 'Dr. Sanjay Kulkarni',
      agencyOrJournal: agency.trim() || 'IEEE / DST Agency',
      amountOrImpact: amount.trim() || 'IF: 6.4',
      date: '2026-12-07',
      status: category === 'Patent Filed' ? 'Under Review' : 'Published',
    });
    setTitle('');
    setPi('');
    setAgency('');
    setAmount('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Research & Innovation"
        subtitle="Track Scopus/WoS publications, patent filings, extramural grants, industry consultancy, and institutional seed money (NAAC Criterion III)."
        actions={
          <>
            <ExportButton
              onClick={() => {
                exportToCSV(
                  researchRecords.map((r) => ({
                    ID: r.id,
                    Title: r.title,
                    Category: r.category,
                    Department: r.department,
                    PI: r.principalInvestigator,
                    Source: r.agencyOrJournal,
                    ImpactOrAmount: r.amountOrImpact,
                    Status: r.status,
                  })),
                  'IQAC_Research_Innovation.csv'
                );
                showToast('Research ledger exported');
              }}
            />
            <PrimaryButton onClick={() => setModalOpen(true)}>
              <Plus className="w-3.5 h-3.5" />
              <span>Log Research Output</span>
            </PrimaryButton>
          </>
        }
      />

      <StatStrip
        items={[
          { label: 'Scopus / WoS Papers (AY)', value: '312', meta: 'Mean Impact Factor 5.4', accent: true },
          { label: 'Extramural Research Grants', value: '₹ 6.84 Cr', meta: 'DST, DBT, AICTE & Industry' },
          { label: 'Patents Published / Granted', value: '64', meta: '19 granted this calendar year' },
          { label: 'Institutional h-index', value: '48', meta: 'Scopus verified profile' },
        ]}
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-4 bg-white border border-slate-200/90 rounded-xl p-6">
          <h2 className="text-base font-semibold text-slate-900">Output Distribution</h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">Logged portfolio by category</p>
          <div className="h-[240px]">
            <Doughnut
              data={{
                labels: ['Journals', 'Patents', 'Grants', 'Consultancy', 'Seed Money'],
                datasets: [
                  {
                    data: categoryCounts,
                    backgroundColor: [
                      CHART_PALETTE.primary,
                      '#3B82F6',
                      '#60A5FA',
                      '#0D9488',
                      '#94A3B8',
                    ],
                    borderWidth: 0,
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                cutout: '64%',
                plugins: {
                  legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } },
                },
              }}
            />
          </div>
        </div>

        <div className="xl:col-span-8 bg-white border border-slate-200/90 rounded-xl overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-xs">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, PI, or department..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {['All', 'Scopus/WoS Journal', 'Patent Filed', 'Funded Grant', 'Consultancy'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCatFilter(c)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                    catFilter === c ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {c === 'Scopus/WoS Journal' ? 'Journals' : c}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold text-slate-500">
                  <th className="py-3 px-5">Title & Source</th>
                  <th className="py-3 px-4">PI / Dept</th>
                  <th className="py-3 px-4">Impact / Value</th>
                  <th className="py-3 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-5 max-w-md">
                      <p className="font-semibold text-slate-900">{r.title}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {r.category} · {r.agencyOrJournal}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">
                      {r.principalInvestigator}
                      <p className="text-[11px] text-slate-500">{r.department}</p>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-semibold text-slate-900 tabular-nums">
                      {r.amountOrImpact}
                    </td>
                    <td className={`py-3.5 px-5 ${getStatusColorClass(r.status)}`}>{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Log Research Output">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Publication / Grant / Patent Title</label>
            <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value as ResearchRecord['category'])} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white">
                <option value="Scopus/WoS Journal">Scopus/WoS Journal</option>
                <option value="Patent Filed">Patent Filed</option>
                <option value="Funded Grant">Funded Grant</option>
                <option value="Consultancy">Consultancy</option>
                <option value="Seed Money">Seed Money</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Department</label>
              <input type="text" value={department} onChange={(e) => setDepartment(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Principal Investigator / Author</label>
              <input type="text" value={pi} onChange={(e) => setPi(e.target.value)} placeholder="Dr. Rajeshwari Menon" className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Grant Amount / Impact Factor</label>
              <input type="text" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="₹ 18.0 Lakhs or IF: 7.2" className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Journal / Funding Agency</label>
            <input type="text" value={agency} onChange={(e) => setAgency(e.target.value)} placeholder="Elsevier / DST-SERB" className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg cursor-pointer">Cancel</button>
            <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer">Save Entry</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

/* ============================================================================
 * 17. EXTENSION ACTIVITIES
 * ========================================================================== */
export const ExtensionView: React.FC = () => {
  const { extensionActivities, addExtensionActivity, showToast } = useIQAC();
  const [unitFilter, setUnitFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [unit, setUnit] = useState<ExtensionActivity['unit']>('NSS');
  const [department, setDepartment] = useState('NSS Cell');
  const [location, setLocation] = useState('');
  const [volunteers, setVolunteers] = useState(65);
  const [beneficiaries, setBeneficiaries] = useState(320);

  const filtered = useMemo(
    () =>
      unitFilter === 'All'
        ? extensionActivities
        : extensionActivities.filter((e) => e.unit === unitFilter),
    [extensionActivities, unitFilter]
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addExtensionActivity({
      title: title.trim(),
      unit,
      department,
      date: '2026-12-20',
      location: location.trim() || 'Adopted Village Cluster',
      studentVolunteers: volunteers,
      beneficiaries,
      awardsOrOutcome: 'Geo-tagged community impact dossier logged',
      status: 'Scheduled',
    });
    setTitle('');
    setLocation('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Extension & Community Outreach"
        subtitle="Track NSS, NCC, Unnat Bharat Abhiyan, and Eco Club civic engagement programs mapped to NAAC Criterion 3.6."
        actions={
          <>
            <ExportButton
              onClick={() => {
                exportToCSV(
                  extensionActivities.map((e) => ({
                    Title: e.title,
                    Unit: e.unit,
                    Date: e.date,
                    Location: e.location,
                    Volunteers: e.studentVolunteers,
                    Beneficiaries: e.beneficiaries,
                    Status: e.status,
                  })),
                  'IQAC_Extension_Activities.csv'
                );
                showToast('Extension activities exported');
              }}
            />
            <PrimaryButton onClick={() => setModalOpen(true)}>
              <Plus className="w-3.5 h-3.5" />
              <span>Log Outreach Activity</span>
            </PrimaryButton>
          </>
        }
      />

      <StatStrip
        items={[
          { label: 'Outreach Programs', value: extensionActivities.length, meta: 'Academic Year 2025-26' },
          { label: 'Student Volunteers', value: extensionActivities.reduce((s, e) => s + e.studentVolunteers, 0).toLocaleString(), meta: 'NSS, NCC & UBA cadres', accent: true },
          { label: 'Community Beneficiaries', value: extensionActivities.reduce((s, e) => s + e.beneficiaries, 0).toLocaleString(), meta: 'Direct citizens impacted' },
          { label: 'Civic Recognitions', value: '4', meta: 'District & State commendations' },
        ]}
      />

      <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-100">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {['All', 'NSS', 'NCC', 'Unnat Bharat Abhiyan', 'Eco Club'].map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnitFilter(u)}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  unitFilter === u ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                {u}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold text-slate-500">
                <th className="py-3 px-5">Activity & Recognition</th>
                <th className="py-3 px-4">Unit / Location</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Volunteers</th>
                <th className="py-3 px-4 text-right">Beneficiaries</th>
                <th className="py-3 px-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.map((e) => (
                <tr key={e.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-5 max-w-md">
                    <p className="font-semibold text-slate-900">{e.title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{e.awardsOrOutcome}</p>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700">
                    {e.unit}
                    <p className="text-[11px] text-slate-500">{e.location}</p>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-600 tabular-nums">{e.date}</td>
                  <td className="py-3.5 px-4 text-right font-mono font-semibold tabular-nums">{e.studentVolunteers}</td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums">{e.beneficiaries}</td>
                  <td className={`py-3.5 px-5 ${getStatusColorClass(e.status)}`}>{e.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Log Extension Activity">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Activity Title</label>
            <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Cell / Unit</label>
              <select value={unit} onChange={(e) => setUnit(e.target.value as ExtensionActivity['unit'])} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white">
                <option value="NSS">NSS</option>
                <option value="NCC">NCC</option>
                <option value="Unnat Bharat Abhiyan">Unnat Bharat Abhiyan</option>
                <option value="Eco Club">Eco Club</option>
                <option value="Community Health Cell">Community Health Cell</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Location</label>
              <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Village / Community Center" className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Student Volunteers</label>
              <input type="number" value={volunteers} onChange={(e) => setVolunteers(Number(e.target.value))} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg tabular-nums" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Beneficiaries</label>
              <input type="number" value={beneficiaries} onChange={(e) => setBeneficiaries(Number(e.target.value))} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg tabular-nums" />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg cursor-pointer">Cancel</button>
            <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer">Save Activity</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

/* ============================================================================
 * 18. QUALITY INITIATIVES
 * ========================================================================== */
export const QualityInitiativesView: React.FC<{
  onOpenNewModal: () => void;
}> = ({ onOpenNewModal }) => {
  const { qualityInitiatives, updateInitiativeProgress, showToast } = useIQAC();
  const [catFilter, setCatFilter] = useState('All');

  const filtered = useMemo(
    () =>
      catFilter === 'All'
        ? qualityInitiatives
        : qualityInitiatives.filter((q) => q.category === catFilter),
    [qualityInitiatives, catFilter]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Quality Initiatives Tracker"
        subtitle="Manage strategic institutional quality programs, milestones, budget utilization, and measurable accreditation outcomes."
        actions={
          <>
            <ExportButton
              onClick={() => {
                exportToCSV(
                  qualityInitiatives.map((q) => ({
                    ID: q.id,
                    Title: q.title,
                    Category: q.category,
                    Lead: q.leadUnit,
                    Progress: `${q.progress}%`,
                    TargetDate: q.targetDate,
                    Status: q.status,
                  })),
                  'IQAC_Quality_Initiatives.csv'
                );
                showToast('Quality initiatives exported');
              }}
            />
            <PrimaryButton onClick={onOpenNewModal}>
              <Plus className="w-3.5 h-3.5" />
              <span>Launch Initiative</span>
            </PrimaryButton>
          </>
        }
      />

      <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-white border border-slate-200/90 rounded-lg">
        {['All', 'Accreditation Prep', 'OBE Automation', 'Curriculum Reform', 'Faculty Mentoring', 'Green Campus'].map(
          (c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCatFilter(c)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                catFilter === c ? 'bg-blue-600 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {c}
            </button>
          )
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filtered.map((q) => (
          <div
            key={q.id}
            className="bg-white border border-slate-200/90 rounded-xl p-6 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono text-blue-600 font-semibold">
                  {q.id} · {q.category}
                </span>
                <span className={getStatusColorClass(q.status)}>{q.status}</span>
              </div>
              <h3 className="text-base font-semibold text-slate-900 mt-2">{q.title}</h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{q.impactSummary}</p>
              <p className="text-[11px] text-slate-500 mt-3">
                Lead: {q.leadUnit} · Target: {q.targetDate} · Budget: {q.budgetUtilized}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Milestone Completion</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {q.progress}%
                </span>
              </div>
              <ProgressBar value={q.progress} tone={q.progress >= 90 ? 'emerald' : 'blue'} height="md" />
              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-slate-400">Adjust milestone %</span>
                <div className="flex items-center gap-1.5">
                  {[25, 50, 75, 100].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => updateInitiativeProgress(q.id, val)}
                      className={`px-2 py-0.5 text-[11px] font-mono rounded border cursor-pointer transition-colors ${
                        q.progress === val
                          ? 'border-blue-500 bg-blue-50 text-blue-700 font-semibold'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {val}%
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
