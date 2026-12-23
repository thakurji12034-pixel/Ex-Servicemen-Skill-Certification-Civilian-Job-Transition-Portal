import { useEffect, useState } from 'react';
import { Building2, Plus, Search, Download, Lock, Trash2, CheckCircle2 } from 'lucide-react';
import { employerApi, documentApi } from '../api/endpoints.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { LoadingSkeleton, ErrorAlert } from '../components/StateViews.jsx';

export default function EmployerDashboardPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [tab, setTab] = useState('jobs');
  const [data, setData] = useState(null);
  const [veterans, setVeterans] = useState([]);
  const [vetFilter, setVetFilter] = useState({ branch: 'All', search: '', city: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [jobForm, setJobForm] = useState({
    title: '',
    location: '',
    sector: 'IT, Telecom & Cyber Security',
    employmentType: 'Full-Time',
    salaryOrPayScale: '',
    closingDate: '',
    esmReservationNotes: 'Ex-Servicemen Preferred',
    requiredSkillsText: '',
    description: '',
  });
  const [statusUpdates, setStatusUpdates] = useState({});

  const [profileForm, setProfileForm] = useState({
    companyName: '',
    industry: '',
    location: '',
    website: '',
    registrationId: '',
    description: '',
  });

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const dash = await employerApi.dashboard();
      setData(dash);
      const p = dash.profile || {};
      setProfileForm({
        companyName: p.companyName || '',
        industry: p.industry || '',
        location: p.location || '',
        website: p.website || '',
        registrationId: p.registrationId || '',
        description: p.description || '',
      });
      if (p.approvalStatus === 'approved') {
        const vRes = await employerApi.searchVeterans(vetFilter);
        setVeterans(vRes.veterans || []);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load employer dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreateJob = async (e) => {
    e.preventDefault();
    try {
      await employerApi.createJob({
        ...jobForm,
        requiredSkills: jobForm.requiredSkillsText.split(',').map((s) => s.trim()).filter(Boolean),
      });
      addToast('Job posted on portal!', 'success');
      setJobForm({
        title: '',
        location: '',
        sector: 'IT, Telecom & Cyber Security',
        employmentType: 'Full-Time',
        salaryOrPayScale: '',
        closingDate: '',
        esmReservationNotes: 'Ex-Servicemen Preferred',
        requiredSkillsText: '',
        description: '',
      });
      loadAll();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to post job', 'error');
    }
  };

  const handleDeleteJob = async (id) => {
    try {
      await employerApi.deleteJob(id);
      addToast('Job removed', 'success');
      loadAll();
    } catch (err) {
      addToast(err.response?.data?.message || 'Delete failed', 'error');
    }
  };

  const handleAppStatus = async (appId) => {
    const entry = statusUpdates[appId] || { status: 'shortlisted', message: 'Profile shortlisted for review' };
    try {
      await employerApi.updateAppStatus(appId, entry);
      addToast(`Application updated to ${entry.status}`, 'success');
      loadAll();
    } catch (err) {
      addToast(err.response?.data?.message || 'Update failed', 'error');
    }
  };

  const handleSearchVeterans = async (e) => {
    e.preventDefault();
    try {
      const res = await employerApi.searchVeterans(vetFilter);
      setVeterans(res.veterans || []);
    } catch (err) {
      addToast(err.response?.data?.message || 'Search failed', 'error');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      await employerApi.updateProfile(profileForm);
      addToast('Employer profile updated', 'success');
      loadAll();
    } catch (err) {
      addToast(err.response?.data?.message || 'Update failed', 'error');
    }
  };

  const handleDownloadSharedDoc = async (doc) => {
    try {
      const blob = await documentApi.downloadBlob(doc._id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = doc.title || 'shared-document';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      addToast(err.response?.data?.message || 'Not authorized to download this document', 'error');
    }
  };

  if (loading && !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 w-full">
        <LoadingSkeleton rows={5} />
      </div>
    );
  }

  const profile = data?.profile || {};
  const approved = profile.approvalStatus === 'approved';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full space-y-6">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Building2 className="w-6 h-6 text-blue-900" />
            <h1 className="text-2xl font-extrabold text-slate-900">{profile.companyName || 'Employer Dashboard'}</h1>
            {user?.isDemoAccount && (
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                Demo account
              </span>
            )}
            <span
              className={`text-xs font-bold px-3 py-0.5 rounded-full border ${
                approved
                  ? 'bg-lime-100 text-lime-900 border-lime-300'
                  : profile.approvalStatus === 'rejected'
                  ? 'bg-red-100 text-red-900 border-red-300'
                  : 'bg-amber-100 text-amber-900 border-amber-300'
              }`}
            >
              {(profile.approvalStatus || 'pending').toUpperCase()}
            </span>
          </div>
          <p className="text-xs text-slate-600 mt-1">{profile.industry} · {profile.location}</p>
        </div>
      </div>

      {!approved && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 text-xs sm:text-sm">
          Your employer organization is awaiting administrator approval. Once approved, you can post jobs and search verified veteran profiles.
        </div>
      )}

      <ErrorAlert message={error} onRetry={loadAll} />

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {[
          ['jobs', `Posted Jobs (${data?.jobs?.length || 0})`],
          ['applications', `Applications (${data?.applications?.length || 0})`],
          ['veterans', `Verified Veteran Search (${veterans.length})`],
          ['profile', 'Company Profile'],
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

      {tab === 'jobs' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={handleCreateJob} className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 space-y-3 h-fit">
            <h2 className="font-bold text-base text-slate-900 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-amber-600" /> Post Veteran-Friendly Job
            </h2>
            <input type="text" required value={jobForm.title} onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })} placeholder="Job Title (e.g. NOC Operations Lead)" className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <input type="text" required value={jobForm.location} onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })} placeholder="City / Location" className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              <input type="text" required value={jobForm.sector} onChange={(e) => setJobForm({ ...jobForm, sector: e.target.value })} placeholder="Sector" className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select value={jobForm.employmentType} onChange={(e) => setJobForm({ ...jobForm, employmentType: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="Full-Time">Full-Time</option>
                <option value="Contractual">Contractual</option>
                <option value="Part-Time">Part-Time</option>
              </select>
              <input type="text" value={jobForm.closingDate} onChange={(e) => setJobForm({ ...jobForm, closingDate: e.target.value })} placeholder="Closing (YYYY-MM-DD)" className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <input type="text" value={jobForm.requiredSkillsText} onChange={(e) => setJobForm({ ...jobForm, requiredSkillsText: e.target.value })} placeholder="Required skills (comma-separated)" className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            <textarea rows={3} required value={jobForm.description} onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })} placeholder="Role summary & responsibilities" className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            <button type="submit" disabled={!approved} className="w-full py-2.5 rounded-xl bg-slate-950 hover:bg-blue-950 text-white font-bold text-sm cursor-pointer disabled:opacity-50">
              Publish Job Opening
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {(data?.jobs || []).length === 0 ? (
              <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-sm text-slate-500">
                No jobs posted by your organization yet.
              </div>
            ) : (
              data.jobs.map((j) => (
                <div key={j._id} className="bg-white p-5 rounded-2xl border border-slate-200 flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-slate-900">{j.title}</h3>
                    <p className="text-xs text-slate-600">{j.location} · {j.sector} · {j.employmentType}</p>
                    <p className="text-xs text-slate-700 mt-2">{j.description}</p>
                  </div>
                  <button type="button" onClick={() => handleDeleteJob(j._id)} className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 cursor-pointer shrink-0">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'applications' && (
        <div className="space-y-4">
          {(data?.applications || []).length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-sm text-slate-500">
              No veteran applications received yet.
            </div>
          ) : (
            data.applications.map((app) => {
              const cur = statusUpdates[app._id] || { status: app.status, message: '' };
              return (
                <div key={app._id} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-base text-slate-900">{app.veteran?.name} — applied for {app.job?.title}</div>
                      <div className="text-xs text-slate-600">
                        {app.veteranProfile?.branch} · {app.veteranProfile?.rank} · {app.veteranProfile?.tradeMos}
                      </div>
                      <div className="text-xs text-slate-700 mt-1">
                        {app.veteran?.contactHidden ? (
                          <span className="inline-flex items-center gap-1 text-amber-800 bg-amber-50 px-2 py-0.5 rounded"><Lock className="w-3 h-3" /> Contact hidden until veteran consents</span>
                        ) : (
                          <span>Email: <strong>{app.veteran?.email}</strong> · Phone: <strong>{app.veteran?.phone || 'N/A'}</strong></span>
                        )}
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-blue-950 text-white text-xs font-bold uppercase">{app.status}</span>
                  </div>

                  {app.coverNote && <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200">{app.coverNote}</p>}

                  {app.sharedDocuments?.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {app.sharedDocuments.map((d) => (
                        <button key={d._id} type="button" onClick={() => handleDownloadSharedDoc(d)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-900 text-xs font-semibold border border-blue-200 cursor-pointer">
                          <Download className="w-3.5 h-3.5" /> View {d.title} ({d.docType})
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-100">
                    <select
                      value={cur.status}
                      onChange={(e) => setStatusUpdates((m) => ({ ...m, [app._id]: { ...cur, status: e.target.value } }))}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                    >
                      <option value="submitted">Submitted</option>
                      <option value="shortlisted">Shortlisted</option>
                      <option value="interview">Interview</option>
                      <option value="hired">Hired (Successful Placement)</option>
                      <option value="rejected">Rejected</option>
                    </select>
                    <input
                      type="text"
                      value={cur.message}
                      onChange={(e) => setStatusUpdates((m) => ({ ...m, [app._id]: { ...cur, message: e.target.value } }))}
                      placeholder="Message-style status note for veteran..."
                      className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleAppStatus(app._id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-lime-900 text-white text-xs font-bold cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Update Status
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'veterans' && (
        <div className="space-y-4">
          <form onSubmit={handleSearchVeterans} className="bg-white p-4 rounded-2xl border border-slate-200 grid sm:grid-cols-4 gap-3">
            <select value={vetFilter.branch} onChange={(e) => setVetFilter({ ...vetFilter, branch: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
              <option value="All">All Branches</option>
              <option value="Indian Army">Indian Army</option>
              <option value="Indian Navy">Indian Navy</option>
              <option value="Indian Air Force">Indian Air Force</option>
            </select>
            <input type="text" value={vetFilter.search} onChange={(e) => setVetFilter({ ...vetFilter, search: e.target.value })} placeholder="Trade, rank, skill..." className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            <input type="text" value={vetFilter.city} onChange={(e) => setVetFilter({ ...vetFilter, city: e.target.value })} placeholder="City..." className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            <button type="submit" className="px-4 py-2 rounded-xl bg-slate-950 text-white text-sm font-bold cursor-pointer inline-flex items-center justify-center gap-1.5">
              <Search className="w-4 h-4" /> Search Veterans
            </button>
          </form>

          <div className="grid md:grid-cols-2 gap-4">
            {veterans.map((v) => (
              <div key={v._id} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-bold text-slate-900">
                      {v.name} {v.isDemoAccount ? '(Demo account)' : ''}
                    </div>
                    <div className="text-xs text-slate-600">{v.branch} · {v.rank} · {v.tradeMos}</div>
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-lime-100 text-lime-900">Verified</span>
                </div>
                <p className="text-xs text-slate-600">Location: {v.city || '—'}, {v.state || '—'} · Service: {v.yearsOfService} yrs</p>
                <div className="flex flex-wrap gap-1.5">
                  {(v.skills || []).map((s) => (
                    <span key={s} className="text-[11px] px-2 py-0.5 rounded bg-slate-100 border border-slate-200">{s}</span>
                  ))}
                </div>
                <div className="pt-2 border-t border-slate-100 text-xs">
                  {v.contactHidden ? (
                    <span className="inline-flex items-center gap-1 text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                      <Lock className="w-3.5 h-3.5" /> Contact hidden by privacy-by-default until veteran consents or applies
                    </span>
                  ) : (
                    <span>Email: <strong>{v.email}</strong> · Phone: <strong>{v.phone || 'N/A'}</strong></span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3 max-w-2xl">
          <h2 className="font-bold text-base text-slate-900">Organization Details</h2>
          <input type="text" value={profileForm.companyName} onChange={(e) => setProfileForm({ ...profileForm, companyName: e.target.value })} placeholder="Company Name" className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <div className="grid grid-cols-2 gap-3">
            <input type="text" value={profileForm.industry} onChange={(e) => setProfileForm({ ...profileForm, industry: e.target.value })} placeholder="Industry" className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            <input type="text" value={profileForm.location} onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })} placeholder="Location" className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <input type="text" value={profileForm.website} onChange={(e) => setProfileForm({ ...profileForm, website: e.target.value })} placeholder="Official Website URL" className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <textarea rows={3} value={profileForm.description} onChange={(e) => setProfileForm({ ...profileForm, description: e.target.value })} placeholder="Company description" className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-slate-950 text-white text-sm font-bold cursor-pointer">Save Organization Profile</button>
        </form>
      )}
    </div>
  );
}
