import React, { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Building2, Shield, Settings } from "lucide-react";

export default function Login() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  
  const [selectedRole, setSelectedRole] = useState<'resident' | 'guard' | 'admin'>('resident');
  const [name, setName] = useState("John Doe");
  const [flatNumber, setFlatNumber] = useState("A-101");

  const handleLogin = () => {
    login(selectedRole, { name, flatNumber, residentId: "res-123" });
    
    if (selectedRole === 'resident') {
      setLocation("/resident/dashboard");
    } else if (selectedRole === 'guard') {
      setLocation("/guard/dashboard");
    } else {
      setLocation("/admin/dashboard");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center py-12 px-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="bg-primary w-16 h-16 rounded-2xl mx-auto flex items-center justify-center mb-4">
            <Building2 className="text-white w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Smart Society</h1>
          <p className="text-gray-500 mt-2">Login to your account</p>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <RoleCard 
              role="resident" 
              icon={<Building2 />} 
              title="Resident" 
              description="Manage passes & complaints"
              selected={selectedRole === 'resident'}
              onClick={() => setSelectedRole('resident')}
            />
            <RoleCard 
              role="guard" 
              icon={<Shield />} 
              title="Security Guard" 
              description="Verify & scan visitors"
              selected={selectedRole === 'guard'}
              onClick={() => setSelectedRole('guard')}
            />
            <RoleCard 
              role="admin" 
              icon={<Settings />} 
              title="Admin" 
              description="Oversee operations"
              selected={selectedRole === 'admin'}
              onClick={() => setSelectedRole('admin')}
            />
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4 mt-6">
            <h3 className="font-semibold text-gray-900">Demo Credentials</h3>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Name</label>
                <Input value={name} onChange={e => setName(e.target.value)} />
              </div>
              {selectedRole === 'resident' && (
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Flat Number</label>
                  <Input value={flatNumber} onChange={e => setFlatNumber(e.target.value)} />
                </div>
              )}
              <Button 
                className="w-full h-12 text-lg font-medium mt-4" 
                onClick={handleLogin}
                data-testid="button-login"
              >
                Continue to Dashboard
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function RoleCard({ 
  role, icon, title, description, selected, onClick 
}: { 
  role: string, icon: React.ReactNode, title: string, description: string, selected: boolean, onClick: () => void 
}) {
  return (
    <div 
      onClick={onClick}
      className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex items-center gap-4 ${
        selected 
          ? 'border-primary bg-primary/5 shadow-md' 
          : 'border-gray-200 bg-white hover:border-primary/30'
      }`}
      data-testid={`role-card-${role}`}
    >
      <div className={`p-3 rounded-full ${selected ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'}`}>
        {icon}
      </div>
      <div>
        <h3 className="font-semibold text-gray-900">{title}</h3>
        <p className="text-sm text-gray-500">{description}</p>
      </div>
    </div>
  );
}
