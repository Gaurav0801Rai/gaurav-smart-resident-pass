import { useLocation } from "wouter";
import ResidentLayout from "@/components/layout/resident-layout";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { User, Building, LogOut } from "lucide-react";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  return (
    <ResidentLayout>
      <div className="p-4 space-y-5">
        <div className="pt-2">
          <h1 className="text-xl font-bold text-gray-900">Profile</h1>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex flex-col items-center gap-3">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center text-primary text-3xl font-bold">
            {user?.name?.[0]?.toUpperCase() ?? "R"}
          </div>
          <div className="text-center">
            <div className="font-bold text-gray-900 text-lg">{user?.name ?? "Resident"}</div>
            <div className="text-sm text-gray-500 flex items-center gap-1 justify-center mt-1">
              <Building className="w-3.5 h-3.5" /> Flat {user?.flatNumber ?? "—"}
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">Role</span>
            <span className="font-semibold text-gray-900">Resident</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">Resident ID</span>
            <span className="font-semibold text-gray-900">{user?.residentId ?? "res-123"}</span>
          </div>
        </div>
        <Button onClick={handleLogout} variant="outline" className="w-full gap-2 border-red-200 text-red-600 hover:bg-red-50" data-testid="button-logout-profile">
          <LogOut className="w-4 h-4" /> Sign Out
        </Button>
      </div>
    </ResidentLayout>
  );
}
