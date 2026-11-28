import { DashboardShell } from "@/components/DashboardShell";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f9f9ff] text-[#05051e]">
      <DashboardShell>{children}</DashboardShell>
    </div>
  );
}
