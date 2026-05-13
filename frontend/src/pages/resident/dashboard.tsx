import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth-context";
import ResidentLayout from "@/components/layout/resident-layout";
import { useGetResidentDashboard, getGetResidentDashboardQueryKey } from "@/api-client";
import StatusBadge from "@/components/status-badge";
import { Plus, FileText, Clock, Users, AlertCircle, ChevronRight, Ticket } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

function formatTime(iso: string) {
  try { return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); } catch { return ""; }
}
function formatDate(iso: string) {
  try { return new Date(iso).toLocaleDateString([], { month: "short", day: "numeric" }); } catch { return ""; }
}

export default function ResidentDashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const { data, isLoading } = useGetResidentDashboard(
    { flatNumber: user?.flatNumber ?? "", residentId: user?.residentId ?? "" },
    { query: { queryKey: getGetResidentDashboardQueryKey({ flatNumber: user?.flatNumber ?? "", residentId: user?.residentId ?? "" }) } }
  );

  const quickActions = [
    { label: "Create Pass", icon: Plus, path: "/resident/visitors/new", color: "bg-blue-50 text-blue-700" },
    { label: "Raise Complaint", icon: AlertCircle, path: "/resident/complaints/new", color: "bg-red-50 text-red-700" },
    { label: "Visitor History", icon: Users, path: "/resident/visitors", color: "bg-green-50 text-green-700" },
    { label: "Track Complaints", icon: FileText, path: "/resident/complaints", color: "bg-purple-50 text-purple-700" },
  ];

  return (
    <ResidentLayout>
      <div className="p-4 space-y-5">
        {/* Greeting */}
        <div className="pt-2">
          <h1 className="text-xl font-bold text-gray-900">Welcome back, {user?.name ?? "Resident"}</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {user?.flatNumber && `Flat ${user.flatNumber}`} &middot; Highland Heights Residence
          </p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-3">
          {isLoading ? (
            Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)
          ) : (
            <>
              <div className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm" data-testid="stat-active-passes">
                <div className="flex items-center justify-between mb-2">
                  <Ticket className="text-blue-500 w-4 h-4" />
                </div>
                <div className="text-3xl font-bold text-primary">{String(data?.activePasses ?? 0).padStart(2, "0")}</div>
                <div className="text-xs text-gray-500 mt-1">Active Passes</div>
                <button onClick={() => setLocation("/resident/visitors")} className="text-xs text-primary font-medium mt-1 flex items-center gap-0.5">
                  View Details <ChevronRight className="w-3 h-3" />
                </button>
              </div>
              <div className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm" data-testid="stat-active-complaints">
                <div className="flex items-center justify-between mb-2">
                  <AlertCircle className="text-red-500 w-4 h-4" />
                </div>
                <div className="text-3xl font-bold text-red-600">{String(data?.activeComplaints ?? 0).padStart(2, "0")}</div>
                <div className="text-xs text-gray-500 mt-1">Open Complaints</div>
                <button onClick={() => setLocation("/resident/complaints")} className="text-xs text-primary font-medium mt-1 flex items-center gap-0.5">
                  Track Status <ChevronRight className="w-3 h-3" />
                </button>
              </div>
              <div className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm" data-testid="stat-visitors-today">
                <div className="flex items-center justify-between mb-2">
                  <Users className="text-green-500 w-4 h-4" />
                </div>
                <div className="text-3xl font-bold text-green-600">{data?.visitorsToday ?? 0}</div>
                <div className="text-xs text-gray-500 mt-1">Visitors Today</div>
              </div>
            </>
          )}
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((action) => (
              <button
                key={action.path}
                onClick={() => setLocation(action.path)}
                className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm flex flex-col items-center gap-2 active:scale-95 transition-transform"
                data-testid={`quick-action-${action.label.toLowerCase().replace(" ", "-")}`}
              >
                <div className={`p-2.5 rounded-xl ${action.color}`}>
                  <action.icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-semibold text-gray-700">{action.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Recent Visitors */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-700">Recent Visitors</h2>
            <button onClick={() => setLocation("/resident/visitors")} className="text-xs text-primary font-medium">View All</button>
          </div>
          <div className="space-y-2">
            {isLoading ? (
              Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)
            ) : data?.recentPasses?.length === 0 ? (
              <div className="bg-white rounded-xl p-4 text-center text-sm text-gray-400 border border-gray-100">No recent visitors</div>
            ) : (
              data?.recentPasses?.slice(0, 3).map((pass) => (
                <button
                  key={pass.id}
                  onClick={() => setLocation(`/resident/visitors/${pass.passId}`)}
                  className="w-full bg-white rounded-xl p-3 border border-gray-100 shadow-sm flex items-center justify-between"
                  data-testid={`visitor-card-${pass.id}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-primary text-sm font-bold">
                      {pass.visitorName[0]}
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-semibold text-gray-900">{pass.visitorName}</div>
                      <div className="text-xs text-gray-500">{pass.purpose} &middot; {formatTime(pass.createdAt)}</div>
                    </div>
                  </div>
                  <StatusBadge status={pass.status} size="sm" />
                </button>
              ))
            )}
          </div>
        </div>

        {/* Recent Complaints */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-700">Recent Complaints</h2>
            <button onClick={() => setLocation("/resident/complaints")} className="text-xs text-primary font-medium">Track</button>
          </div>
          <div className="space-y-2">
            {isLoading ? (
              Array(2).fill(0).map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)
            ) : data?.recentComplaints?.length === 0 ? (
              <div className="bg-white rounded-xl p-4 text-center text-sm text-gray-400 border border-gray-100">No complaints</div>
            ) : (
              data?.recentComplaints?.slice(0, 3).map((c) => (
                <div key={c.id} className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm flex items-center justify-between"
                  data-testid={`complaint-card-${c.id}`}>
                  <div>
                    <div className="text-sm font-semibold text-gray-900 truncate max-w-[200px]">{c.title}</div>
                    <div className="text-xs text-gray-500">{c.complaintId} &middot; {formatDate(c.createdAt)}</div>
                  </div>
                  <StatusBadge status={c.status} size="sm" />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </ResidentLayout>
  );
}
