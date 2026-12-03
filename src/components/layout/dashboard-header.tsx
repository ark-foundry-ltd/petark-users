/* eslint-disable react-hooks/set-state-in-effect */
// Owner dashboard header. LEFT: where you are (page title, greeting on home).
// RIGHT: your name/initials with the account menu.
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut, UserCircle2 } from "lucide-react";
import { useAuthStore } from "@/store/auth";

type HeaderProfile = {
    fullname?: string;
    email?: string;
} | null;

const HOME_PATH = "/dashboard";

// "/dashboard/records/65f..." -> "Records". Skips record ids so nested pages still read well.
function pageTitle(pathname: string): string | null {
    const segments = pathname.split("/").filter(Boolean).slice(1); // drop "dashboard"
    const meaningful = segments.filter((s) => !/^[0-9a-f]{24}$/i.test(s) && !/^\d+$/.test(s));
    const last = meaningful.at(-1);
    if (!last) return null;
    return last.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());
}

export default function DashboardHeader() {
    const pathname = usePathname();
    const { profile: profileRaw, logout } = useAuthStore();
    const profile = profileRaw as unknown as HeaderProfile;

    const [menuOpen, setMenuOpen] = useState(false);
    const [greeting, setGreeting] = useState("Welcome");
    const menuRef = useRef<HTMLDivElement>(null);

    const isHome = pathname === HOME_PATH;

    const displayName = profile?.fullname || "Pet Owner";
    const firstName = displayName.split(" ")[0];
    const initials =
        displayName.split(" ").filter(Boolean).map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "?";

    const title = isHome ? "Dashboard" : pageTitle(pathname) ?? "Dashboard";

    // Computed after mount so server and client render the same markup
    useEffect(() => {
        const h = new Date().getHours();
        setGreeting(h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening");
    }, []);

    // Close the menu on outside click / Escape
    useEffect(() => {
        if (!menuOpen) return;
        const onDown = (e: MouseEvent) => {
            if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setMenuOpen(false);
        };
        document.addEventListener("mousedown", onDown);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onDown);
            document.removeEventListener("keydown", onKey);
        };
    }, [menuOpen]);

    return (
        <header className="hidden md:flex sticky top-0 z-30 h-16 shrink-0 bg-white border-b border-gray-200 pry-ff items-center justify-between gap-3 px-4 md:px-6">
            {/* LEFT: where you are */}
            <div className="min-w-0">
                <h1 className="text-base md:text-lg font-semibold tracking-tight text-sec-clr sec-ff truncate">
                    {title}
                </h1>
                {isHome && (
                    <p className="hidden sm:block text-xs text-gray-500 truncate">
                        {greeting}, {firstName}
                    </p>
                )}
            </div>

            {/* RIGHT: account */}
            <div ref={menuRef} className="relative shrink-0">
                <button
                    type="button"
                    onClick={() => setMenuOpen((o) => !o)}
                    aria-haspopup="true"
                    aria-expanded={menuOpen}
                    className="flex items-center gap-2.5 pl-1.5 pr-2 py-1.5 rounded-lg hover:bg-gray-100 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acc-clr"
                >
                    <span className="h-8 w-8 rounded-full bg-acc-clr flex items-center justify-center text-white font-semibold text-sm">
                        {initials}
                    </span>
                    <span className="hidden md:block text-left min-w-0 max-w-40">
                        <span className="block text-sm font-medium text-gray-800 truncate">{displayName}</span>
                        <span className="block text-xs text-gray-500 truncate">Pet owner</span>
                    </span>
                    <ChevronDown
                        className={`h-4 w-4 text-gray-500 transition-transform duration-200 ${menuOpen ? "rotate-180" : ""}`}
                    />
                </button>

                {menuOpen && (
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden z-50">
                        <div className="px-4 py-3 border-b border-gray-100">
                            <p className="text-sm font-semibold text-gray-900 truncate">{displayName}</p>
                            {profile?.email && (
                                <p className="text-xs text-gray-500 truncate mt-0.5">{profile.email}</p>
                            )}
                        </div>
                        <div className="py-1">
                            <Link
                                href="/dashboard/profile"
                                onClick={() => setMenuOpen(false)}
                                className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                            >
                                <UserCircle2 className="h-4 w-4 text-gray-500" />
                                Profile
                            </Link>
                            <button
                                type="button"
                                onClick={() => {
                                    setMenuOpen(false);
                                    logout();
                                }}
                                className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                            >
                                <LogOut className="h-4 w-4" />
                                Sign out
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </header>
    );
}