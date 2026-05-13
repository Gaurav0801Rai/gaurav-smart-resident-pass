import { useState } from "react";
import AdminLayout from "@/components/layout/admin-layout";
import { useListVisitorPasses, getListVisitorPassesQueryKey } from "@/api-client";
import StatusBadge from "@/components/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Car, Clock, Users } from "lucide-react";

const STATUSES = ["All", "Active", "Entered", "Exited", "Expired", "Cancelled"];

function formatDateTime(iso: string) {
  try { return new Date(iso).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }); } catch { return ""; }
}

export default function AdminVisitors() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [flatFilter, setFlatFilter] = useState("");

  const { data: passes, isLoading } = useListVisitorPasses(
    {
      status: statusFilter !== "All" ? statusFilter : undefined,
      flatNumber: flatFilter || undefined,
      search: search || undefined,
    },
    {
      query: {
        queryKey: getListVisitorPassesQueryKey({
          status: statusFilter !== "All" ? statusFilter : undefined,
          flatNumber: flatFilter || undefined,
          search: search || undefined,
        })
      }
    }
  );

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Visitor Logs</h1>
          <p className="text-sm text-gray-500 mt-0.5">All visitor entries and exits across the society.</p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              className="pl-9"
              placeholder="Search visitor, resident, pass ID..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              data-testid="input-search"
            />
          </div>
          <Select onValueChange={setStatusFilter} defaultValue="All">
            <SelectTrigger className="w-36" data-testid="select-status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
          <Input
            placeholder="Flat number..."
            value={flatFilter}
            onChange={e => setFlatFilter(e.target.value)}
            className="w-32"
            data-testid="input-flat-filter"
          />
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Pass ID</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Visitor</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">Resident</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">Purpose</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden lg:table-cell">Entry / Exit</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  Array(5).fill(0).map((_, i) => (
                    <tr key={i} className="border-t border-gray-50">
                      <td colSpan={6} className="px-4 py-3"><Skeleton className="h-8 w-full" /></td>
                    </tr>
                  ))
                ) : passes?.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-gray-400">
                      <Users className="w-10 h-10 mx-auto mb-2 text-gray-200" />
                      No visitor passes found
                    </td>
                  </tr>
                ) : (
                  passes?.map(pass => (
                    <tr key={pass.id} className="border-t border-gray-50 hover:bg-gray-50 transition-colors" data-testid={`pass-row-${pass.id}`}>
                      <td className="px-4 py-4 font-mono text-primary font-semibold text-xs">{pass.passId}</td>
                      <td className="px-4 py-4">
                        <div className="font-semibold text-gray-900">{pass.visitorName}</div>
                        <div className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                          {pass.vehicleNumber && <><Car className="w-3 h-3" />{pass.vehicleNumber}</>}
                          {!pass.vehicleNumber && pass.visitorMobile}
                        </div>
                      </td>
                      <td className="px-4 py-4 hidden sm:table-cell">
                        <div className="font-semibold text-gray-900 text-sm">{pass.residentName}</div>
                        <div className="text-xs text-gray-400">Flat {pass.flatNumber}, {pass.wing}</div>
                      </td>
                      <td className="px-4 py-4 hidden md:table-cell text-gray-600">{pass.purpose}</td>
                      <td className="px-4 py-4"><StatusBadge status={pass.status} size="sm" /></td>
                      <td className="px-4 py-4 hidden lg:table-cell">
                        <div className="space-y-1">
                          {pass.entryTime && (
                            <div className="text-xs text-gray-500 flex items-center gap-1">
                              <Clock className="w-3 h-3 text-green-500" /> In: {formatDateTime(pass.entryTime)}
                            </div>
                          )}
                          {pass.exitTime && (
                            <div className="text-xs text-gray-500 flex items-center gap-1">
                              <Clock className="w-3 h-3 text-red-400" /> Out: {formatDateTime(pass.exitTime)}
                            </div>
                          )}
                          {!pass.entryTime && !pass.exitTime && (
                            <div className="text-xs text-gray-400">—</div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {passes && passes.length > 0 && (
            <div className="px-4 py-3 border-t border-gray-100 text-xs text-gray-400">
              Showing {passes.length} visitor {passes.length === 1 ? "pass" : "passes"}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
