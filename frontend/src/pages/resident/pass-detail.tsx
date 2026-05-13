import { useLocation, useParams } from "wouter";
import ResidentLayout from "@/components/layout/resident-layout";
import { useGetVisitorPass, getGetVisitorPassQueryKey, useUpdateVisitorPassStatus, getListVisitorPassesQueryKey } from "@/api-client";
import StatusBadge from "@/components/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Share2, Download, Ban, Phone, MapPin, Clock, User } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

function formatDateTime(iso: string) {
  try { return new Date(iso).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }); } catch { return ""; }
}
function getRemainingTime(until: string) {
  const ms = new Date(until).getTime() - Date.now();
  if (ms <= 0) return "Expired";
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h}h ${m}m remaining` : `${m}m remaining`;
}

export default function PassDetailPage() {
  const { passId } = useParams<{ passId: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const cancelPass = useUpdateVisitorPassStatus();

  const { data: pass, isLoading } = useGetVisitorPass(
    passId!,
    { query: { queryKey: getGetVisitorPassQueryKey(passId!) } }
  );

  const handleCancel = async () => {
    if (!pass) return;
    try {
      await cancelPass.mutateAsync({ passId: pass.passId, data: { action: "cancel" } });
      queryClient.invalidateQueries({ queryKey: getGetVisitorPassQueryKey(pass.passId) });
      queryClient.invalidateQueries({ queryKey: getListVisitorPassesQueryKey() });
      toast({ title: "Pass cancelled successfully" });
    } catch {
      toast({ title: "Error cancelling pass", variant: "destructive" });
    }
  };

  return (
    <ResidentLayout>
      <div className="p-4 space-y-4">
        <div className="flex items-center justify-between py-2">
          <button onClick={() => setLocation("/resident/visitors")} className="flex items-center gap-2 text-gray-600" data-testid="button-back">
            <ArrowLeft className="w-4 h-4" /> Visitor Pass Detail
          </button>
          <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-gray-500" />
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
          </div>
        ) : !pass ? (
          <div className="text-center py-12 text-gray-400">Pass not found</div>
        ) : (
          <>
            {/* QR Card */}
            <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex flex-col items-center gap-3">
              <div className="w-full flex justify-end">
                <StatusBadge status={pass.status} />
              </div>
              <div className="border-2 border-dashed border-gray-200 rounded-xl p-4">
                <QRCodeSVG value={pass.passId} size={160} />
              </div>
              <div className="text-center">
                <div className="font-bold text-gray-900 text-lg">PASS ID: #{pass.passId}</div>
                <div className="text-xs text-gray-500 mt-1">Show this QR code at the main gate security checkpoint for verification.</div>
              </div>
              <div className="flex gap-3 w-full">
                <Button variant="default" className="flex-1 gap-2" data-testid="button-share">
                  <Share2 className="w-4 h-4" /> Share Pass
                </Button>
                <Button variant="outline" className="flex-1 gap-2" data-testid="button-download">
                  <Download className="w-4 h-4" /> Download PDF
                </Button>
              </div>
              {pass.status !== "Cancelled" && pass.status !== "Expired" && (
                <Button
                  variant="outline"
                  className="w-full border-red-200 text-red-600 hover:bg-red-50 gap-2"
                  onClick={handleCancel}
                  disabled={cancelPass.isPending}
                  data-testid="button-cancel-pass"
                >
                  <Ban className="w-4 h-4" /> Cancel Pass
                </Button>
              )}
            </div>

            {/* Visitor Details */}
            <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-gray-700 uppercase tracking-wide">
                <div className="w-7 h-7 bg-primary/10 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-primary" />
                </div>
                Visitor Details
                <span className="text-xs font-normal text-gray-400 normal-case tracking-normal">PRIMARY GUEST</span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Full Name</span>
                  <span className="font-semibold text-gray-900">{pass.visitorName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Phone Number</span>
                  <span className="font-semibold text-gray-900">{pass.visitorMobile}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Purpose</span>
                  <span className="font-semibold text-gray-900">{pass.purpose}</span>
                </div>
                {pass.vehicleNumber && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Vehicle Number</span>
                    <span className="font-semibold text-gray-900">{pass.vehicleNumber}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-500">No. of Visitors</span>
                  <span className="font-semibold text-gray-900">{pass.numberOfVisitors}</span>
                </div>
              </div>
            </div>

            {/* Resident Host */}
            <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-gray-700 uppercase tracking-wide">
                <div className="w-7 h-7 bg-blue-50 rounded-full flex items-center justify-center">
                  <MapPin className="w-4 h-4 text-blue-600" />
                </div>
                Resident Host
                <span className="text-xs font-normal text-gray-400 normal-case">UNIT {pass.wing}-{pass.flatNumber}</span>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-gray-900 text-sm">{pass.residentName}</div>
                  <div className="text-xs text-gray-500">{pass.wing}, Flat {pass.flatNumber}</div>
                </div>
                <a href={`tel:${pass.residentMobile}`} className="w-8 h-8 bg-green-50 rounded-full flex items-center justify-center">
                  <Phone className="w-4 h-4 text-green-600" />
                </a>
              </div>
            </div>

            {/* Validity Timeline */}
            <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-gray-700">
                <div className="w-7 h-7 bg-amber-50 rounded-full flex items-center justify-center">
                  <Clock className="w-4 h-4 text-amber-600" />
                </div>
                Validity Timeline
              </div>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-3 h-3 rounded-full bg-green-500 mt-1 shrink-0" />
                  <div>
                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">START TIME</div>
                    <div className="text-sm font-semibold text-gray-900">{formatDateTime(pass.validFrom)}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-3 h-3 rounded-full bg-red-400 mt-1 shrink-0" />
                  <div>
                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">END TIME</div>
                    <div className="text-sm font-semibold text-gray-900">{formatDateTime(pass.validUntil)}</div>
                    <div className="text-xs text-red-500 font-medium mt-0.5">{getRemainingTime(pass.validUntil)}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Activity Timeline */}
            {Array.isArray(pass.activityTimeline) && pass.activityTimeline.length > 0 && (
              <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm space-y-3">
                <div className="text-sm font-bold text-gray-700">Activity Timeline</div>
                <div className="space-y-3">
                  {(pass.activityTimeline as Array<{ event: string; timestamp: string; actor?: string }>).map((item, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className="w-2.5 h-2.5 rounded-full bg-primary mt-1.5 shrink-0" />
                      <div>
                        <div className="text-sm font-semibold text-gray-900">{item.event}</div>
                        <div className="text-xs text-gray-500">
                          {formatDateTime(item.timestamp)}
                          {item.actor && ` · ${item.actor}`}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </ResidentLayout>
  );
}
