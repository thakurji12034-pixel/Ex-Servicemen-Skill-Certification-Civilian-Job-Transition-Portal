import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Search,
  Compass,
  GraduationCap,
  Briefcase,
  Lock,
  ArrowRight,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import { publicApi } from '../api/endpoints.js';
import SourceBadge from '../components/SourceBadge.jsx';
import { LoadingSkeleton, ErrorAlert } from '../components/StateViews.jsx';

export default function HomePage() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchTarget, setSearchTarget] = useState('jobs');
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOverview = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await publicApi.overview();
      setOverview(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to fetch portal overview right now');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = encodeURIComponent(searchTerm.trim());
    navigate(`/${searchTarget}${q ? `?search=${q}` : ''}`);
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Hero Banner */}
      <section className="bg-gradient-to-br from-slate-950 via-blue-950 to-lime-950 text-white border-b border-amber-500/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 text-xs font-bold">
              <ShieldCheck className="w-4 h-4" />
              Verified DGR, DESW &amp; NCVET Ex-Servicemen Reference Portal
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Second Career Readiness for India&apos;s Armed Forces Veterans
            </h1>
            <p className="text-slate-200 text-base sm:text-lg leading-relaxed max-w-2xl">
              Translate your military trade into NSQF/NCVT civilian qualifications, track official DGR resettlement training, safeguard encrypted service documents, and apply directly to ESM-friendly employers and government drives.
            </p>

            <form
              onSubmit={handleSearch}
              className="bg-white/95 text-slate-900 p-2 rounded-2xl shadow-xl flex flex-col sm:flex-row gap-2 max-w-2xl"
            >
              <div className="flex items-center gap-2 flex-1 px-3 py-1.5">
                <Search className="w-5 h-5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  aria-label="Search jobs or training programs"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search jobs, ECHS notices, Cyber Security, EV, Logistics..."
                  className="w-full text-sm bg-transparent outline-none"
                />
              </div>
              <select
                value={searchTarget}
                onChange={(e) => setSearchTarget(e.target.value)}
                aria-label="Search scope"
                className="px-3 py-2.5 rounded-xl bg-slate-100 text-sm font-semibold text-slate-800 border border-slate-200"
              >
                <option value="jobs">Job Board</option>
                <option value="training">Training Programs</option>
                <option value="skill-mapper">Skill Mappings</option>
              </select>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                Search <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
              <span className="text-slate-300 font-semibold">Verified Official Sources:</span>
              <a href="https://dgrindia.gov.in/" target="_blank" rel="noopener noreferrer" className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/15">DGR India</a>
              <a href="https://ncvet.gov.in/" target="_blank" rel="noopener noreferrer" className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/15">NCVET NSQF</a>
              <a href="https://desw.gov.in/schemes-DGR" target="_blank" rel="noopener noreferrer" className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/15">DESW Schemes</a>
              <a href="https://www.echs.gov.in/advertisement.php" target="_blank" rel="noopener noreferrer" className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/15">ECHS Notices</a>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-lg text-amber-300">Live Registry Snapshot</h2>
              <span className="text-[11px] bg-lime-900/80 text-lime-200 px-2.5 py-0.5 rounded-full border border-lime-500/30">
                Real DB Metrics
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-white/10">
                <p className="text-xs text-slate-300">Trade Mappings</p>
                <p className="text-2xl font-extrabold text-white mt-0.5">
                  {overview?.stats?.skillMappingsCount ?? '—'}
                </p>
                <p className="text-[11px] text-amber-300">NCVET / DGR cited</p>
              </div>
              <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-white/10">
                <p className="text-xs text-slate-300">Resettlement Courses</p>
                <p className="text-2xl font-extrabold text-white mt-0.5">
                  {overview?.stats?.trainingProgramsCount ?? '—'}
                </p>
                <p className="text-[11px] text-lime-300">FY 2026–27 verified</p>
              </div>
              <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-white/10">
                <p className="text-xs text-slate-300">Open Job Listings</p>
                <p className="text-2xl font-extrabold text-white mt-0.5">
                  {overview?.stats?.openJobsCount ?? '—'}
                </p>
                <p className="text-[11px] text-slate-300">External + Portal</p>
              </div>
              <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-white/10">
                <p className="text-xs text-slate-300">Verified Veterans</p>
                <p className="text-2xl font-extrabold text-white mt-0.5">
                  {overview?.stats?.verifiedVeteransCount ?? '—'}
                </p>
                <p className="text-[11px] text-slate-300">Privacy protected</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link
                to="/register"
                className="text-center py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-bold"
              >
                Create Veteran / Employer Account
              </Link>
              <Link
                to="/skill-mapper"
                className="text-center py-2.5 px-3 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-semibold border border-white/20"
              >
                Launch Skill Mapper
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 w-full space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">How VeerSetu Supports Your Transition</h2>
            <p className="text-sm text-slate-600">Built for retiring officers, JCOs, Other Ranks, and vetted civilian employers.</p>
          </div>
        </div>

        <div className="grid md:grid-cols-4 gap-4">
          {[
            {
              icon: Compass,
              title: '1. Map Service Trade',
              desc: 'Select your branch and trade/MOS to see NCVET NSQF levels, NQR codes, and civilian job equivalents with official source citations.',
              to: '/skill-mapper',
            },
            {
              icon: GraduationCap,
              title: '2. Track DGR Training',
              desc: 'Filter DGR FY 2026–27 Officers & JCO/OR resettlement courses by sector and mode, save programs, and verify eligibility.',
              to: '/training',
            },
            {
              icon: Lock,
              title: '3. AES-256 Encrypted Vault',
              desc: 'Upload Discharge Book or Trade Certificates encrypted at rest. Contact details stay hidden until you explicitly consent.',
              to: '/veteran',
            },
            {
              icon: Briefcase,
              title: '4. Apply Safely',
              desc: 'Browse official government/ESM recruitment notices cleanly separated from direct portal employer openings.',
              to: '/jobs',
            },
          ].map((card) => (
            <Link
              key={card.title}
              to={card.to}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-amber-500 transition-colors flex flex-col gap-2.5"
            >
              <div className="w-10 h-10 rounded-xl bg-lime-900/10 text-lime-900 flex items-center justify-center">
                <card.icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">{card.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{card.desc}</p>
            </Link>
          ))}
        </div>

        <ErrorAlert message={error} onRetry={loadOverview} />
        {loading && <LoadingSkeleton rows={3} />}

        {overview && (
          <div className="grid lg:grid-cols-2 gap-6 pt-2">
            {/* Featured Jobs */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-lg text-slate-900">Featured Verified Job Notices</h3>
                <Link to="/jobs" className="text-xs font-bold text-blue-900 hover:underline">
                  View all jobs →
                </Link>
              </div>
              <div className="space-y-3">
                {overview.featuredJobs.map((job) => (
                  <div key={job._id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-slate-900">{job.title}</span>
                          {job.isExternal ? (
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                              External listing
                            </span>
                          ) : (
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-lime-100 text-lime-900 border border-lime-300">
                              Portal Employer
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5">{job.organization} · {job.location}</p>
                      </div>
                      {job.closingDate && (
                        <span className="text-[11px] font-semibold text-slate-700 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                          Closing: {job.closingDate}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <SourceBadge sourceName={job.sourceName} sourceUrl={job.sourceUrl} lastVerifiedDate={job.lastVerifiedDate} />
                      {job.isExternal ? (
                        <a
                          href={job.externalUrl || job.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-bold text-blue-900 hover:text-amber-700"
                        >
                          Apply on official site <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <Link to="/jobs" className="text-xs font-bold text-lime-900 hover:underline">
                          Apply via Portal →
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Featured Trainings */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-lg text-slate-900">DGR FY 2026–27 Resettlement Courses</h3>
                <Link to="/training" className="text-xs font-bold text-blue-900 hover:underline">
                  All programs →
                </Link>
              </div>
              <div className="space-y-3">
                {overview.featuredTrainings.map((tr) => (
                  <div key={tr._id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-sm text-slate-900">{tr.title}</div>
                        <p className="text-xs text-slate-600 mt-0.5">{tr.provider} · {tr.location}</p>
                      </div>
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-blue-900 text-white shrink-0">
                        {tr.durationWeeks} Weeks · {tr.targetAudience}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <SourceBadge sourceName={tr.sourceName} sourceUrl={tr.sourceUrl} lastVerifiedDate={tr.lastVerifiedDate} />
                      <Link to="/training" className="inline-flex items-center gap-1 text-xs font-bold text-lime-900 hover:underline">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Save / Enrol
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
