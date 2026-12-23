import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Lock,
  Upload,
  Download,
  Trash2,
  Bell,
  Briefcase,
  GraduationCap,
  Share2,
  Save,
  ExternalLink,
} from 'lucide-react';
import { veteranApi, documentApi } from '../api/endpoints.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { LoadingSkeleton, ErrorAlert } from '../components/StateViews.jsx';

export default function VeteranDashboardPage() {
  const { user, hydrate } = useAuth();
  const { addToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    branch: 'Indian Army',
    rank: '',
    tradeMos: '',
    yearsOfService: 0,
    dischargeYear: '',
    postingsText: '',
    coursesText: '',
    skillsText: '',
    preferredSector: '',
    city: '',
    state: '',
    bio: '',
    allowEmployerContactShare: false,
  });

  const [docForm, setDocForm] = useState({
    title: '',
    docType: 'Discharge Book',
    file: null,
  });
  const [uploading, setUploading] = useState(false);
  const [shareEmployerId, setShareEmployerId] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await veteranApi.dashboard();
      setData(res);
      const p = res.profile || {};
      setForm({
        name: res.user?.name || '',
        phone: res.user?.phone || '',
        branch: p.branch || 'Indian Army',
        rank: p.rank || '',
        tradeMos: p.tradeMos || '',
        yearsOfService: p.yearsOfService || 0,
        dischargeYear: p.dischargeYear || '',
        postingsText: (p.postings || []).join(', '),
        coursesText: (p.serviceCourses || []).join(', '),
        skillsText: (p.skills || []).join(', '),
        preferredSector: p.preferredSector || '',
        city: p.city || '',
        state: p.state || '',
        bio: p.bio || '',
        allowEmployerContactShare: Boolean(p.allowEmployerContactShare),
      });
      if (res.approvedEmployers?.length && !shareEmployerId) {
        setShareEmployerId(res.approvedEmployers[0].user);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load veteran dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const splitCsv = (s) => s.split(',').map((x) => x.trim()).filter(Boolean);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await veteranApi.updateProfile({
        name: form.name,
        phone: form.phone,
        branch: form.branch,
        rank: form.rank,
        tradeMos: form.tradeMos,
        yearsOfService: Number(form.yearsOfService) || 0,
        dischargeYear: form.dischargeYear ? Number(form.dischargeYear) : null,
        postings: splitCsv(form.postingsText),
        serviceCourses: splitCsv(form.coursesText),
        skills: splitCsv(form.skillsText),
        preferredSector: form.preferredSector,
        city: form.city,
        state: form.state,
        bio: form.bio,
        allowEmployerContactShare: form.allowEmployerContactShare,
      });
      await hydrate();
      await loadDashboard();
      addToast('Service profile & privacy settings updated', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleUploadDoc = async (e) => {
    e.preventDefault();
    if (!docForm.file) {
      addToast('Please select a PDF, JPG, or PNG file (max 2 MB)', 'error');
      return;
    }
    if (docForm.file.size > 2 * 1024 * 1024) {
      addToast('File exceeds the 2 MB maximum limit', 'error');
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('title', docForm.title || docForm.file.name);
      fd.append('docType', docForm.docType);
      fd.append('file', docForm.file);
      await documentApi.upload(fd);
      setDocForm({ title: '', docType: 'Discharge Book', file: null });
      addToast('Document encrypted with AES-256-GCM and stored in MongoDB vault', 'success');
      loadDashboard();
    } catch (err) {
      addToast(err.response?.data?.message || 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (doc) => {
    try {
      const blob = await documentApi.downloadBlob(doc._id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = doc.originalName || doc.title;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      addToast(err.response?.data?.message || 'Download unauthorized or failed', 'error');
    }
  };

  const handleShareDoc = async (docId, share = true) => {
    if (!shareEmployerId) {
      addToast('No approved employer available to share with yet', 'error');
      return;
    }
    try {
      await documentApi.share(docId, { employerUserId: shareEmployerId, share });
      addToast(share ? 'Document access granted to selected employer' : 'Document access revoked', 'success');
      loadDashboard();
    } catch (err) {
      addToast(err.response?.data?.message || 'Sharing update failed', 'error');
    }
  };

  const handleDeleteDoc = async (docId) => {
    try {
      await documentApi.delete(docId);
      addToast('Encrypted document deleted', 'success');
      loadDashboard();
    } catch (err) {
      addToast(err.response?.data?.message || 'Delete failed', 'error');
    }
  };

  const handleMarkRead = async () => {
    await veteranApi.markRead();
    loadDashboard();
  };

  if (loading && !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 w-full">
        <LoadingSkeleton rows={5} />
      </div>
    );
  }

  const profile = data?.profile || {};
  const vStatus = profile.verificationStatus || 'pending';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full space-y-6">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900">{data?.user?.name}</h1>
            {user?.isDemoAccount && (
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                Demo account
              </span>
            )}
            <span
              className={`text-xs font-bold px-3 py-0.5 rounded-full border ${
                vStatus === 'verified'
                  ? 'bg-lime-100 text-lime-900 border-lime-300'
                  : vStatus === 'rejected'
                  ? 'bg-red-100 text-red-900 border-red-300'
                  : 'bg-amber-100 text-amber-900 border-amber-300'
              }`}
            >
              Service Verification: {vStatus.toUpperCase()}
            </span>
          </div>
          <p className="text-xs text-slate-600 mt-1">
            {profile.branch || 'Branch unset'} · {profile.rank || 'Rank unset'} · {profile.tradeMos || 'Trade/MOS unset'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/skill-mapper" className="px-4 py-2 rounded-xl bg-slate-950 text-white text-xs font-bold hover:bg-blue-950">
            Open Skill Mapper
          </Link>
          <Link to="/jobs" className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold hover:bg-amber-400">
            Browse Jobs
          </Link>
        </div>
      </div>

      <ErrorAlert message={error} onRetry={loadDashboard} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <p className="text-xs text-slate-500 font-semibold">Mapped Roles</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{profile.mappedRoles?.length || 0}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <p className="text-xs text-slate-500 font-semibold">Encrypted Documents</p>
          <p className="text-2xl font-extrabold text-blue-900 mt-1">{data?.documents?.length || 0}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <p className="text-xs text-slate-500 font-semibold">Course Enrolments</p>
          <p className="text-2xl font-extrabold text-lime-900 mt-1">{data?.enrolments?.length || 0}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <p className="text-xs text-slate-500 font-semibold">Job Applications</p>
          <p className="text-2xl font-extrabold text-amber-700 mt-1">{data?.applications?.length || 0}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Profile & Service History Form */}
        <form onSubmit={handleSaveProfile} className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-lime-900" /> Service History &amp; Privacy Controls
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone (Protected by Default)</label>
              <input type="text" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Service Branch</label>
              <select value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="Indian Army">Indian Army</option>
                <option value="Indian Navy">Indian Navy</option>
                <option value="Indian Air Force">Indian Air Force</option>
                <option value="Territorial Army / Other ESM">Territorial Army / Other ESM</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Rank at Release</label>
              <input type="text" value={form.rank} onChange={(e) => setForm({ ...form, rank: e.target.value })} placeholder="e.g. Havildar / Petty Officer / Sergeant" className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Trade / MOS / Branch Stream</label>
              <input type="text" value={form.tradeMos} onChange={(e) => setForm({ ...form, tradeMos: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Service Years</label>
                <input type="number" min="0" max="50" value={form.yearsOfService} onChange={(e) => setForm({ ...form, yearsOfService: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Discharge Year</label>
                <input type="number" value={form.dischargeYear} onChange={(e) => setForm({ ...form, dischargeYear: e.target.value })} placeholder="2026" className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Postings (comma-separated)</label>
              <input type="text" value={form.postingsText} onChange={(e) => setForm({ ...form, postingsText: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Service Courses (comma-separated)</label>
              <input type="text" value={form.coursesText} onChange={(e) => setForm({ ...form, coursesText: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Skills (comma-separated)</label>
              <input type="text" value={form.skillsText} onChange={(e) => setForm({ ...form, skillsText: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
              <input type="text" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">State</label>
              <input type="text" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Career Transition Summary</label>
            <textarea rows={2} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>

          <label className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={form.allowEmployerContactShare}
              onChange={(e) => setForm({ ...form, allowEmployerContactShare: e.target.checked })}
              className="mt-0.5"
            />
            <span className="text-xs text-slate-700">
              <strong>Privacy Consent:</strong> Allow approved employers browsing talent search to view my email and phone number. (When unchecked, contact details remain hidden until you apply to a job.)
            </span>
          </label>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-950 hover:bg-lime-900 text-white text-sm font-bold cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Service Profile'}
          </button>
        </form>

        {/* AES-256-GCM Encrypted Document Vault & Notifications */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <Lock className="w-4 h-4 text-amber-600" /> AES-256-GCM Document Vault
              </h2>
              <span className="text-[11px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">Max 2 MB</span>
            </div>

            <form onSubmit={handleUploadDoc} className="space-y-2.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <input
                type="text"
                value={docForm.title}
                onChange={(e) => setDocForm({ ...docForm, title: e.target.value })}
                placeholder="Document title (e.g. Signals Trade Certificate)"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={docForm.docType}
                  onChange={(e) => setDocForm({ ...docForm, docType: e.target.value })}
                  className="px-2.5 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  <option value="Discharge Book">Discharge Book</option>
                  <option value="Trade Certificate">Trade Certificate</option>
                  <option value="PPO">PPO</option>
                  <option value="Service Record">Service Record</option>
                  <option value="Resume">Resume</option>
                  <option value="Other">Other</option>
                </select>
                <input
                  type="file"
                  accept="application/pdf,image/jpeg,image/png"
                  onChange={(e) => setDocForm({ ...docForm, file: e.target.files?.[0] || null })}
                  className="text-xs file:mr-2 file:py-1 file:px-2 file:rounded-lg file:border-0 file:bg-slate-900 file:text-white file:text-xs cursor-pointer"
                />
              </div>
              <button
                type="submit"
                disabled={uploading}
                className="w-full py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5" /> {uploading ? 'Encrypting...' : 'Upload Encrypted Document'}
              </button>
            </form>

            {data?.approvedEmployers?.length > 0 && (
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold text-slate-600 shrink-0">Share target:</span>
                <select
                  value={shareEmployerId}
                  onChange={(e) => setShareEmployerId(e.target.value)}
                  className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  {data.approvedEmployers.map((emp) => (
                    <option key={emp.user} value={emp.user}>{emp.companyName}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {(data?.documents || []).map((doc) => (
                <div key={doc._id} className="p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 truncate">{doc.title}</div>
                    <div className="text-[11px] text-slate-500">
                      {doc.docType} · {(doc.sizeBytes / 1024).toFixed(1)} KB · {doc.verificationStatus} · Shared: {doc.sharedWithEmployers?.length || 0}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button type="button" onClick={() => handleDownload(doc)} title="Decrypt & Download" className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 cursor-pointer">
                      <Download className="w-3.5 h-3.5 text-slate-800" />
                    </button>
                    <button type="button" onClick={() => handleShareDoc(doc._id, true)} title="Share with selected employer" className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 cursor-pointer">
                      <Share2 className="w-3.5 h-3.5 text-blue-900" />
                    </button>
                    <button type="button" onClick={() => handleDeleteDoc(doc._id)} title="Delete document" className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5 text-red-700" />
                    </button>
                  </div>
                </div>
              ))}
              {(!data?.documents || data.documents.length === 0) && (
                <p className="text-xs text-slate-500 text-center py-3">No documents uploaded yet.</p>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <Bell className="w-4 h-4 text-blue-900" /> Notifications
              </h2>
              <button type="button" onClick={handleMarkRead} className="text-xs font-semibold text-blue-900 hover:underline cursor-pointer">
                Mark all read
              </button>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {(data?.notifications || []).map((n) => (
                <div key={n._id} className={`p-2.5 rounded-xl border text-xs ${n.isRead ? 'bg-slate-50 border-slate-200' : 'bg-amber-50 border-amber-200'}`}>
                  <div className="font-bold text-slate-900">{n.title}</div>
                  <div className="text-slate-600 mt-0.5">{n.message}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Mapped Qualifications, Enrolments, Applications */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-lime-900" /> Saved &amp; Enrolled Training Programs
          </h3>
          {(data?.enrolments || []).length === 0 ? (
            <p className="text-xs text-slate-500">No training programs saved or enrolled yet. Visit Training Programs to pick DGR/NSQF courses.</p>
          ) : (
            <div className="space-y-2">
              {data.enrolments.map((en) => (
                <div key={en._id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="font-bold text-slate-900">{en.program?.title}</div>
                    <div className="text-slate-600">{en.program?.provider} · {en.status.toUpperCase()}</div>
                  </div>
                  {en.program?.sourceUrl && (
                    <a href={en.program.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-blue-900 font-bold inline-flex items-center gap-1 shrink-0">
                      Source <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-amber-600" /> My Job Applications
          </h3>
          {(data?.applications || []).length === 0 ? (
            <p className="text-xs text-slate-500">No portal job applications submitted yet. Visit the Job Board to apply.</p>
          ) : (
            <div className="space-y-2">
              {data.applications.map((app) => (
                <div key={app._id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{app.job?.title}</span>
                    <span className="px-2 py-0.5 rounded-full bg-blue-950 text-white font-bold uppercase text-[10px]">
                      {app.status}
                    </span>
                  </div>
                  <div className="text-slate-600">{app.job?.organization} · {app.job?.location}</div>
                  {app.statusUpdates?.length > 0 && (
                    <div className="text-[11px] text-slate-700 bg-white px-2.5 py-1.5 rounded-lg border border-slate-200">
                      Latest update: {app.statusUpdates[app.statusUpdates.length - 1].message}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
