import Sidebar from "../components/dashboard/Sidebat";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#F2F5F6]">
      <Sidebar />
      <main className="px-5 pb-10 pt-24 lg:ml-64 lg:px-10 lg:pt-10">{children}</main>
    </div>
  );
}