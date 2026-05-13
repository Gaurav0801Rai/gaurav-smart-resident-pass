import { useState } from "react";
import GuardLayout from "@/components/layout/guard-layout";
import { useGetVisitorPass, getGetVisitorPassQueryKey, useGetGuardDashboard, getGetGuardDashboardQueryKey, useUpdateVisitorPassStatus, getListVisitorPassesQueryKey } from "@/api-client";
import StatusBadge from "@/components/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, CheckCircle, LogOut, XCircle, Car, MapPin, Users, QrCode } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth-context";

function formatTime(iso: string) {
  try { return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); } catch { return ""; }
}

export default function GuardDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchId, setSearchId] = useState("");
  const [activePassId, setActivePassId] = useState<string | null>(null);

  const { data: dashboard, isLoading: dashLoading } = useGetGuardDashboard({
    query: { queryKey: getGetGuardDashboardQueryKey() }
  });

  const { data: pass, isLoading: passLoading } = useGetVisitorPass(
    activePassId ?? "",
    { query: { enabled: !!activePassId, queryKey: getGetVisitorPassQueryKey(activePassId ?? "") } }
  );

  const updateStatus = useUpdateVisitorPassStatus();

  const handleSearch = () => {
    if (searchId.trim()) {
      setActivePassId(searchId.trim());
    }
  };

  const handleAction = async (action: "approve_entry" | "mark_exit" | "deny_entry") => {
    if (!pass) return;
    try {
      await updateStatus.mutateAsync({
        passId: pass.passId,
        data: { action, guardName: user?.name ?? "Guard" }
      });
      queryClient.invalidateQueries({ queryKey: getGetVisitorPassQueryKey(pass.passId) });
      queryClient.invalidateQueries({ queryKey: getGetGuardDashboardQueryKey() });
      queryClient.invalidateQueries({ queryKey: getListVisitorPassesQueryKey() });
      const messages = {
        approve_entry: "Entry approved successfully!",
        mark_exit: "Exit recorded.",
        deny_entry: "Entry denied."
      };
      toast({ title: messages[action] });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Action failed";
      toast({ title: msg, variant: "destructive" });
    }
  };

  const isValidPass = pass && (pass.status === "Active" || pass.status === "Exited");
  const isEntered = pass?.status === "Entered";
  const isInvalid = pass && (pass.status === "Expired" || pass.status === "Cancelled");

  return (
    <GuardLayout>
      <div className="space-y-4 p-4">
        {/* QR Scanner Viewfinder */}
        <div className="relative bg-gray-900 rounded-xl overflow-hidden" style={{ aspectRatio: "1/0.65" }}>
          <div className="absolute inset-0 flex items-center justify-center">
            {/* Simulated building background */}
            <div className="absolute inset-0 opacity-30 bg-gradient-to-b from-gray-700 to-gray-900" />
            {/* Scanner corners */}
            <div className="relative w-48 h-36">
              {/* TL */}
              <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-blue-400 rounded-tl" />
              {/* TR */}
              <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-blue-400 rounded-tr" />
              {/* BL */}
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-blue-400 rounded-bl" />
              {/* BR */}
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-blue-400 rounded-br" />
              {/* Center QR icon */}
              <div className="absolute inset-0 flex items-center justify-center">
                <QrCode className="w-10 h-10 text-white opacity-70" />
              </div>
              {/* Scan line */}
              <div className="absolute inset-x-0 top-1/2 h-0.5 bg-blue-400/60" />
            </div>
          </div>
          <div className="absolute top-3 left-3 text-white text-sm font-semibold">Visitor Scanner</div>
          <div className="absolute top-3 right-3 flex items-center gap-1.5 text-xs text-green-400 font-medium">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            LIVE
          </div>
          <div className="absolute bottom-3 inset-x-0 flex justify-center">
            <p className="text-white/60 text-xs">Align QR Code to scan</p>
          </div>
        </div>

        {/* Manual Search */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              className="pl-9 bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
              placeholder="Enter Pass ID manually..."
              value={searchId}
              onChange={e => setSearchId(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleSearch()}
              data-testid="input-pass-id"
            />
          </div>
          <Button onClick={handleSearch} className="shrink-0" data-testid="button-search-pass">Search</Button>
        </div>

        {/* Visitor Info Card */}
        {activePassId && (
          <div className="bg-white rounded-xl p-4 space-y-4">
            {passLoading ? (
              <Skeleton className="h-32 w-full" />
            ) : !pass ? (
              <div className="text-center py-4 text-gray-400 text-sm">No pass found for: {activePassId}</div>
            ) : (
              <>
                {/* Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                      <Users className="w-6 h-6 text-gray-400" />
                    </div>
                    <div>
                      <div className="font-bold text-gray-900 text-base">{pass.visitorName}</div>
                      <div className="text-xs text-gray-500">
                        {isValidPass ? "Verified Visitor" : isEntered ? "Currently Inside" : "Invalid Pass"} &bull; {pass.purpose}
                      </div>
                    </div>
                  </div>
                  <span className={`text-xs font-bold px-2 py-1 rounded-lg ${
                    isValidPass ? "bg-green-100 text-green-700" :
                    isEntered ? "bg-blue-100 text-blue-700" :
                    isInvalid ? "bg-red-100 text-red-700" :
                    "bg-gray-100 text-gray-600"
                  }`}>
                    {isValidPass ? "VALID QR" : isEntered ? "ENTERED" : isInvalid ? "INVALID" : pass.status.toUpperCase()}
                  </span>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 gap-3 text-sm border-t border-gray-100 pt-3">
                  <div>
                    <div className="text-xs text-gray-400 font-semibold uppercase tracking-wide">DESTINATION</div>
                    <div className="font-semibold text-gray-800">Flat {pass.flatNumber}, {pass.wing}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-400 font-semibold uppercase tracking-wide">VEHICLE</div>
                    <div className="font-semibold text-gray-800">{pass.vehicleNumber ?? "—"}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-400 font-semibold uppercase tracking-wide">PURPOSE</div>
                    <div className="font-semibold text-gray-800">{pass.purpose}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-400 font-semibold uppercase tracking-wide">PASS ID</div>
                    <div className="font-semibold text-gray-800">#{pass.passId}</div>
                  </div>
                </div>

                {/* Warning for invalid passes */}
                {isInvalid && (
                  <div className="bg-red-50 rounded-lg p-3 text-red-700 text-sm font-medium border border-red-100">
                    This pass is {pass.status.toLowerCase()} and cannot be used for entry.
                  </div>
                )}

                {/* Action Buttons */}
                <div className="space-y-2 border-t border-gray-100 pt-3">
                  {(isValidPass) && (
                    <Button
                      className="w-full h-14 text-base font-bold bg-green-600 hover:bg-green-700 gap-2"
                      onClick={() => handleAction("approve_entry")}
                      disabled={updateStatus.isPending}
                      data-testid="button-approve-entry"
                    >
                      <CheckCircle className="w-5 h-5" /> APPROVE ENTRY
                    </Button>
                  )}
                  {isEntered && (
                    <Button
                      className="w-full h-14 text-base font-bold gap-2"
                      variant="outline"
                      onClick={() => handleAction("mark_exit")}
                      disabled={updateStatus.isPending}
                      data-testid="button-mark-exit"
                    >
                      <LogOut className="w-5 h-5" /> MARK EXIT
                    </Button>
                  )}
                  {!isInvalid && (
                    <Button
                      className="w-full h-14 text-base font-bold bg-red-600 hover:bg-red-700 gap-2"
                      onClick={() => handleAction("deny_entry")}
                      disabled={updateStatus.isPending}
                      data-testid="button-deny-entry"
                    >
                      <XCircle className="w-5 h-5" /> DENY ENTRY
                    </Button>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* Recent Scans */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-white font-semibold text-sm">Recent Scans</span>
            <span className="text-blue-400 text-xs cursor-pointer">View All</span>
          </div>
          {dashLoading ? (
            Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-16 rounded-xl bg-gray-800 mb-2" />)
          ) : dashboard?.recentScans?.length === 0 ? (
            <div className="text-gray-500 text-sm text-center py-4">No recent scans</div>
          ) : (
            <div className="space-y-2">
              {dashboard?.recentScans?.slice(0, 5).map(scan => (
                <button
                  key={scan.id}
                  onClick={() => { setActivePassId(scan.passId); setSearchId(scan.passId); }}
                  className="w-full bg-gray-800 rounded-xl p-3 flex items-center justify-between text-left"
                  data-testid={`scan-card-${scan.id}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-gray-700 rounded-full flex items-center justify-center text-gray-300 text-sm font-bold">
                      {scan.visitorName[0]}
                    </div>
                    <div>
                      <div className="text-white text-sm font-semibold">{scan.visitorName}</div>
                      <div className="text-gray-400 text-xs">Flat {scan.flatNumber} &bull; {formatTime(scan.entryTime ?? scan.createdAt)}</div>
                    </div>
                  </div>
                  <StatusBadge status={scan.status} size="sm" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </GuardLayout>
  );
}
