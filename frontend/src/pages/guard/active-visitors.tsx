import GuardLayout from "@/components/layout/guard-layout";
import { useListVisitorPasses, getListVisitorPassesQueryKey } from "@/api-client";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, Clock, MapPin, Car } from "lucide-react";

function formatTime(iso: string) {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "—";
  }
}

function minutesSince(iso: string) {
  const ms = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(ms / 60000);
  if (mins < 60) return `${mins}m inside`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return `${hrs}h ${rem}m inside`;
}

export default function GuardActiveVisitors() {
  const { data: entered, isLoading: loadingEntered } = useListVisitorPasses(
    { status: "Entered" },
    { query: { queryKey: getListVisitorPassesQueryKey({ status: "Entered" }) } }
  );

  const count = entered?.length ?? 0;

  return (
    <GuardLayout>
      <div className="p-4 space-y-4">
        <div className="pt-2">
          <h1 className="text-xl font-bold text-white">Active Visitors</h1>
          <p className="text-sm text-gray-400 mt-0.5">People currently inside the premises.</p>
        </div>

        {/* Live count banner */}
        <div className="bg-blue-600 rounded-xl p-4 flex items-center justify-between">
          <div>
            <div className="text-blue-100 text-sm font-medium">Currently Inside</div>
            <div className="text-4xl font-bold text-white mt-1">{loadingEntered ? "—" : count}</div>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-blue-200 font-medium">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            LIVE
          </div>
        </div>

        {/* List */}
        {loadingEntered ? (
          <div className="space-y-3">
            {Array(3).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-xl bg-gray-800" />
            ))}
          </div>
        ) : count === 0 ? (
          <div className="bg-gray-800 rounded-xl p-10 flex flex-col items-center gap-3 border border-gray-700">
            <Users className="w-10 h-10 text-gray-600" />
            <div className="text-gray-400 font-medium text-sm">No visitors inside right now</div>
            <div className="text-gray-600 text-xs text-center">Active visitors will appear here once they enter through the gate.</div>
          </div>
        ) : (
          <div className="space-y-3">
            {entered?.map((pass) => (
              <div
                key={pass.id}
                className="bg-gray-800 rounded-xl p-4 border border-gray-700 flex items-start gap-3"
                data-testid={`active-visitor-${pass.id}`}
              >
                <div className="w-10 h-10 bg-blue-600/20 rounded-full flex items-center justify-center text-blue-400 text-sm font-bold shrink-0">
                  {pass.visitorName.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-white">{pass.visitorName}</div>
                  <div className="text-xs text-gray-400 flex flex-wrap gap-x-3 gap-y-1 mt-1">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> Flat {pass.flatNumber}, {pass.wing}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" /> In: {formatTime(pass.entryTime ?? "")}
                    </span>
                    {pass.vehicleNumber && (
                      <span className="flex items-center gap-1">
                        <Car className="w-3 h-3" /> {pass.vehicleNumber}
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-xs text-green-400 font-semibold shrink-0 text-right">
                  {pass.entryTime ? minutesSince(pass.entryTime) : "—"}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </GuardLayout>
  );
}
