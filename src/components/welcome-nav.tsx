// components/welcome-nav.tsx

'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth';
import { getUserProfile } from '@/libs/api/user';
import { User, PawPrint, Calendar, Activity, ChevronRight } from 'lucide-react';
import Link from 'next/link';

export default function WelcomeNav() {
    const { profile, setProfile, token } = useAuthStore();
    const [loading, setLoading] = useState(true);
    const [petCount, setPetCount] = useState(0);

    useEffect(() => {
        async function loadProfile() {
            // If we have a token but no profile, fetch it
            if (token && !profile) {
                try {
                    const userProfile = await getUserProfile();
                    // setProfile expects both profile and token
                    setProfile(userProfile, token);
                    setPetCount(userProfile.pets?.length || 0);
                } catch (error) {
                    console.error('Failed to load profile:', error);
                } finally {
                    setLoading(false);
                }
            } else if (profile) {
                // Profile already exists in store
                setPetCount(profile.pets?.length || 0);
                setLoading(false);
            } else {
                // No token and no profile
                setLoading(false);
            }
        }

        loadProfile();
    }, [profile, setProfile, token]);

    if (loading) {
        return (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-4 lg:px-6 py-5 animate-pulse">
                <div className="flex items-center justify-between gap-4">
                    <div className="flex-1">
                        <div className="h-5 bg-gray-100 rounded w-48 mb-2" />
                        <div className="h-4 bg-gray-100 rounded w-64" />
                    </div>
                    <div className="h-9 w-20 bg-gray-100 rounded-lg" />
                </div>
            </div>
        );
    }

    // If no profile or token, show a limited version
    if (!profile || !token) {
        return (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-4 lg:px-6 py-5">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center shrink-0">
                        <User className="w-5 h-5 text-gray-400" />
                    </div>
                    <div>
                        <h1 className="text-base lg:text-lg font-bold text-sec-clr sec-ff">
                            Welcome back
                        </h1>
                        <p className="text-sm text-gray-500 pry-ff mt-0.5">
                            Please login to view your pets.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    const fullname = profile.fullname || 'Pet Owner';
    const firstName = fullname.split(' ')[0] || 'Pet Owner';

    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-4 lg:px-6 py-5">
            <div className="flex items-center justify-between gap-4">
                {/* Welcome text */}
                <div className="min-w-0">
                    <h1 className="text-base lg:text-xl font-bold text-sec-clr sec-ff truncate">
                        Welcome back, {firstName}
                    </h1>
                    <p className="text-sm text-gray-500 pry-ff mt-0.5">
                        Here&apos;s what&apos;s happening with your pets today.
                    </p>
                </div>

                {/* Pet count + link */}
                <div className="flex items-center gap-4 shrink-0">
                    <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-1.5">
                        <PawPrint className="w-4 h-4 text-acc-clr" />
                        <span className="text-sm font-semibold text-sec-clr sec-ff">
                            {petCount} {petCount === 1 ? 'Pet' : 'Pets'}
                        </span>
                    </div>

                    <Link
                        href="/dashboard/profile"
                        className="hidden sm:flex items-center gap-0.5 text-sm font-semibold text-acc-clr hover:text-green-600 transition-colors sec-ff"
                    >
                        View all
                        <ChevronRight className="w-4 h-4" />
                    </Link>
                </div>
            </div>

            {/* Quick links - mobile only */}
            <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-gray-100 sm:hidden">
                <Link
                    href="/dashboard/pets"
                    className="flex items-center justify-center gap-1.5 rounded-lg border border-gray-200 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors sec-ff"
                >
                    <PawPrint className="w-3.5 h-3.5 text-acc-clr" />
                    Pets
                </Link>
                <Link
                    href="/dashboard/appointments"
                    className="flex items-center justify-center gap-1.5 rounded-lg border border-gray-200 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors sec-ff"
                >
                    <Calendar className="w-3.5 h-3.5 text-acc-clr" />
                    Appointments
                </Link>
                <Link
                    href="/dashboard/records"
                    className="flex items-center justify-center gap-1.5 rounded-lg border border-gray-200 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors sec-ff"
                >
                    <Activity className="w-3.5 h-3.5 text-acc-clr" />
                    Records
                </Link>
            </div>
        </div>
    );
}