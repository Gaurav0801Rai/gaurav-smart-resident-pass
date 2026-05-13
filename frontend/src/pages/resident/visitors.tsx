import { useState } from "react";
import { useLocation } from "wouter";
import ResidentLayout from "@/components/layout/resident-layout";
import { useListVisitorPasses, getListVisitorPassesQueryKey } from "@/api-client";
import StatusBadge from "@/components/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Search, Plus, Car, Clock } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

const TABS = ["All Visitors", "Active", "Expired"];

function formatTime(iso: string) {
  try { return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); } catch { return ""; }
}

export default function VisitorsPage() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("All Visitors");

  const statusParam = activeTab === "Active" ? "Active" : activeTab === "Expired" ? "Expired" : undefined;

  const { data: passes, isLoading } = useListVisitorPasses(
    { flatNumber: user?.flatNumber ?? "", search: search || undefined, status: statusParam },
    { query: { queryKey: getListVisitorPassesQueryKey({ flatNumber: user?.flatNumber ?? "", search: search || undefined, status: statusParam }) } }
  );

  const activeCount = passes?.filter(p => p.status === "Active" || p.status === "Entered").length ?? 0;

  return (
    <ResidentLayout>
      <div className="p-4 space-y-4">
        <div className="pt-2">
          <h1 className="text-xl font-bold text-gray-900">Visitor Log</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage and track society entries in real-time.</p>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            className="pl-9"
            placeholder="Search by name or plate number..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            data-testid="input-search"
          />
        </div>

        {/* Active Visitors Banner */}
        <div className="bg-primary rounded-xl p-4 text-white">
          <div className="text-sm font-medium opacity-80">Active Visitors Now</div>
          <div className="text-4xl font-bold mt-1">{activeCount}</div>
          <button className="mt-2 text-sm border border-white/30 rounded-lg px-3 py-1.5 hover:bg-white/10 transition-colors w-full text-center">
            View Details
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          {TABS.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                activeTab === tab ? "bg-primary text-white" : "bg-white text-gray-500 border border-gray-200"
              }`}
              data-testid={`tab-${tab.toLowerCase().replace(/\s/g, "-")}`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Pass List */}
        <div className="space-y-3">
          {isLoading ? (
            Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)
          ) : passes?.length === 0 ? (
            <div className="bg-white rounded-xl p-8 text-center border border-gray-100">
              <div className="text-gray-400 text-sm">No visitor passes found</div>
            </div>
          ) : (
            passes?.map(pass => (
              <button
                key={pass.id}
                onClick={() => setLocation(`/resident/visitors/${pass.passId}`)}
                className="w-full bg-white rounded-xl p-4 border border-gray-100 shadow-sm flex items-center justify-between text-left"
                data-testid={`pass-card-${pass.id}`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary text-sm font-bold">
                    {pass.visitorName.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900 text-sm">{pass.visitorName}</div>
                    <div className="text-xs text-gray-500 flex items-center gap-2 mt-0.5">
                      {pass.status === "Entered" && <><Clock className="w-3 h-3" />Entered: {formatTime(pass.entryTime ?? "")}</>}
                      {pass.status === "Exited" && <><Car className="w-3 h-3" />Exited: {formatTime(pass.exitTime ?? "")}</>}
                      {pass.status === "Active" && <><Clock className="w-3 h-3" />Valid until {formatTime(pass.validUntil)}</>}
                      {pass.status === "Expired" && "Pass Expired"}
                      {pass.vehicleNumber && <span className="ml-1">{pass.vehicleNumber}</span>}
                    </div>
                  </div>
                </div>
                <StatusBadge status={pass.status} size="sm" />
              </button>
            ))
          )}
        </div>

        {/* Create button */}
        <div className="pb-4">
          <button
            onClick={() => setLocation("/resident/visitors/new")}
            className="w-full bg-primary text-white rounded-xl py-4 font-semibold flex items-center justify-center gap-2"
            data-testid="button-create-pass"
          >
            <Plus className="w-5 h-5" />
            Create New Invite
          </button>
        </div>
      </div>
    </ResidentLayout>
  );
}
