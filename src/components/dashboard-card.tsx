// Dashboard.tsx
"use client";
import PetCard from "@/components/pet-card";
import GetAppointments from "@/components/appointments/getAppointment";
import VisitCard from "@/components/visit-card";
import WelcomeNav from "@/components/welcome-nav";
import RemindersList from "./reminders/reminders-list";

export default function Dashboard() {
    return (
        <main className="min-h-screen px-2 sm:px-4 md:px-6 ">
            {/* Welcome Section */}
            <div className="mb-6">
                <WelcomeNav />
            </div>

            {/* Full width Pet Card */}
            <div className="mb-6">
                <PetCard />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 items-start gap-6">
                <GetAppointments />
                <VisitCard />

                {/* Reminders across all of the owner's pets, full width */}
                <section className="lg:col-span-2">
                    <RemindersList />
                </section>
            </div>
        </main>
    );
}