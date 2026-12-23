import { useEffect, useState } from 'react';
import { GraduationCap, Search, ExternalLink, Bookmark, CheckCircle2, MapPin, Clock } from 'lucide-react';
import { publicApi, veteranApi } from '../api/endpoints.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import SourceBadge from '../components/SourceBadge.jsx';
import { LoadingSkeleton, ErrorAlert, EmptyState } from '../components/StateViews.jsx';

export default function TrainingPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [programs, setPrograms] = useState([]);
  const [sectors, setSectors] = useState([]);
  const [enrolmentMap, setEnrolmentMap] = useState({});
  const [filters, setFilters] = useState({
    search: '',
    sector: 'All',
    mode: 'All',
    targetAudience: 'All',
    location: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPrograms = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await publicApi.trainings({ ...filters, limit: 30 });
      setPrograms(data.programs || []);
      setSectors(data.sectors || []);
      if (user?.role === 'veteran') {
        const dash = await veteranApi.dashboard();
        const map = {};
        for (const en of dash.enrolments || []) {
          if (en.program?._id) map[en.program._id] = en.status;
        }
        setEnrolmentMap(map);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load training programs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPrograms();
  }, [filters.sector, filters.mode, filters.targetAudience, user?.role]);

  const handleAction = async (programId, status) => {
    if (!user || user.role !== 'veteran') {
      addToast('Sign in with a Veteran account to save or enrol in courses.', 'error');
      return;
    }
    try {
      await veteranApi.enrolTraining(programId, { status });
      setEnrolmentMap((m) => ({ ...m, [programId]: status }));
      addToast(status === 'saved' ? 'Program bookmarked!' : 'Enrolment saved to your transition dashboard!', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update enrolment', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center gap-2">
            <GraduationCap className="w-7 h-7 text-lime-900" /> Training &amp; Certification Programs
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Official DGR Resettlement Training FY 2026–27 (Officers &amp; JCOs/OR) and Skill India NSQF certifications.
          </p>
        </div>
      </div>

      <form
        onSubmit={(e) => { e.preventDefault(); loadPrograms(); }}
        className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm grid sm:grid-cols-2 lg:grid-cols-6 gap-3"
      >
        <div className="lg:col-span-2 flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-300">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
            placeholder="Search IIT, IIM, NIELIT, Cyber Security..."
            className="w-full text-sm outline-none"
          />
        </div>
        <select
          value={filters.sector}
          onChange={(e) => setFilters((f) => ({ ...f, sector: e.target.value }))}
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
        >
          <option value="All">All Sectors</option>
          {sectors.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select
          value={filters.targetAudience}
          onChange={(e) => setFilters((f) => ({ ...f, targetAudience: e.target.value }))}
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
        >
          <option value="All">All Ranks (Officers &amp; JCO/OR)</option>
          <option value="Officers">Officers</option>
          <option value="JCOs/OR">JCOs/OR &amp; Equivalents</option>
          <option value="All ESM">All ESM</option>
        </select>
        <select
          value={filters.mode}
          onChange={(e) => setFilters((f) => ({ ...f, mode: e.target.value }))}
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
        >
          <option value="All">All Modes</option>
          <option value="In-Person">In-Person</option>
          <option value="Online">Online</option>
          <option value="Hybrid">Hybrid</option>
        </select>
        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-slate-950 hover:bg-blue-950 text-white text-sm font-bold cursor-pointer"
        >
          Filter Courses
        </button>
      </form>

      <ErrorAlert message={error} onRetry={loadPrograms} />
      {loading && <LoadingSkeleton rows={4} />}

      {!loading && programs.length === 0 && (
        <EmptyState title="No matching training programs" description="Reset sector or rank filters to view all DGR FY 2026–27 courses." />
      )}

      <div className="grid md:grid-cols-2 gap-5">
        {programs.map((p) => {
          const currentStatus = enrolmentMap[p._id];
          return (
            <div key={p._id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-950 text-white">
                    {p.courseCode} · {p.targetAudience}
                  </span>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-lime-900/10 text-lime-900">
                    {p.sector} {p.nsqfLevel ? `· NSQF ${p.nsqfLevel}` : ''}
                  </span>
                </div>

                <h2 className="text-lg font-extrabold text-slate-900">{p.title}</h2>
                <p className="text-xs font-semibold text-blue-900">{p.provider}</p>

                <div className="flex flex-wrap gap-3 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {p.location} ({p.mode})</span>
                  <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {p.durationWeeks} weeks ({p.startDate} to {p.endDate})</span>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed">{p.summary}</p>
                <p className="text-[11px] text-slate-500"><strong>Eligibility:</strong> {p.eligibility}</p>
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-100">
                <SourceBadge sourceName={p.sourceName} sourceUrl={p.sourceUrl} lastVerifiedDate={p.lastVerifiedDate} />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleAction(p._id, 'enrolled')}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                        currentStatus === 'enrolled'
                          ? 'bg-lime-900 text-white'
                          : 'bg-slate-950 hover:bg-lime-900 text-white'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {currentStatus === 'enrolled' ? 'Enrolled' : 'Enroll / Track'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAction(p._id, 'saved')}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                        currentStatus === 'saved'
                          ? 'bg-amber-100 border-amber-400 text-amber-950'
                          : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      {currentStatus === 'saved' ? 'Saved' : 'Save'}
                    </button>
                  </div>
                  <a
                    href={p.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-blue-900 hover:text-amber-700"
                  >
                    Official Provider / DGR PDF <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
