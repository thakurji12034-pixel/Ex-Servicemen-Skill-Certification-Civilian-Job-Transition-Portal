import { useEffect, useState } from 'react';
import { Compass, PlusCircle, Search, BookOpen, Shield, Award } from 'lucide-react';
import { publicApi, veteranApi } from '../api/endpoints.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import SourceBadge from '../components/SourceBadge.jsx';
import { LoadingSkeleton, ErrorAlert, EmptyState } from '../components/StateViews.jsx';

export default function SkillMapperPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [branch, setBranch] = useState('All');
  const [search, setSearch] = useState('');
  const [mappings, setMappings] = useState([]);
  const [references, setReferences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addingId, setAddingId] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [sk, rf] = await Promise.all([
        publicApi.skills({ branch, search }),
        publicApi.references({}),
      ]);
      setMappings(sk.mappings || []);
      setReferences(rf.items || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load skill mappings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [branch]);

  const handleSearch = (e) => {
    e.preventDefault();
    loadData();
  };

  const handleAddToProfile = async (mappingId) => {
    if (!user || user.role !== 'veteran') {
      addToast('Sign in as a Veteran account to add mappings to your profile.', 'error');
      return;
    }
    setAddingId(mappingId);
    try {
      await veteranApi.addMapping(mappingId);
      addToast('Civilian roles and certifications added to your Veteran Profile!', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not add mapping', 'error');
    } finally {
      setAddingId('');
    }
  };

  const rankRef = references.find((r) => r.category === 'rank');
  const defRef = references.find((r) => r.category === 'definition');
  const glossaryRef = references.find((r) => r.category === 'glossary');
  const schemeRefs = references.filter((r) => r.category === 'scheme');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full space-y-8">
      <div className="bg-gradient-to-r from-slate-950 to-blue-950 text-white rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-300 mb-1">
            <Compass className="w-4 h-4" /> NCVET Punah Sthapan &amp; DGR Equation of Service Trades
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">Military-to-Civilian Skill Mapper</h1>
          <p className="text-sm text-slate-300 mt-1 max-w-2xl">
            Select your Armed Forces branch, rank, or trade/MOS to identify recognized NCVET NSQF qualifications and civilian career tracks — each backed by an official Source link.
          </p>
        </div>
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2 w-full lg:w-auto">
          <select
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            aria-label="Filter service branch"
            className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
          >
            <option value="All">All Branches</option>
            <option value="Indian Army">Indian Army</option>
            <option value="Indian Navy">Indian Navy</option>
            <option value="Indian Air Force">Indian Air Force</option>
          </select>
          <div className="flex bg-white rounded-xl overflow-hidden text-slate-900">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Trade, Signals, EME, Security..."
              className="px-3.5 py-2.5 text-sm outline-none w-full sm:w-56"
            />
            <button type="submit" className="px-4 bg-amber-500 text-slate-950 font-bold text-sm cursor-pointer">
              <Search className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>

      <ErrorAlert message={error} onRetry={loadData} />
      {loading && <LoadingSkeleton rows={4} />}

      {!loading && mappings.length === 0 && (
        <EmptyState title="No skill mappings matched" description="Try another service branch or keyword (e.g. Signals, EME, Machinist, Security, Catering)." />
      )}

      <div className="grid md:grid-cols-2 gap-5">
        {mappings.map((m) => (
          <div key={m._id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-lime-900/10 text-lime-900">
                    {m.branch} · {m.sector}
                  </span>
                  <h2 className="text-lg font-extrabold text-slate-900 mt-1.5">{m.militaryTrade}</h2>
                  <p className="text-xs text-slate-600">{m.corpsOrStream}</p>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-blue-950 text-white shrink-0">
                  NSQF {m.nsqfLevel}
                </span>
              </div>

              {m.equivalentRanks?.length > 0 && (
                <p className="text-xs text-slate-600">
                  <strong className="text-slate-800">Typical Ranks:</strong> {m.equivalentRanks.join(', ')}
                </p>
              )}

              <div>
                <p className="text-xs font-bold text-slate-700 mb-1">Military Competencies:</p>
                <div className="flex flex-wrap gap-1.5">
                  {m.militarySkills.map((sk) => (
                    <span key={sk} className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-lime-900 mb-1">Mapped Civilian Job Roles:</p>
                <div className="flex flex-wrap gap-1.5">
                  {m.civilianRoles.map((r) => (
                    <span key={r} className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-amber-50 text-amber-950 border border-amber-200">
                      {r}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                <div className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-amber-600" /> Recognized Equivalency / NQR
                </div>
                {m.certifications.map((c) => (
                  <div key={c} className="text-slate-700">{c}</div>
                ))}
                {m.nqrCode && <div className="text-[11px] font-mono text-slate-500">Ref Code: {m.nqrCode}</div>}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
              <SourceBadge sourceName={m.sourceName} sourceUrl={m.sourceUrl} lastVerifiedDate={m.lastVerifiedDate} />
              <button
                type="button"
                disabled={addingId === m._id}
                onClick={() => handleAddToProfile(m._id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-lime-900 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                {addingId === m._id ? 'Adding...' : 'Add to my profile'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Official Transition Reference Section (Ranks, ESM Definition, DGR Schemes, Glossary) */}
      <section className="pt-4 space-y-5">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-blue-900" />
          <h2 className="text-xl font-extrabold text-slate-900">Official Transition Reference Library (DESW &amp; DGR)</h2>
        </div>

        {rankRef && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 overflow-x-auto">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-slate-900">{rankRef.title}</h3>
              <SourceBadge sourceName={rankRef.sourceName} sourceUrl={rankRef.sourceUrl} lastVerifiedDate={rankRef.lastVerifiedDate} />
            </div>
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-900 text-white">
                  <th className="p-2.5 rounded-tl-lg">Tier</th>
                  <th className="p-2.5">Indian Army</th>
                  <th className="p-2.5">Indian Navy</th>
                  <th className="p-2.5 rounded-tr-lg">Indian Air Force</th>
                </tr>
              </thead>
              <tbody>
                {(rankRef.details?.tiers || []).map((row) => (
                  <tr key={row.tier} className="border-b border-slate-200 even:bg-slate-50">
                    <td className="p-2.5 font-semibold text-slate-700">{row.tier}</td>
                    <td className="p-2.5">{row.army}</td>
                    <td className="p-2.5">{row.navy}</td>
                    <td className="p-2.5">{row.airForce}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="grid lg:grid-cols-2 gap-5">
          {defRef && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Shield className="w-4 h-4 text-amber-600" /> {defRef.title}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{defRef.summary}</p>
              <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
                {(defRef.details?.keyPoints || []).map((pt) => <li key={pt}>{pt}</li>)}
              </ul>
              <SourceBadge sourceName={defRef.sourceName} sourceUrl={defRef.sourceUrl} lastVerifiedDate={defRef.lastVerifiedDate} />
            </div>
          )}

          {glossaryRef && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <h3 className="font-bold text-slate-900">{glossaryRef.title}</h3>
              <div className="space-y-2">
                {(glossaryRef.details?.terms || []).map((t) => (
                  <div key={t.term} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                    <span className="font-bold text-blue-950">{t.term}: </span>
                    <span className="text-slate-700">{t.meaning}</span>
                  </div>
                ))}
              </div>
              <SourceBadge sourceName={glossaryRef.sourceName} sourceUrl={glossaryRef.sourceUrl} lastVerifiedDate={glossaryRef.lastVerifiedDate} />
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {schemeRefs.map((s) => (
            <div key={s._id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2 flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full">DGR Scheme</span>
                <h4 className="font-bold text-sm text-slate-900 mt-1.5">{s.title}</h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{s.summary}</p>
              </div>
              <SourceBadge sourceName={s.sourceName} sourceUrl={s.sourceUrl} lastVerifiedDate={s.lastVerifiedDate} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
