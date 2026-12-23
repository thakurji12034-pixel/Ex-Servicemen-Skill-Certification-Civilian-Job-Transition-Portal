import { useEffect, useState } from 'react';
import { Briefcase, Search, ExternalLink, MapPin, Calendar, Send } from 'lucide-react';
import { publicApi, veteranApi, documentApi } from '../api/endpoints.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import SourceBadge from '../components/SourceBadge.jsx';
import { LoadingSkeleton, ErrorAlert, EmptyState } from '../components/StateViews.jsx';

export default function JobBoardPage() {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [jobs, setJobs] = useState([]);
  const [sectors, setSectors] = useState([]);
  const [myApps, setMyApps] = useState([]);
  const [myDocs, setMyDocs] = useState([]);
  const [filters, setFilters] = useState({
    search: '',
    listingType: 'All',
    sector: 'All',
    location: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [applyJobId, setApplyJobId] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [selectedDocIds, setSelectedDocIds] = useState([]);
  const [consentContactShare, setConsentContactShare] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadJobs = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await publicApi.jobs({
        ...filters,
        listingType: filters.listingType === 'All' ? undefined : filters.listingType,
        limit: 30,
      });
      setJobs(data.jobs || []);
      setSectors(data.sectors || []);

      if (user?.role === 'veteran') {
        const [dash, docsRes] = await Promise.all([veteranApi.dashboard(), documentApi.list()]);
        setMyApps(dash.applications || []);
        setMyDocs(docsRes.documents || []);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load job board');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, [filters.listingType, filters.sector, user?.role]);

  const appliedJobIds = new Set(myApps.map((a) => String(a.job?._id || a.job)));

  const toggleDoc = (id) => {
    setSelectedDocIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await veteranApi.applyJob(applyJobId, {
        coverNote,
        sharedDocumentIds: selectedDocIds,
        consentContactShare,
      });
      addToast('Application submitted with your service profile!', 'success');
      setApplyJobId('');
      setCoverNote('');
      setSelectedDocIds([]);
      loadJobs();
    } catch (err) {
      addToast(err.response?.data?.message || 'Application failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center gap-2">
          <Briefcase className="w-7 h-7 text-amber-600" /> Veteran Job Board &amp; Official Recruitment Notices
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Verified official ESM notifications are clearly marked <strong>External listing</strong> with direct official apply links. Portal employer roles support direct applications with optional encrypted document sharing.
        </p>
      </div>

      <form
        onSubmit={(e) => { e.preventDefault(); loadJobs(); }}
        className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm grid sm:grid-cols-2 lg:grid-cols-5 gap-3"
      >
        <div className="lg:col-span-2 flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-300">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
            placeholder="Search ECHS, CRPF, DGR Job Fair, NOC, Security..."
            className="w-full text-sm outline-none"
          />
        </div>
        <select
          value={filters.listingType}
          onChange={(e) => setFilters((f) => ({ ...f, listingType: e.target.value }))}
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
        >
          <option value="All">All Listings</option>
          <option value="external">External Official Notices Only</option>
          <option value="platform">Registered Portal Employers</option>
        </select>
        <select
          value={filters.sector}
          onChange={(e) => setFilters((f) => ({ ...f, sector: e.target.value }))}
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
        >
          <option value="All">All Sectors</option>
          {sectors.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <button type="submit" className="px-4 py-2 rounded-xl bg-slate-950 hover:bg-blue-950 text-white text-sm font-bold cursor-pointer">
          Search Jobs
        </button>
      </form>

      <ErrorAlert message={error} onRetry={loadJobs} />
      {loading && <LoadingSkeleton rows={4} />}
      {!loading && jobs.length === 0 && (
        <EmptyState title="No open job notices match your filters" description="Reset search filters to see DGR, ECHS, CRPF, and Portal Employer openings." />
      )}

      <div className="space-y-4">
        {jobs.map((job) => {
          const isApplied = appliedJobIds.has(String(job._id));
          return (
            <div key={job._id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-extrabold text-slate-900">{job.title}</h2>
                    {job.isExternal ? (
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                        External listing
                      </span>
                    ) : (
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-lime-100 text-lime-900 border border-lime-300">
                        Registered Portal Employer
                      </span>
                    )}
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {job.employmentType}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-blue-900 mt-1">{job.organization}</p>
                </div>

                <div className="flex flex-wrap gap-2 text-xs text-slate-600 shrink-0">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200">
                    <MapPin className="w-3.5 h-3.5" /> {job.location}
                  </span>
                  {job.closingDate && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 font-semibold text-amber-950">
                      <Calendar className="w-3.5 h-3.5" /> Close: {job.closingDate}
                    </span>
                  )}
                </div>
              </div>

              <p className="text-xs text-slate-700 leading-relaxed">{job.description}</p>

              <div className="flex flex-wrap gap-3 text-[11px] text-slate-600">
                {job.publishedDate && <span><strong>Published:</strong> {job.publishedDate}</span>}
                {job.esmReservationNotes && <span><strong>ESM Notes:</strong> {job.esmReservationNotes}</span>}
                {job.salaryOrPayScale && <span><strong>Pay Scale:</strong> {job.salaryOrPayScale}</span>}
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <SourceBadge sourceName={job.sourceName} sourceUrl={job.sourceUrl} lastVerifiedDate={job.lastVerifiedDate} />
                {job.isExternal ? (
                  <a
                    href={job.externalUrl || job.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold"
                  >
                    Apply on official site <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : isApplied ? (
                  <span className="px-4 py-2 rounded-xl bg-lime-100 text-lime-900 border border-lime-300 text-xs font-bold">
                    Application Submitted
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (user?.role !== 'veteran') {
                        addToast('Sign in with a Veteran account to apply directly.', 'error');
                        return;
                      }
                      setApplyJobId(applyJobId === job._id ? '' : job._id);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-950 hover:bg-blue-950 text-white text-xs font-bold cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" /> Apply with Veteran Profile
                  </button>
                )}
              </div>

              {applyJobId === job._id && (
                <form onSubmit={handleApplySubmit} className="mt-3 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">Cover Note / Service Relevance</label>
                    <textarea
                      rows={2}
                      value={coverNote}
                      onChange={(e) => setCoverNote(e.target.value)}
                      placeholder="Summarize your military trade, courses, and readiness..."
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                    />
                  </div>
                  {myDocs.length > 0 && (
                    <div>
                      <p className="text-xs font-bold text-slate-800 mb-1">Optionally Attach Encrypted Documents (AES-256-GCM):</p>
                      <div className="flex flex-wrap gap-2">
                        {myDocs.map((d) => (
                          <label key={d._id} className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs cursor-pointer">
                            <input
                              type="checkbox"
                              checked={selectedDocIds.includes(d._id)}
                              onChange={() => toggleDoc(d._id)}
                            />
                            <span>{d.title} ({d.docType})</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consentContactShare}
                      onChange={(e) => setConsentContactShare(e.target.checked)}
                    />
                    Share my email and phone number with {job.organization} for this application.
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-4 py-2 rounded-lg bg-lime-900 text-white text-xs font-bold cursor-pointer"
                    >
                      {submitting ? 'Submitting...' : 'Submit Application'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setApplyJobId('')}
                      className="px-3 py-2 rounded-lg bg-white border border-slate-300 text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
