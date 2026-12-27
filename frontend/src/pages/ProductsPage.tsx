import React, { useState, useEffect } from 'react';
import { Boxes, SlidersHorizontal, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '../services/api';
import { MachineCardData, FilterParams } from '../types';
import { MachineCard } from '../components/machines/MachineCard';
import { MachineFilters } from '../components/machines/MachineFilters';
import { BlueprintBackdrop, StaggerGrid, StaggerItem } from '../components/motion/MotionPrimitives';

interface ProductsPageProps {
  initialFilters?: FilterParams;
  onNavigate: (view: string, id?: number, filterState?: any) => void;
}

export const ProductsPage: React.FC<ProductsPageProps> = ({ initialFilters, onNavigate }) => {
  const [machines, setMachines] = useState<MachineCardData[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [categories, setCategories] = useState<string[]>([]);
  const [filters, setFilters] = useState<FilterParams>({
    sort_by: 'newest',
    page: 1,
    page_size: 9,
    ...initialFilters
  });
  const [isLoading, setIsLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    if (initialFilters) {
      setFilters((prev) => ({
        ...prev,
        ...initialFilters,
        page: 1
      }));
    }
  }, [initialFilters]);

  useEffect(() => {
    api.getCategoriesSummary().then((cats) => {
      setCategories(cats.map((c) => c.name));
    }).catch(console.error);
  }, []);

  useEffect(() => {
    const fetchMachines = async () => {
      setIsLoading(true);
      try {
        const res = await api.listMachines(filters);
        setMachines(res.items);
        setTotal(res.total);
        setTotalPages(res.total_pages);
      } catch (err) {
        console.error('Error fetching machinery catalog:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchMachines();
  }, [filters]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setFilters((prev) => ({ ...prev, page: newPage }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header */}
      <div className="relative rounded-3xl industrial-gradient-hero border border-slate-800/80 p-7 sm:p-10 overflow-hidden shadow-xl">
        <BlueprintBackdrop />
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-mono font-bold uppercase">
              <Boxes className="w-3.5 h-3.5" />
              Complete Machinery Catalog
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-black text-white">
              Industrial Products & Equipment
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Browse verified brand-new OEM machinery and inspected pre-owned industrial equipment across 14 engineering categories.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { label: 'All Units', type: undefined },
              { label: 'New OEM', type: 'new' as const },
              { label: 'Second-Hand', type: 'second_hand' as const }
            ].map((seg) => {
              const active = filters.listing_type === seg.type;
              return (
                <button
                  key={seg.label}
                  onClick={() => setFilters((prev) => ({ ...prev, listing_type: seg.type, page: 1 }))}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border transition ${
                    active
                      ? 'bg-amber-500 text-slate-950 border-amber-400'
                      : 'bg-slate-950/80 text-slate-300 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {seg.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="hidden lg:block lg:col-span-1">
          <MachineFilters
            filters={filters}
            categories={categories}
            onChange={setFilters}
            onClear={() => setFilters({ page: 1, page_size: 9, sort_by: 'newest' })}
          />
        </div>

        <div className="lg:col-span-3 space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 titanium-panel p-4 rounded-2xl">
            <div className="text-xs text-slate-400 font-medium">
              Showing <strong className="text-white font-mono">{machines.length}</strong> of{' '}
              <strong className="text-amber-400 font-mono">{total}</strong> verified machines
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
              <button
                onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
                className="lg:hidden flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 text-slate-200 text-xs font-bold"
              >
                <SlidersHorizontal className="w-4 h-4 text-amber-400" />
                Filters
              </button>

              <div className="flex items-center gap-2 text-xs text-slate-400">
                <ArrowUpDown className="w-3.5 h-3.5 text-amber-400" />
                <select
                  value={filters.sort_by || 'newest'}
                  onChange={(e) => setFilters((prev) => ({ ...prev, sort_by: e.target.value, page: 1 }))}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 text-xs focus:outline-none focus:border-amber-500"
                >
                  <option value="newest">Recently Listed</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="year_desc">Year: Newest First</option>
                  <option value="views">Most Viewed</option>
                </select>
              </div>
            </div>
          </div>

          <AnimatePresence>
            {mobileFiltersOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="lg:hidden overflow-hidden"
              >
                <MachineFilters
                  filters={filters}
                  categories={categories}
                  onChange={(f) => {
                    setFilters(f);
                    setMobileFiltersOpen(false);
                  }}
                  onClear={() => {
                    setFilters({ page: 1, page_size: 9, sort_by: 'newest' });
                    setMobileFiltersOpen(false);
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <div key={idx} className="h-88 rounded-2xl bg-slate-900 border border-slate-800 shimmer-surface" />
              ))}
            </div>
          ) : machines.length === 0 ? (
            <div className="text-center py-16 titanium-panel rounded-3xl p-8">
              <h3 className="font-display text-lg font-bold text-white">No Machinery Matches Your Filters</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                Try clearing some filters or adjusting your price, year, or location criteria.
              </p>
              <button
                onClick={() => setFilters({ page: 1, page_size: 9, sort_by: 'newest' })}
                className="mt-4 px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {machines.map((m) => (
                <StaggerItem key={m.id}>
                  <MachineCard machine={m} onSelect={(id) => onNavigate('machine-detail', id)} />
                </StaggerItem>
              ))}
            </StaggerGrid>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              <button
                disabled={filters.page === 1}
                onClick={() => handlePageChange((filters.page || 1) - 1)}
                className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white disabled:opacity-40 transition"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="text-xs font-mono text-slate-400 px-4">
                Page <strong className="text-white">{filters.page}</strong> / <strong className="text-white">{totalPages}</strong>
              </span>
              <button
                disabled={filters.page === totalPages}
                onClick={() => handlePageChange((filters.page || 1) + 1)}
                className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white disabled:opacity-40 transition"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
