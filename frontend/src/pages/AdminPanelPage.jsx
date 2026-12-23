import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { ShieldCheck, CheckCircle2, XCircle, Download, Ban } from 'lucide-react';
import { adminApi, documentApi } from '../api/endpoints.js';
import { useToast } from '../context/ToastContext.jsx';
import { LoadingSkeleton, ErrorAlert } from '../components/StateViews.jsx';

const PIE_COLORS = ['#1E3A8A', '#D97706', '#0F766E', '#3F6212', '#DC2626'];

export default function AdminPanelPage() {
  const { addToast } = useToast();
  const [tab, setTab] = useState('analytics');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [analytics, setAnalytics] = useState(null);
  const [veterans, setVeterans] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [employers, setEmployers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [an, vet, emp, jb, us, lg] = await Promise.all([
        adminApi.analytics(),
        adminApi.veterans(),
        adminApi.employers(),
        adminApi.jobs(),
        adminApi.users(),
        adminApi.logs(),
      ]);
      setAnalytics(an);
      setVeterans(vet.veterans || []);
      setDocuments(vet.documents || []);
      setEmployers(emp.employers || []);
      setJobs(jb.jobs || []);
      setUsers(us.users || []);
      setLogs(lg.logs || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load admin console');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleVerifyVeteran = async (id, verificationStatus) => {
    try {
      await adminApi.verifyVeteran(id, { verificationStatus });
      addToast(`Veteran marked ${verificationStatus}`, 'success');
      loadAll();
    } catch (err) {
      addToast(err.response?.data?.message || 'Verification failed', 'error');
    }
  };

  const handleVerifyDoc = async (id, verificationStatus) => {
    try {
      await adminApi.verifyDocument(id, { verificationStatus });
      addToast(`Document marked ${verificationStatus}`, 'success');
      loadAll();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed', 'error');
    }
  };

  const handleApproveEmployer = async (id, approvalStatus) => {
    try {
      await adminApi.approveEmployer(id, { approvalStatus });
      addToast(`Employer ${approvalStatus}`, 'success');
      loadAll();
    } catch (err) {
      addToast(err.response?.data?.message || 'Action failed', 'error');
    }
  };

  const handleToggleUser = async (u) => {
    const next = u.status === 'active' ? 'blocked' : 'active';
    try {
      await adminApi.updateUserStatus(u._id, next);
      addToast(`${u.email} ${next}`, 'success');
      loadAll();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed', 'error');
    }
  };

  const handleDownloadDoc = async (doc) => {
    try {
      const blob = await documentApi.downloadBlob(doc._id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = doc.originalName || doc.title;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      addToast(err.response?.data?.message || 'Download failed', 'error');
    }
  };

  if (loading && !analytics) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 w-full">
        <LoadingSkeleton rows={5} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-amber-600" /> Admin Verification &amp; Platform Governance
        </h1>
        <p className="text-sm text-slate-600">
          Verify veteran service records &amp; encrypted documents, approve employers, monitor KPIs, and manage users.
        </p>
      </div>

      <ErrorAlert message={error} onRetry={loadAll} />

      {analytics && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <p className="text-xs text-slate-500 font-semibold">Registered Veterans</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{analytics.kpis.registeredVeterans}</p>
            <p className="text-[11px] text-lime-900 mt-0.5">{analytics.kpis.verifiedVeterans} verified</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <p className="text-xs text-slate-500 font-semibold">Employers on Platform</p>
            <p className="text-2xl font-extrabold text-blue-900 mt-1">{analytics.kpis.employersUsingPlatform}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">{analytics.kpis.approvedEmployers} approved</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <p className="text-xs text-slate-500 font-semibold">Applications Submitted</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{analytics.kpis.jobApplicationsSubmitted}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">{analytics.kpis.openJobsCount} open listings</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <p className="text-xs text-slate-500 font-semibold">Training Enrolments</p>
            <p className="text-2xl font-extrabold text-amber-700 mt-1">{analytics.kpis.certificationEnrolments}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">{analytics.kpis.totalTrainingPrograms} courses listed</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm col-span-2 lg:col-span-1">
            <p className="text-xs text-slate-500 font-semibold">Successful Placements</p>
            <p className="text-2xl font-extrabold text-lime-900 mt-1">{analytics.kpis.successfulPlacements}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Marked hired</p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {[
          ['analytics', 'KPIs & Charts'],
          ['veterans', `Verify Veterans (${veterans.length})`],
          ['employers', `Approve Employers (${employers.length})`],
          ['jobs', `Jobs & External Notices (${jobs.length})`],
          ['users', `Users & Audit Logs`],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
              tab === id ? 'bg-slate-950 text-white' : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'analytics' && analytics && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200 min-w-0">
            <h2 className="font-bold text-slate-900 mb-3">Open Job Listings by Sector</h2>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.charts.jobsBySector}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="sector" tick={{ fontSize: 10 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" name="Open Jobs" fill="#1E3A8A" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 min-w-0">
            <h2 className="font-bold text-slate-900 mb-3">Registered Veterans by Service Branch</h2>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={analytics.charts.veteranByBranch} dataKey="count" nameKey="branch" cx="50%" cy="50%" innerRadius={48} outerRadius={84} label>
                    {analytics.charts.veteranByBranch.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {tab === 'veterans' && (
        <div className="space-y-6">
          <div className="space-y-3">
            <h2 className="font-bold text-base text-slate-900">Veteran Service Profiles</h2>
            {veterans.map((v) => (
              <div key={v._id} className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-bold text-sm text-slate-900">
                    {v.user?.name} {v.user?.isDemoAccount ? '(Demo account)' : ''}
                  </div>
                  <div className="text-slate-600">{v.branch} · {v.rank} · {v.tradeMos} · Status: <strong>{v.verificationStatus}</strong></div>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => handleVerifyVeteran(v._id, 'verified')} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-lime-900 text-white font-bold cursor-pointer">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Verify
                  </button>
                  <button type="button" onClick={() => handleVerifyVeteran(v._id, 'rejected')} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-700 text-white font-bold cursor-pointer">
                    <XCircle className="w-3.5 h-3.5" /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <h2 className="font-bold text-base text-slate-900">Uploaded Encrypted Documents (Admin Review)</h2>
            {documents.length === 0 ? (
              <p className="text-xs text-slate-500 bg-white p-4 rounded-xl border border-slate-200">No documents uploaded yet.</p>
            ) : (
              documents.map((d) => (
                <div key={d._id} className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-bold text-slate-900">{d.title} ({d.docType})</div>
                    <div className="text-slate-600">Owner: {d.owner?.name} · Status: {d.verificationStatus}</div>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => handleDownloadDoc(d)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 font-semibold cursor-pointer">
                      <Download className="w-3.5 h-3.5" /> Decrypt &amp; Inspect
                    </button>
                    <button type="button" onClick={() => handleVerifyDoc(d._id, 'verified')} className="px-3 py-1.5 rounded-lg bg-lime-900 text-white font-bold cursor-pointer">
                      Mark Verified
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'employers' && (
        <div className="space-y-3">
          {employers.map((emp) => (
            <div key={emp._id} className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-bold text-sm text-slate-900">
                  {emp.companyName} {emp.user?.isDemoAccount ? '(Demo account)' : ''}
                </div>
                <div className="text-slate-600">{emp.industry} · {emp.location} · Status: <strong>{emp.approvalStatus}</strong></div>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => handleApproveEmployer(emp._id, 'approved')} className="px-3 py-1.5 rounded-lg bg-lime-900 text-white font-bold cursor-pointer">
                  Approve
                </button>
                <button type="button" onClick={() => handleApproveEmployer(emp._id, 'rejected')} className="px-3 py-1.5 rounded-lg bg-red-700 text-white font-bold cursor-pointer">
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'jobs' && (
        <div className="space-y-2.5">
          {jobs.map((j) => (
            <div key={j._id} className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-bold text-slate-900">{j.title}</div>
                <div className="text-slate-600">{j.organization} · {j.isExternal ? 'External listing' : 'Portal Employer'} · {j.sourceName}</div>
              </div>
              <button
                type="button"
                onClick={async () => { await adminApi.deleteJob(j._id); addToast('Job removed', 'success'); loadAll(); }}
                className="px-3 py-1.5 rounded-lg bg-red-50 text-red-700 font-bold cursor-pointer"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'users' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-2">
            <h2 className="font-bold text-base text-slate-900">User Accounts</h2>
            {users.map((u) => (
              <div key={u._id} className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-slate-900">{u.name} ({u.role})</div>
                  <div className="text-slate-600">{u.email} · {u.status}</div>
                </div>
                {u.role !== 'admin' && (
                  <button type="button" onClick={() => handleToggleUser(u)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 font-semibold cursor-pointer">
                    <Ban className="w-3.5 h-3.5" /> {u.status === 'active' ? 'Block' : 'Unblock'}
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="space-y-2">
            <h2 className="font-bold text-base text-slate-900">Security &amp; Verification Audit Logs</h2>
            <div className="space-y-1.5 max-h-96 overflow-y-auto">
              {logs.map((l) => (
                <div key={l._id} className="bg-white p-3 rounded-xl border border-slate-200 text-xs">
                  <div className="font-bold text-blue-950">{l.action}</div>
                  <div className="text-slate-600">{l.actorEmail || 'system'} · {l.details}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
