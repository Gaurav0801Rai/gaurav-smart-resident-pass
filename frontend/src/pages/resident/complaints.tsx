import { useState } from "react";
import { useLocation } from "wouter";
import ResidentLayout from "@/components/layout/resident-layout";
import { useListComplaints, getListComplaintsQueryKey } from "@/api-client";
import StatusBadge from "@/components/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Search, Plus } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

const STATUS_TABS = ["All Status", "Open", "In Progress", "Resolved", "Closed"];
const PRIORITY_COLORS: Record<string, string> = {
  high: "bg-red-100 text-red-700",
  medium: "bg-yellow-100 text-yellow-700",
  low: "bg-green-100 text-green-700",
};

function formatDate(iso: string) {
  try { return new Date(iso).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" }); } catch { return ""; }
}

export default function ComplaintsPage() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("All Status");

  const statusParam = activeTab === "All Status" ? undefined : activeTab;

  const { data: complaints, isLoading } = useListComplaints(
    { residentId: user?.residentId ?? "", status: statusParam, search: search || undefined },
    { query: { queryKey: getListComplaintsQueryKey({ residentId: user?.residentId ?? "", status: statusParam }) } }
  );

  return (
    <ResidentLayout>
      <div className="p-4 space-y-4">
        <div className="pt-2">
          <h1 className="text-xl font-bold text-gray-900">My Complaints</h1>
          <p className="text-sm text-gray-500 mt-0.5">Track your maintenance and service requests.</p>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            className="pl-9"
            placeholder="Search complaints by ID or keywords..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            data-testid="input-search"
          />
        </div>

        {/* Status Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {STATUS_TABS.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors flex-shrink-0 ${
                activeTab === tab ? "bg-primary text-white" : "bg-white text-gray-500 border border-gray-200"
              }`}
              data-testid={`tab-${tab.toLowerCase().replace(/\s/g, "-")}`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Complaints List */}
        <div className="space-y-3">
          {isLoading ? (
            Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-36 rounded-xl" />)
          ) : complaints?.length === 0 ? (
            <div className="bg-white rounded-xl p-8 text-center border border-gray-100">
              <div className="text-gray-400 text-sm">No complaints found</div>
              <button
                onClick={() => setLocation("/resident/complaints/new")}
                className="mt-3 text-primary text-sm font-medium"
              >
                Raise a new complaint
              </button>
            </div>
          ) : (
            complaints?.map(c => (
              <div
                key={c.id}
                className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm space-y-3"
                data-testid={`complaint-card-${c.id}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono text-gray-400">{c.complaintId}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${PRIORITY_COLORS[c.priority] ?? "bg-gray-100 text-gray-600"}`}>
                        {c.category}
                      </span>
                    </div>
                    <div className="font-semibold text-gray-900 mt-1">{c.title}</div>
                    <div className="text-sm text-gray-500 mt-1 line-clamp-2">{c.description}</div>
                  </div>
                  <StatusBadge status={c.status} size="sm" />
                </div>

                <div className="flex gap-4 text-xs text-gray-500">
                  <div>
                    <div className="font-medium text-gray-700">Reported On</div>
                    <div>{formatDate(c.createdAt)}</div>
                  </div>
                  {c.assignedPerson && (
                    <div>
                      <div className="font-medium text-gray-700">Assigned To</div>
                      <div>{c.assignedPerson}</div>
                    </div>
                  )}
                </div>

                {/* Status Timeline */}
                {Array.isArray(c.statusTimeline) && c.statusTimeline.length > 0 && (
                  <div className="border-t border-gray-100 pt-3 space-y-2">
                    <div className="text-xs font-semibold text-gray-600">Activity Timeline</div>
                    {(c.statusTimeline as Array<{ status: string; timestamp: string; note?: string }>).slice(-3).map((item, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs">
                        <div className="w-2 h-2 rounded-full bg-primary mt-1 shrink-0" />
                        <div>
                          <span className="font-semibold text-gray-700">{item.note ?? item.status}</span>
                          <span className="text-gray-400 ml-1">{formatDate(item.timestamp)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Admin Note */}
                {c.adminNote && (
                  <div className="bg-blue-50 rounded-lg p-3 text-xs text-blue-700 border border-blue-100">
                    <div className="font-semibold mb-1">Internal Admin Notes</div>
                    {c.adminNote}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        <button
          onClick={() => setLocation("/resident/complaints/new")}
          className="fixed bottom-20 right-4 w-14 h-14 bg-primary text-white rounded-full flex items-center justify-center shadow-lg"
          data-testid="button-new-complaint"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>
    </ResidentLayout>
  );
}
