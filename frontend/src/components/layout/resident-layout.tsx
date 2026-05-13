import { Link, useLocation } from "wouter";
import { LayoutDashboard, Users, FileText, User, Bell, LogOut } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

interface ResidentLayoutProps {
  children: React.ReactNode;
  title?: string;
}

export default function ResidentLayout({ children, title }: ResidentLayoutProps) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  const navItems = [
    { path: "/resident/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { path: "/resident/visitors", icon: Users, label: "Visitors" },
    { path: "/resident/complaints", icon: FileText, label: "Complaints" },
    { path: "/resident/profile", icon: User, label: "Profile" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 sticky top-0 z-40">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary rounded-lg w-7 h-7 flex items-center justify-center">
              <LayoutDashboard className="text-white w-4 h-4" />
            </div>
            <span className="font-bold text-primary text-lg">Smart Society</span>
          </div>
          <div className="flex items-center gap-3">
            <Bell className="text-gray-400 w-5 h-5" />
            <button
              onClick={handleLogout}
              className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-primary text-sm font-bold"
              data-testid="button-logout"
            >
              {user?.name?.[0]?.toUpperCase() ?? "R"}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-20 max-w-lg mx-auto w-full">
        {children}
      </main>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40">
        <div className="max-w-lg mx-auto flex">
          {navItems.map((item) => {
            const isActive = location.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex-1 flex flex-col items-center py-2 gap-1 transition-colors ${
                  isActive ? "text-primary" : "text-gray-400"
                }`}
                data-testid={`nav-${item.label.toLowerCase()}`}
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
