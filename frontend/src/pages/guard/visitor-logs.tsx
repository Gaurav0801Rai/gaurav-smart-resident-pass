import { useState } from "react";
import GuardLayout from "@/components/layout/guard-layout";
import { useListVisitorPasses, getListVisitorPassesQueryKey } from "@/api-client";
import StatusBadge from "@/components/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { ClipboardList, Search, Clock, Car, MapPin } from "lucide-react";

const STATUS_TABS = ["All", "Entered", "Exited", "Active", "Expired", "Cancelled"];

function formatDateTime(iso: string) {
  try {
    return new Date(iso).toLocaleString([], {
      month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
    });
  } catch {
    return "—";
  }
}

export default function GuardVisitorLogs() {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("All");

  const { data: passes, isLoading } = useListVisitorPasses(
    {
      status: activeTab !== "All" ? activeTab : undefined,
      search: search || undefined,
    },
    {
      query: {
        queryKey: getListVisitorPassesQueryKey({
          status: activeTab !== "All" ? activeTab : undefined,
          search: search || undefined,
        }),
      },
    }
  );

  return (
    <GuardLayout>
      <div className="p-4 space-y-4">
        <div className="pt-2">
          <h1 className="text-xl font-bold text-white">Visitor Logs</h1>
          <p className="text-sm text-gray-400 mt-0.5">Full history of all visitor passes.</p>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <Input
            className="pl-9 bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
            placeholder="Search by name, flat, or pass ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="input-search"
          />
        </div>

        {/* Status tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap flex-shrink-0 transition-colors ${
                activeTab === tab
                  ? "bg-blue-600 text-white"
                  : "bg-gray-800 text-gray-400 border border-gray-700"
              }`}
              data-testid={`tab-${tab.toLowerCase()}`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Log list */}
        {isLoading ? (
          <div className="space-y-3">
            {Array(4).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-xl bg-gray-800" />
            ))}
          </div>
        ) : !passes || passes.length === 0 ? (
          <div className="bg-gray-800 rounded-xl p-10 flex flex-col items-center gap-3 border border-gray-700">
            <ClipboardList className="w-10 h-10 text-gray-600" />
            <div className="text-gray-400 font-medium text-sm">No visitor logs found</div>
            <div className="text-gray-600 text-xs text-center">
              {search
                ? "Try a different search term."
                : "Logs will appear here as visitors enter and exit."}
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {passes.map((pass) => (
              <div
                key={pass.id}
                className="bg-gray-800 rounded-xl p-3 border border-gray-700 flex items-start gap-3"
                data-testid={`log-row-${pass.id}`}
              >
                <div className="w-9 h-9 bg-gray-700 rounded-full flex items-center justify-center text-gray-300 text-sm font-bold shrink-0">
                  {pass.visitorName.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-semibold text-white text-sm truncate">{pass.visitorName}</div>
                    <StatusBadge status={pass.status} size="sm" />
                  </div>
                  <div className="text-xs text-gray-500 flex flex-wrap gap-x-3 gap-y-0.5 mt-1">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> Flat {pass.flatNumber}
                    </span>
                    <span className="text-gray-600">{pass.purpose}</span>
                  </div>
                  <div className="text-xs text-gray-600 flex flex-wrap gap-x-3 mt-0.5">
                    {pass.entryTime && (
                      <span className="flex items-center gap-1 text-green-600">
                        <Clock className="w-3 h-3" /> In: {formatDateTime(pass.entryTime)}
                      </span>
                    )}
                    {pass.exitTime && (
                      <span className="flex items-center gap-1 text-red-500">
                        <Clock className="w-3 h-3" /> Out: {formatDateTime(pass.exitTime)}
                      </span>
                    )}
                    {pass.vehicleNumber && (
                      <span className="flex items-center gap-1">
                        <Car className="w-3 h-3" /> {pass.vehicleNumber}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </GuardLayout>
  );
}
