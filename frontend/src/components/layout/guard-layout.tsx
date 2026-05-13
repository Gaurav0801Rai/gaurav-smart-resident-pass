import { Link, useLocation } from "wouter";
import { QrCode, Users, ClipboardList, User } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

interface GuardLayoutProps {
  children: React.ReactNode;
}

export default function GuardLayout({ children }: GuardLayoutProps) {
  const [location, setLocation] = useLocation();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  const navItems = [
    { path: "/guard/dashboard", icon: QrCode, label: "QR Verify" },
    { path: "/guard/active", icon: Users, label: "Active" },
    { path: "/guard/logs", icon: ClipboardList, label: "Logs" },
    { path: "/guard/profile", icon: User, label: "Profile" },
  ];

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col">
      {/* Top Header */}
      <header className="bg-gray-900 border-b border-gray-700 px-4 py-3 sticky top-0 z-40">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center">
              <QrCode className="text-white w-4 h-4" />
            </div>
            <span className="font-bold text-white text-lg">Smart Society</span>
            <span className="text-xs bg-blue-600/30 text-blue-300 px-2 py-0.5 rounded-full font-medium">Guard</span>
          </div>
          <button
            onClick={handleLogout}
            className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-bold"
            data-testid="button-logout"
            title="Sign Out"
          >
            {user?.name?.[0]?.toUpperCase() ?? "G"}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-20 max-w-lg mx-auto w-full">
        {children}
      </main>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-gray-900 border-t border-gray-700 z-40">
        <div className="max-w-lg mx-auto flex">
          {navItems.map((item) => {
            const isActive = location === item.path || location.startsWith(item.path + "/");
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex-1 flex flex-col items-center py-2 gap-1 transition-colors ${
                  isActive ? "text-blue-400" : "text-gray-500"
                }`}
                data-testid={`nav-${item.label.toLowerCase().replace(" ", "-")}`}
              >
                <item.icon className="w-5 h-5" />
                <span className="text-xs font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
