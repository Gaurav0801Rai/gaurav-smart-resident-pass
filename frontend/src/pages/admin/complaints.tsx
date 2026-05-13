import { useState } from "react";
import AdminLayout from "@/components/layout/admin-layout";
import { useListComplaints, getListComplaintsQueryKey, useGetComplaint, getGetComplaintQueryKey, useUpdateComplaint } from "@/api-client";
import StatusBadge from "@/components/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter, X, Plus, CheckCircle } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

const STATUSES = ["Open", "In Progress", "Resolved", "Closed"];
const PRIORITIES = ["low", "medium", "high"];

const PRIORITY_COLORS: Record<string, string> = {
  high: "bg-red-100 text-red-700",
  medium: "bg-amber-100 text-amber-700",
  low: "bg-green-100 text-green-700",
};

function formatDateTime(iso: string) {
  try { return new Date(iso).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }); } catch { return ""; }
}

export default function AdminComplaints() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [adminNote, setAdminNote] = useState("");
  const [editStatus, setEditStatus] = useState("");
  const [editPriority, setEditPriority] = useState("");
  const [editAssigned, setEditAssigned] = useState("");

  const { data: complaints, isLoading } = useListComplaints(
    { status: statusFilter, search: search || undefined },
    { query: { queryKey: getListComplaintsQueryKey({ status: statusFilter, search: search || undefined }) } }
  );

  const { data: selected } = useGetComplaint(
    selectedId ?? "",
    { query: { enabled: !!selectedId, queryKey: getGetComplaintQueryKey(selectedId ?? "") } }
  );

  const updateComplaint = useUpdateComplaint();

  const handleSelect = (complaintId: string) => {
    setSelectedId(complaintId);
    setAdminNote("");
    setEditStatus("");
    setEditPriority("");
    setEditAssigned("");
  };

  const handleSave = async () => {
    if (!selected) return;
    try {
      await updateComplaint.mutateAsync({
        complaintId: selected.complaintId,
        data: {
          status: editStatus || undefined,
          priority: editPriority || undefined,
          assignedPerson: editAssigned || undefined,
          adminNote: adminNote || undefined,
        }
      });
      queryClient.invalidateQueries({ queryKey: getListComplaintsQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGetComplaintQueryKey(selected.complaintId) });
      toast({ title: "Complaint updated!" });
    } catch {
      toast({ title: "Error updating complaint", variant: "destructive" });
    }
  };

  const handleResolve = async () => {
    if (!selected) return;
    try {
      await updateComplaint.mutateAsync({
        complaintId: selected.complaintId,
        data: { status: "Resolved" }
      });
      queryClient.invalidateQueries({ queryKey: getListComplaintsQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGetComplaintQueryKey(selected.complaintId) });
      toast({ title: "Ticket resolved!" });
    } catch {
      toast({ title: "Error", variant: "destructive" });
    }
  };

  return (
    <AdminLayout>
      <div className="flex gap-4 h-full min-h-[calc(100vh-120px)]">
        {/* Left Panel */}
        <div className={`flex flex-col ${selectedId ? "hidden md:flex" : "flex"} md:w-80 lg:w-96 flex-shrink-0`}>
          <div className="mb-4">
            <h1 className="text-xl font-bold text-gray-900">Complaints Registry</h1>
            <p className="text-sm text-gray-500 mt-0.5">Manage and resolve resident issues across all society zones.</p>
          </div>

          <div className="flex gap-2 mb-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                className="pl-9"
                placeholder="Search by Ticket ID or Resident..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                data-testid="input-search"
              />
            </div>
            <Select onValueChange={v => setStatusFilter(v === "all" ? undefined : v)} defaultValue="all">
              <SelectTrigger className="w-28" data-testid="select-status-filter">
                <Filter className="w-4 h-4 mr-1" /><SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                {STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2 overflow-y-auto flex-1">
            {isLoading ? (
              Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)
            ) : complaints?.length === 0 ? (
              <div className="bg-white rounded-xl p-8 text-center border text-sm text-gray-400">No complaints found</div>
            ) : (
              complaints?.map(c => (
                <button
                  key={c.id}
                  onClick={() => handleSelect(c.complaintId)}
                  className={`w-full text-left bg-white rounded-xl p-4 border transition-all ${
                    selectedId === c.complaintId ? "border-primary bg-primary/5 shadow-md" : "border-gray-100 hover:border-gray-200 shadow-sm"
                  }`}
                  data-testid={`complaint-row-${c.id}`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-primary font-bold text-sm">#{c.complaintId}</span>
                    <StatusBadge status={c.status} size="sm" />
                  </div>
                  <div className="font-semibold text-gray-900 text-sm truncate">{c.residentName}</div>
                  <div className="text-xs text-gray-400">Flat {c.flatNumber} &bull; {c.category}</div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right Detail Panel */}
        {selectedId && selected ? (
          <div className="flex-1 bg-white rounded-xl border border-gray-100 shadow-sm flex flex-col overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <div>
                <div className="text-xs text-primary font-semibold uppercase tracking-wide">ACTIVE CASE</div>
                <h2 className="text-lg font-bold text-gray-900">#{selected.complaintId} Detail</h2>
              </div>
              <button onClick={() => setSelectedId(null)} className="p-1.5 hover:bg-gray-100 rounded-lg" data-testid="button-close-detail">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Status & Priority */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500 block mb-1">Status</label>
                  <Select
                    onValueChange={setEditStatus}
                    defaultValue={selected.status}
                  >
                    <SelectTrigger data-testid="select-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 block mb-1">Priority</label>
                  <Select onValueChange={setEditPriority} defaultValue={selected.priority}>
                    <SelectTrigger data-testid="select-priority"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {PRIORITIES.map(p => <SelectItem key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Issue Description */}
              <div>
                <div className="text-sm font-bold text-gray-900 mb-2">Issue Description</div>
                <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-700 leading-relaxed">
                  "{selected.description}"
                </div>
              </div>

              {/* Assigned Staff */}
              <div>
                <div className="text-sm font-bold text-gray-900 mb-2">Assigned Staff</div>
                <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
                  {selected.assignedPerson ? (
                    <>
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-primary text-sm font-bold">
                        {selected.assignedPerson[0]}
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-semibold text-gray-900">{selected.assignedPerson}</div>
                        <div className="text-xs text-gray-400">Maintenance Staff</div>
                      </div>
                      <button
                        onClick={() => setEditAssigned("")}
                        className="text-xs text-primary font-medium"
                      >Change</button>
                    </>
                  ) : (
                    <Input
                      placeholder="Assign staff member..."
                      value={editAssigned}
                      onChange={e => setEditAssigned(e.target.value)}
                      data-testid="input-assigned-person"
                    />
                  )}
                </div>
              </div>

              {/* Admin Notes */}
              <div>
                <div className="text-sm font-bold text-gray-900 mb-2">Internal Admin Notes</div>
                <Textarea
                  placeholder="Add a private note for staff..."
                  className="min-h-[100px] bg-gray-50"
                  value={adminNote}
                  onChange={e => setAdminNote(e.target.value)}
                  data-testid="input-admin-note"
                />
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={handleSave}
                  disabled={updateComplaint.isPending}
                  data-testid="button-save-note"
                >
                  Save Note
                </Button>
              </div>

              {/* Action History */}
              {Array.isArray(selected.statusTimeline) && selected.statusTimeline.length > 0 && (
                <div>
                  <div className="text-sm font-bold text-gray-900 mb-2">Action History</div>
                  <div className="space-y-3">
                    {(selected.statusTimeline as Array<{ status: string; timestamp: string; note?: string; actor?: string }>).map((item, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <div className={`w-3 h-3 rounded-full mt-1 shrink-0 ${i === 0 ? "bg-primary" : "bg-gray-200"}`} />
                        <div>
                          <div className="text-xs text-gray-400">{formatDateTime(item.timestamp)}</div>
                          <div className="text-sm font-semibold text-gray-900">{item.note ?? item.status}</div>
                          {item.actor && <div className="text-xs text-gray-400">By {item.actor}</div>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Resolve Button */}
            <div className="p-4 border-t border-gray-100">
              <Button
                className="w-full h-12 font-semibold gap-2"
                onClick={handleResolve}
                disabled={selected.status === "Resolved" || selected.status === "Closed" || updateComplaint.isPending}
                data-testid="button-resolve-ticket"
              >
                <CheckCircle className="w-5 h-5" /> Resolve Ticket
              </Button>
            </div>
          </div>
        ) : (
          <div className="hidden md:flex flex-1 bg-white rounded-xl border border-gray-100 shadow-sm items-center justify-center">
            <div className="text-center text-gray-400">
              <div className="text-lg font-semibold mb-1">Select a complaint</div>
              <div className="text-sm">Click a complaint from the list to view details</div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
