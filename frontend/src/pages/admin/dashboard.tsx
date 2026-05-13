import AdminLayout from "@/components/layout/admin-layout";
import { useGetAdminDashboard, getGetAdminDashboardQueryKey } from "@/api-client";
import StatusBadge from "@/components/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Users, AlertTriangle, UserCheck, Edit } from "lucide-react";

function formatTime(iso: string) {
  try { return new Date(iso).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }); } catch { return ""; }
}

const PRIORITY_COLORS: Record<string, string> = {
  high: "bg-red-100 text-red-700",
  medium: "bg-amber-100 text-amber-700",
  low: "bg-green-100 text-green-700",
};

export default function AdminDashboard() {
  const { data, isLoading } = useGetAdminDashboard({
    query: { queryKey: getGetAdminDashboardQueryKey() }
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Good Morning, Admin</h1>
          <p className="text-sm text-gray-500 mt-1">Here's a snapshot of the society management status for today.</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {isLoading ? (
            Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)
          ) : (
            <>
              <div className="bg-white rounded-xl p-5 border border-l-4 border-l-blue-500 border-gray-100 shadow-sm" data-testid="stat-visitors-today">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-500 font-medium">Visitors Today</span>
                  <Users className="w-5 h-5 text-blue-500" />
                </div>
                <div className="text-4xl font-bold text-gray-900">{data?.visitorsToday ?? 0}</div>
                <div className="text-xs text-green-600 font-medium mt-1">+12% vs avg</div>
              </div>
              <div className="bg-white rounded-xl p-5 border border-l-4 border-l-red-500 border-gray-100 shadow-sm" data-testid="stat-open-complaints">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-500 font-medium">Open Complaints</span>
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                </div>
                <div className="text-4xl font-bold text-gray-900">{String(data?.openComplaints ?? 0).padStart(2, "0")}</div>
                {(data?.openComplaints ?? 0) > 0 && (
                  <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-semibold">Urgent</span>
                )}
              </div>
              <div className="bg-white rounded-xl p-5 border border-l-4 border-l-green-500 border-gray-100 shadow-sm" data-testid="stat-active-visitors">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-500 font-medium">Active Inside</span>
                  <UserCheck className="w-5 h-5 text-green-500" />
                </div>
                <div className="text-4xl font-bold text-gray-900">{data?.activeVisitors ?? 0}</div>
                <div className="text-xs text-gray-400 font-medium mt-1">currently on premises</div>
              </div>
            </>
          )}
        </div>

        {/* Chart + Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Chart */}
          <div className="lg:col-span-2 bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-gray-900">Visitor Traffic Trend</h2>
              <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-lg">Last 7 Days</span>
            </div>
            {isLoading ? (
              <Skeleton className="h-48 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={data?.visitorTrend ?? []} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: "8px", border: "1px solid #e5e7eb", fontSize: "12px" }}
                    cursor={{ fill: "rgba(59,130,246,0.05)" }}
                  />
                  <Bar dataKey="count" fill="#1e3a5f" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
            <h2 className="font-bold text-gray-900 mb-4">Recent Activity</h2>
            {isLoading ? (
              Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-14 mb-2 rounded-lg" />)
            ) : (
              <div className="space-y-3">
                {data?.recentVisitorLogs?.slice(0, 4).map(log => (
                  <div key={log.id} className="flex items-start gap-3 pb-3 border-b border-gray-50 last:border-0">
                    <div className="w-8 h-8 bg-blue-50 rounded-full flex items-center justify-center shrink-0">
                      <Users className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-gray-900">{log.visitorName}</div>
                      <div className="text-xs text-gray-500">Flat {log.flatNumber} &bull; {log.purpose}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Maintenance Log Table */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-gray-100">
            <h2 className="font-bold text-gray-900">Society Maintenance Log</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Ticket ID</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Resident</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">Category</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">Priority</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  Array(3).fill(0).map((_, i) => (
                    <tr key={i}><td colSpan={6} className="px-5 py-3"><Skeleton className="h-8 w-full" /></td></tr>
                  ))
                ) : data?.recentComplaints?.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-8 text-gray-400">No complaints</td></tr>
                ) : (
                  data?.recentComplaints?.map(c => (
                    <tr key={c.id} className="border-t border-gray-50 hover:bg-gray-50 transition-colors" data-testid={`complaint-row-${c.id}`}>
                      <td className="px-5 py-4 font-mono text-primary text-sm font-semibold">#{c.complaintId}</td>
                      <td className="px-5 py-4">
                        <div className="font-semibold text-gray-900">{c.residentName}</div>
                        <div className="text-xs text-gray-400">Flat {c.flatNumber}</div>
                      </td>
                      <td className="px-5 py-4 hidden md:table-cell text-gray-600">{c.category}</td>
                      <td className="px-5 py-4 hidden sm:table-cell">
                        <span className={`text-xs px-2 py-1 rounded-full font-semibold ${PRIORITY_COLORS[c.priority] ?? "bg-gray-100 text-gray-600"}`}>
                          {c.priority.charAt(0).toUpperCase() + c.priority.slice(1)}
                        </span>
                      </td>
                      <td className="px-5 py-4"><StatusBadge status={c.status} size="sm" /></td>
                      <td className="px-5 py-4">
                        <button className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors" data-testid={`action-edit-${c.id}`}>
                          <Edit className="w-4 h-4 text-gray-500" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
