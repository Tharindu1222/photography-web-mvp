import CalendarManager from "@/components/admin/CalendarManager";

export const metadata = { title: "Calendar · Admin" };

export default function AdminCalendarPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] tracking-[0.25em] uppercase text-[#E5A93C]">
          Operations
        </p>
        <h1 className="mt-2 font-display text-3xl font-light">Calendar</h1>
        <p className="mt-2 text-sm text-[#8E8E93]">
          Block dates for offline commitments. Held/confirmed bookings also show
          as unavailable.
        </p>
      </div>
      <CalendarManager />
    </div>
  );
}
