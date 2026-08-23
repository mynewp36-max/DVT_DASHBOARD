import React, { createContext, useContext, useState, useMemo } from 'react';
import data from '../data.json';

type Filters = {
  opportunity: string | null;
  category: string | null;
  location: string | null;
  outreach: string | null;
  dateRange: { start: string, end: string } | null;
};

type FilterContextType = {
  filters: Filters;
  toggleFilter: (key: keyof Filters, value: any) => void;
  setDateRange: (range: { start: string, end: string } | null) => void;
  clearFilters: () => void;
  filteredRecords: any[];
  activeFilterCount: number;
  uniqueCategories: string[];
  uniqueLocations: string[];
  uniqueOutreach: string[];
};

const FilterContext = createContext<FilterContextType | undefined>(undefined);

export const FilterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [filters, setFilters] = useState<Filters>({
    opportunity: null,
    category: null,
    location: null,
    outreach: null,
    dateRange: null
  });

  const clearFilters = () => setFilters({ opportunity: null, category: null, location: null, outreach: null, dateRange: null });

  const toggleFilter = (key: keyof Filters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: prev[key] === value ? null : value
    }));
  };

  const setDateRange = (range: { start: string, end: string } | null) => {
    setFilters(prev => ({ ...prev, dateRange: range }));
  };

  const filteredRecords = useMemo(() => {
    return data.records.filter((r: any) => {
      if (filters.opportunity && r.opportunity !== filters.opportunity) return false;
      if (filters.category && r.category !== filters.category) return false;
      if (filters.location && r.location !== filters.location) return false;
      if (filters.outreach && r.outreach !== filters.outreach) return false;
      if (filters.dateRange && r.date) {
        if (r.date < filters.dateRange.start || r.date > filters.dateRange.end) return false;
      }
      return true;
    });
  }, [filters]);

  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  const { uniqueCategories, uniqueLocations, uniqueOutreach } = useMemo(() => {
    const cats = new Set<string>();
    const locs = new Set<string>();
    const outs = new Set<string>();
    data.records.forEach((r: any) => {
       if (r.category) cats.add(r.category);
       if (r.location) locs.add(r.location);
       if (r.outreach) outs.add(r.outreach);
    });
    return {
      uniqueCategories: Array.from(cats).sort(),
      uniqueLocations: Array.from(locs).sort(),
      uniqueOutreach: Array.from(outs).sort()
    }
  }, []);

  return (
    <FilterContext.Provider value={{ filters, toggleFilter, setDateRange, clearFilters, filteredRecords, activeFilterCount, uniqueCategories, uniqueLocations, uniqueOutreach }}>
      {children}
    </FilterContext.Provider>
  );
};

export const useFilters = () => {
  const context = useContext(FilterContext);
  if (!context) throw new Error('useFilters must be used within FilterProvider');
  return context;
};
