// app/(owner)/dashboard/nearby-clinic/filter-clinic.tsx
'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { Search, X, SlidersHorizontal, ChevronDown, AlertCircle, MapPin } from 'lucide-react';
import { searchClinics, Clinic, SearchClinicsParams } from '@/libs/api/nearbyClinic';
import { NIGERIA_STATES } from '@/libs/constants/nigeria-states';

const STATE_KEY = 'petark:owner-state';

const SERVICES = [
  { key: 'consultation',       label: 'Consultation' },
  { key: 'dialysis',           label: 'Dialysis' },
  { key: 'vaccination',        label: 'Vaccination' },
  { key: 'surgery',            label: 'Surgery' },
  { key: 'minorSurgery',       label: 'Minor Surgery' },
  { key: 'majorSurgery',       label: 'Major Surgery' },
  { key: 'emergency',          label: 'Emergency' },
  { key: 'diagnostics',        label: 'Diagnostics' },
  { key: 'laboratoryTest',     label: 'Laboratory Test' },
  { key: 'xRay',               label: 'X-Ray' },
  { key: 'ultrasound',         label: 'Ultrasound' },
  { key: 'dentalCare',         label: 'Dental Care' },
  { key: 'grooming',           label: 'Grooming' },
  { key: 'boarding',           label: 'Boarding' },
  { key: 'deworming',          label: 'Deworming' },
  { key: 'spayNeuter',         label: 'Spay / Neuter' },
  { key: 'homeVisit',          label: 'Home Visit' },
  { key: 'teleConsultation',   label: 'Tele-Consultation' },
  { key: 'euthanasia',         label: 'Euthanasia' },
  { key: 'livestockVisit',     label: 'Livestock Visit' },
];

const ANIMALS = [
  'Dog', 'Cat', 'Bird', 'Rabbit', 'Horse',
  'Cattle', 'Goat', 'Sheep', 'Pig', 'Fish',
];

interface FilterClinicProps {
  clinics: Clinic[];
  setFilteredClinics: React.Dispatch<React.SetStateAction<Clinic[]>>;
}

export default function FilterClinic({ clinics, setFilteredClinics }: FilterClinicProps) {
  const [search, setSearch]                     = useState('');
  const [street, setStreet]                     = useState('');
  const [city, setCity]                         = useState('');
  const [state, setState]                       = useState('');
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [selectedAnimals, setSelectedAnimals]   = useState<string[]>([]);
  const [showFilters, setShowFilters]           = useState(false);
  const [loading, setLoading]                   = useState(false);
  const [error, setError]                       = useState<string | null>(null);
  const [notFoundLocally, setNotFoundLocally]   = useState(false);
  const [resultCount, setResultCount]           = useState<number | null>(null);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const restoredRef = useRef(false);
  const reqIdRef    = useRef(0); // lets a newer search replace an older one still in flight

  const hasFilters =
    search.trim() || street.trim() || city.trim() || state.trim() ||
    selectedServices.length > 0 || selectedAnimals.length > 0;

  const runSearch = useCallback(async (params: SearchClinicsParams) => {
    const isEmpty =
      !params.search?.trim() && !params.street?.trim() && !params.city?.trim() &&
      !params.state?.trim()  &&
      !params.services?.trim() && !params.animals?.trim();

    if (isEmpty) {
      reqIdRef.current++; // drop any search still in flight
      setLoading(false);
      setNotFoundLocally(false);
      setResultCount(null);
      setFilteredClinics(clinics);
      return;
    }

    const myId = ++reqIdRef.current;
    setLoading(true);
    setError(null);

    try {
      const result = await searchClinics(params);
      if (myId !== reqIdRef.current) return; // a newer search replaced this one
      setFilteredClinics(result.clinics);
      setNotFoundLocally(result.notFoundLocally);
      setResultCount(result.clinics.length);
    } catch (err: unknown) {
      if (myId !== reqIdRef.current) return;
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      if (myId === reqIdRef.current) setLoading(false);
    }
  }, [clinics, setFilteredClinics]);

  // Re-apply the state the owner picked last time, once the clinic list has loaded
  useEffect(() => {
    if (restoredRef.current || clinics.length === 0) return;
    restoredRef.current = true;

    let saved: string | null = null;
    try {
      saved = localStorage.getItem(STATE_KEY);
    } catch {
      return;
    }

    if (saved && (NIGERIA_STATES as readonly string[]).includes(saved)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setState(saved);
      runSearch({ state: saved });
    }
  }, [clinics, runSearch]);

  const scheduleSearch = (overrides: Partial<SearchClinicsParams> = {}, delay = 400) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      runSearch({
        search:   overrides.search   ?? search,
        street:   overrides.street   ?? street,
        city:     overrides.city     ?? city,
        state:    overrides.state    ?? state,
        services: overrides.services ?? selectedServices.join(','),
        animals:  overrides.animals  ?? selectedAnimals.join(','),
      });
    }, delay);
  };

  const handleStateChange = (val: string) => {
    setState(val);
    try {
      if (val) localStorage.setItem(STATE_KEY, val);
      else localStorage.removeItem(STATE_KEY);
    } catch {
      /* storage unavailable: the filter still works, it just isn't remembered */
    }
    scheduleSearch({ state: val }, 0);
  };

  const handleSearchInput = (val: string) => {
    setSearch(val);
    scheduleSearch({ search: val });
  };

  const handleLocationInput = (field: 'street' | 'city', val: string) => {
    const setters = { street: setStreet, city: setCity };
    setters[field](val);
    scheduleSearch({ [field]: val });
  };

  const toggleService = (key: string) => {
    const updated = selectedServices.includes(key)
      ? selectedServices.filter(s => s !== key)
      : [...selectedServices, key];
    setSelectedServices(updated);
    scheduleSearch({ services: updated.join(',') });
  };

  const toggleAnimal = (animal: string) => {
    const lower = animal.toLowerCase();
    const updated = selectedAnimals.includes(lower)
      ? selectedAnimals.filter(a => a !== lower)
      : [...selectedAnimals, lower];
    setSelectedAnimals(updated);
    scheduleSearch({ animals: updated.join(',') });
  };

  const clearAll = () => {
    reqIdRef.current++; // drop any search still in flight
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setSearch('');
    setStreet('');
    setCity('');
    setState('');
    setSelectedServices([]);
    setSelectedAnimals([]);
    setNotFoundLocally(false);
    setResultCount(null);
    setError(null);
    setLoading(false);
    try {
      localStorage.removeItem(STATE_KEY);
    } catch {
      /* ignore */
    }
    setFilteredClinics(clinics);
  };

  const activeChipCount = selectedServices.length + selectedAnimals.length;

  return (
    <div className="flex flex-col gap-3">

      {/* Row 1: search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search by service, clinic name or animal"
          value={search}
          onChange={e => handleSearchInput(e.target.value)}
          className="w-full pl-9 pr-9 py-2.5 bg-white border border-gray-200 text-sm text-gray-700 rounded-xl focus:outline-none focus:border-(--acc-clr) focus:ring-1 focus:ring-(--acc-clr) placeholder:text-gray-400"
        />
        {search && (
          <button
            onClick={() => handleSearchInput('')}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2"
          >
            <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
          </button>
        )}
      </div>

      {/* Row 2: state + filters */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1 sm:flex-none sm:w-60">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          <select
            value={state}
            onChange={e => handleStateChange(e.target.value)}
            aria-label="Select your state"
            className={`w-full appearance-none pl-9 pr-8 py-2.5 bg-white border border-gray-200 text-sm rounded-xl focus:outline-none focus:border-(--acc-clr) focus:ring-1 focus:ring-(--acc-clr) ${
              state ? 'text-gray-700' : 'text-gray-400'
            }`}
          >
            <option value="">Select your state</option>
            {NIGERIA_STATES.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>

        <button
          onClick={() => setShowFilters(p => !p)}
          aria-expanded={showFilters}
          className={`flex items-center gap-2 px-3.5 py-2.5 border rounded-xl text-sm font-medium transition shrink-0 ${
            showFilters
              ? 'border-(--acc-clr) text-(--acc-clr) bg-green-50'
              : 'border-gray-200 text-gray-600 bg-white hover:bg-gray-50'
          }`}
        >
          <SlidersHorizontal size={14} />
          Filters
          {activeChipCount > 0 && (
            <span
              className="text-[10px] text-white rounded-full w-4 h-4 flex items-center justify-center"
              style={{ backgroundColor: 'var(--acc-clr)' }}
            >
              {activeChipCount}
            </span>
          )}
        </button>
      </div>

      {/* Expandable filters panel */}
      {showFilters && (
        <div className="border border-gray-200 rounded-2xl p-4 bg-white flex flex-col gap-5">

          {/* Location */}
          <div>
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-2">
              Narrow down location
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(
                [
                  { field: 'city',   placeholder: 'City'   },
                  { field: 'street', placeholder: 'Street' },
                ] as const
              ).map(({ field, placeholder }) => (
                <input
                  key={field}
                  type="text"
                  placeholder={placeholder}
                  value={{ street, city }[field]}
                  onChange={e => handleLocationInput(field, e.target.value)}
                  className="px-3 py-2 bg-gray-50 border border-gray-200 text-sm text-gray-700 rounded-xl focus:outline-none focus:border-(--acc-clr) focus:ring-1 focus:ring-(--acc-clr) placeholder:text-gray-400"
                />
              ))}
            </div>
          </div>

          {/* Services */}
          <div>
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-2">
              Services
            </p>
            <div className="flex flex-wrap gap-1.5">
              {SERVICES.map(({ key, label }) => {
                const active = selectedServices.includes(key);
                return (
                  <button
                    key={key}
                    onClick={() => toggleService(key)}
                    className="text-[11px] px-2.5 py-1 rounded-full border transition font-medium"
                    style={
                      active
                        ? { backgroundColor: 'var(--acc-clr)', color: '#fff', borderColor: 'var(--acc-clr)' }
                        : { backgroundColor: '#fff', color: '#6b7280', borderColor: '#e5e7eb' }
                    }
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Animals */}
          <div>
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-2">
              Animals Handled
            </p>
            <div className="flex flex-wrap gap-1.5">
              {ANIMALS.map(animal => {
                const active = selectedAnimals.includes(animal.toLowerCase());
                return (
                  <button
                    key={animal}
                    onClick={() => toggleAnimal(animal)}
                    className="text-[11px] px-2.5 py-1 rounded-full border transition font-medium"
                    style={
                      active
                        ? { backgroundColor: 'var(--acc-clr)', color: '#fff', borderColor: 'var(--acc-clr)' }
                        : { backgroundColor: '#fff', color: '#6b7280', borderColor: '#e5e7eb' }
                    }
                  >
                    {animal}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Result line: status on the left, Clear on the right */}
      {(hasFilters || loading || error) && (
        <div className="flex items-center justify-between gap-3 px-1">
          <p className={`text-xs ${error ? 'text-red-500' : 'text-gray-500'} ${loading ? 'animate-pulse' : ''}`}>
            {loading
              ? 'Searching...'
              : error
                ? error
                : resultCount === null
                  ? ''
                  : state
                    ? resultCount === 0
                      ? `No clinics registered in ${state} yet.`
                      : `${resultCount} clinic${resultCount === 1 ? '' : 's'} in ${state}`
                    : `${resultCount} clinic${resultCount === 1 ? '' : 's'} found`}
          </p>

          {hasFilters && (
            <button
              onClick={clearAll}
              className="text-xs font-semibold text-(--acc-clr) hover:underline shrink-0"
            >
              Clear all
            </button>
          )}
        </div>
      )}

      {notFoundLocally && !loading && (
        <div className="flex items-start gap-2 px-3 py-2 rounded-xl border border-amber-200 bg-amber-50 text-amber-700 text-xs">
          <AlertCircle size={13} className="mt-0.5 shrink-0" />
          <span>
            No clinics in your specified location offer this service — showing best matches by rating.
          </span>
        </div>
      )}
    </div>
  );
}