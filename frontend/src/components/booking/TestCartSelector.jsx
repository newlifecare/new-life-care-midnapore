import { useMemo } from 'react';
import { Search, FlaskConical, Plus, Check } from 'lucide-react';

const TYPE_FILTERS = [
  { key: 'All', label: 'All' },
  { key: 'Test', label: 'Tests' },
  { key: 'Profile', label: 'Profiles' },
  { key: 'Package', label: 'Packages' },
  { key: 'Template', label: 'Templates' },
];

function getTestKey(test) {
  return String(test.testCode || test.id || test._id || test.name || '');
}

function getTypeBadgeStyle(type) {
  switch ((type || '').toLowerCase()) {
    case 'profile':
      return 'bg-purple-50 text-purple-700 border-purple-200';
    case 'package':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'template':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    default:
      return 'bg-sky-50 text-[#07478f] border-sky-200';
  }
}

export default function TestCartSelector({
  tests = [],
  loading = false,
  selectedTests = [],
  onToggleTest,
  searchQuery,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  errorMsg,
}) {
  const selectedKeys = useMemo(
    () => new Set(selectedTests.map((t) => getTestKey(t))),
    [selectedTests]
  );

  const filteredTests = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return tests
      .filter((t) => {
        if (typeFilter !== 'All') {
          const tType = (t.type || t.Type || 'Test').toLowerCase();
          if (tType !== typeFilter.toLowerCase()) return false;
        }
        if (q) {
          const hay = `${t.name || ''} ${t.testCode || ''} ${t.deptName || ''} ${t.category || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const aSel = selectedKeys.has(getTestKey(a)) ? 1 : 0;
        const bSel = selectedKeys.has(getTestKey(b)) ? 1 : 0;
        if (aSel !== bSel) return bSel - aSel;
        const aPriced = Number(a.price) > 0 ? 1 : 0;
        const bPriced = Number(b.price) > 0 ? 1 : 0;
        if (aPriced !== bPriced) return bPriced - aPriced;
        return (a.name || '').localeCompare(b.name || '');
      });
  }, [tests, typeFilter, searchQuery, selectedKeys]);

  return (
    <section className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-5 sm:p-7">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
        <div>
          <span className="text-[11px] font-black uppercase tracking-wider text-[#d91d24]">
            Step 03 • Live LIS Catalog
          </span>
          <h2 className="text-lg sm:text-xl font-black font-nunito text-slate-900 flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-[#07478f]" />
            Select Diagnostic Tests & Packages
          </h2>
        </div>
        <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full self-start sm:self-auto">
          {tests.length} Live Tests Available
        </span>
      </div>

      {/* Search Bar */}
      <div className="relative mb-3">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        <input
          type="text"
          placeholder="Search test name, code, or department (e.g. Hemoglobin, Lipid, Thyroid)..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-10 pr-16 py-3 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white text-sm text-slate-800 placeholder-slate-400 outline-none focus:ring-2 focus:ring-sky-200 focus:border-[#07478f] transition-all"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>

      {/* Type Pills */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {TYPE_FILTERS.map((f) => {
          const active = typeFilter === f.key;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => onTypeFilterChange(f.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                active
                  ? 'bg-[#07478f] text-white border-[#07478f] shadow-xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Test List */}
      {loading ? (
        <div className="space-y-2.5">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-14 bg-slate-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : filteredTests.length === 0 ? (
        <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-500">
          <FlaskConical className="w-8 h-8 mx-auto mb-2 opacity-40" />
          <p className="text-sm font-semibold">No matching tests found</p>
          <p className="text-xs text-slate-400 mt-0.5">Try clearing your search or switching test type filters.</p>
        </div>
      ) : (
        <div className="max-h-96 overflow-y-auto space-y-2 pr-1">
          {filteredTests.map((test, idx) => {
            const key = getTestKey(test);
            const isSel = selectedKeys.has(key);
            const priceNum = Number(test.price) || 0;
            const tType = test.type || test.Type || 'Test';

            return (
              <div
                key={key || idx}
                onClick={() => onToggleTest(test)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onToggleTest(test);
                  }
                }}
                className={`flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border cursor-pointer transition-all select-none ${
                  isSel
                    ? 'border-[#07478f] bg-sky-50/80 shadow-2xs'
                    : 'border-slate-200/80 hover:border-sky-300 hover:bg-slate-50/80'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-0.5">
                    <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${getTypeBadgeStyle(tType)}`}>
                      {tType}
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">
                      {test.testCode || test.id}
                    </span>
                    {(test.deptName || test.category) && (
                      <span className="text-[11px] text-slate-400 hidden sm:inline truncate">
                        • {test.deptName || test.category}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-bold text-slate-800 truncate">{test.name}</p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`font-black ${
                      priceNum > 0
                        ? 'text-sm sm:text-base text-[#07478f]'
                        : 'text-[11px] text-rose-600 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full'
                    }`}
                  >
                    {priceNum > 0 ? `₹${priceNum}` : 'On Enquiry'}
                  </span>

                  <span
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                      isSel
                        ? 'bg-[#07478f] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-sky-100 hover:text-[#07478f]'
                    }`}
                  >
                    {isSel ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Added
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" /> Add
                      </>
                    )}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {errorMsg && <p className="text-red-500 text-xs font-semibold mt-2">{errorMsg}</p>}
    </section>
  );
}
