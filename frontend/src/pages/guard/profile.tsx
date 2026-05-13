import GuardLayout from "@/components/layout/guard-layout";
import { useAuth } from "@/lib/auth-context";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Shield, LogOut, Phone, MapPin, Clock, IdCard } from "lucide-react";

const DEMO_GUARD = {
  id: "GRD-001",
  assignedGate: "Main Gate — Block A",
  shift: "Morning Shift  •  06:00 AM – 02:00 PM",
  mobile: "+91 98765 43210",
};

export default function GuardProfile() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  const name = user?.name ?? "Security Guard";
  const initial = name[0]?.toUpperCase() ?? "G";

  return (
    <GuardLayout>
      <div className="p-4 space-y-4">
        <div className="pt-2">
          <h1 className="text-xl font-bold text-white">Profile</h1>
          <p className="text-sm text-gray-400 mt-0.5">Your guard account and shift details.</p>
        </div>

        {/* Avatar card */}
        <div className="bg-gray-800 rounded-xl p-5 border border-gray-700 flex flex-col items-center gap-3">
          <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg">
            {initial}
          </div>
          <div className="text-center">
            <div className="font-bold text-white text-lg">{name}</div>
            <div className="flex items-center justify-center gap-1.5 mt-1">
              <Shield className="w-3.5 h-3.5 text-blue-400" />
              <span className="text-sm text-blue-400 font-medium">Security Guard</span>
            </div>
          </div>
          <span className="bg-green-500/20 text-green-400 text-xs font-semibold px-3 py-1 rounded-full">
            On Duty
          </span>
        </div>

        {/* Details */}
        <div className="bg-gray-800 rounded-xl border border-gray-700 divide-y divide-gray-700">
          <div className="flex items-center gap-3 px-4 py-3.5">
            <div className="w-8 h-8 bg-gray-700 rounded-lg flex items-center justify-center shrink-0">
              <IdCard className="w-4 h-4 text-gray-400" />
            </div>
            <div>
              <div className="text-xs text-gray-500 font-medium">Guard ID</div>
              <div className="text-sm font-semibold text-white">{DEMO_GUARD.id}</div>
            </div>
          </div>

          <div className="flex items-center gap-3 px-4 py-3.5">
            <div className="w-8 h-8 bg-gray-700 rounded-lg flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4 text-gray-400" />
            </div>
            <div>
              <div className="text-xs text-gray-500 font-medium">Assigned Gate</div>
              <div className="text-sm font-semibold text-white">{DEMO_GUARD.assignedGate}</div>
            </div>
          </div>

          <div className="flex items-center gap-3 px-4 py-3.5">
            <div className="w-8 h-8 bg-gray-700 rounded-lg flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4 text-gray-400" />
            </div>
            <div>
              <div className="text-xs text-gray-500 font-medium">Shift Timing</div>
              <div className="text-sm font-semibold text-white">{DEMO_GUARD.shift}</div>
            </div>
          </div>

          <div className="flex items-center gap-3 px-4 py-3.5">
            <div className="w-8 h-8 bg-gray-700 rounded-lg flex items-center justify-center shrink-0">
              <Phone className="w-4 h-4 text-gray-400" />
            </div>
            <div>
              <div className="text-xs text-gray-500 font-medium">Mobile Number</div>
              <div className="text-sm font-semibold text-white">{DEMO_GUARD.mobile}</div>
            </div>
          </div>
        </div>

        {/* Role badge */}
        <div className="bg-blue-600/10 rounded-xl p-4 border border-blue-600/20 flex items-center gap-3">
          <Shield className="w-5 h-5 text-blue-400 shrink-0" />
          <div className="text-sm text-blue-300">
            You are logged in as <span className="font-bold">Security Guard</span>. You have access to QR verification, active visitor monitoring, and visitor logs.
          </div>
        </div>

        {/* Sign out */}
        <Button
          onClick={handleLogout}
          variant="outline"
          className="w-full gap-2 border-red-800 text-red-400 hover:bg-red-900/20 hover:text-red-300"
          data-testid="button-logout-profile"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </Button>
      </div>
    </GuardLayout>
  );
}
