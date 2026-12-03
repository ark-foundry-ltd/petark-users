'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { getUserProfile } from '@/libs/api/user';
import type { Pet } from '@/libs/api/user';
import { Loader2, PawPrint, Weight, Venus, Mars, CircleHelp, Cake } from 'lucide-react';

function GenderIcon({ gender }: Readonly<{ gender?: string }>) {
  const g = gender?.toLowerCase();
  if (g === 'male')   return <Mars  className="w-3.5 h-3.5 text-blue-500" />;
  if (g === 'female') return <Venus className="w-3.5 h-3.5 text-pink-500" />;
  return <CircleHelp className="w-3.5 h-3.5 text-gray-300" />;
}

function Stat({
  label,
  children,
}: Readonly<{ label: string; children: React.ReactNode }>) {
  return (
    <div className="flex-1 min-w-0 rounded-xl bg-gray-50 border border-gray-100 px-2.5 py-1.5">
      <p className="text-[9px] font-semibold uppercase tracking-wide text-gray-400 sec-ff">{label}</p>
      <div className="mt-0.5 flex items-center gap-1 text-xs font-bold text-sec-clr sec-ff">
        {children}
      </div>
    </div>
  );
}

function PetCard({ pet }: Readonly<{ pet: Pet }>) {
  return (
    <div className="group flex items-stretch bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-green-200 transition-all duration-200 overflow-hidden w-full">

      {/* Photo */}
      <div className="relative w-28 sm:w-36 shrink-0 bg-green-50">
        {pet.photo && pet.photo !== '' ? (
          <>
            <Image
              src={pet.photo}
              alt={pet.name}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/15 to-transparent" />
          </>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-14 h-14 rounded-full bg-white/80 flex items-center justify-center">
              <PawPrint className="w-7 h-7 text-acc-clr" />
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 p-3 sm:p-4 flex flex-col justify-between gap-3">

        {/* Name + status */}
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base font-bold text-sec-clr sec-ff truncate">{pet.name}</h3>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 sec-ff bg-green-50 text-green-700 border border-green-200">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
              Healthy
            </span>
          </div>

          <p className="text-xs text-gray-500 pry-ff mt-0.5 truncate">
            {pet.species}{pet.breed ? ` · ${pet.breed}` : ''}
          </p>
        </div>

        {/* Stats */}
        <div className="flex items-stretch gap-2">
          {pet.age && (
            <Stat label="Age">
              <Cake className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span className="truncate">{pet.age} yrs</span>
            </Stat>
          )}

          {pet.weight && (
            <Stat label="Weight">
              <Weight className="w-3.5 h-3.5 text-blue-500 shrink-0" />
              <span className="truncate">{pet.weight} kg</span>
            </Stat>
          )}

          {pet.gender && (
            <Stat label="Gender">
              <GenderIcon gender={pet.gender} />
              <span className="capitalize truncate">{pet.gender}</span>
            </Stat>
          )}
        </div>
      </div>
    </div>
  );
}

function PetCardSkeleton() {
  return (
    <div className="flex items-stretch bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden w-full animate-pulse">
      <div className="w-28 sm:w-36 shrink-0 bg-gray-100" />
      <div className="flex-1 p-3 sm:p-4 flex flex-col justify-between gap-4">
        <div>
          <div className="h-4 w-1/2 rounded bg-gray-100" />
          <div className="h-3 w-1/3 rounded bg-gray-100 mt-2" />
        </div>
        <div className="flex gap-2">
          <div className="h-10 flex-1 rounded-xl bg-gray-100" />
          <div className="h-10 flex-1 rounded-xl bg-gray-100" />
          <div className="h-10 flex-1 rounded-xl bg-gray-100" />
        </div>
      </div>
    </div>
  );
}

export default function MyPets() {
  const [pets, setPets]       = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    getUserProfile()
      .then((profile) => setPets(profile.pets ?? []))
      .catch(() => setError('Failed to load pets'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <PetCardSkeleton />
      </div>
    );
  }

  if (error) {
    return <p className="text-sm text-red-500 text-center py-6">{error}</p>;
  }

  if (pets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 gap-2 bg-white rounded-2xl border border-dashed border-gray-200 text-gray-400">
        <PawPrint size={32} strokeWidth={1.5} />
        <p className="text-sm pry-ff">No pets added yet</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {pets.map((pet) => (
        <PetCard key={pet.id} pet={pet} />
      ))}
    </div>
  );
}