import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import ResidentLayout from "@/components/layout/resident-layout";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreateComplaint, getListComplaintsQueryKey } from "@/api-client";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth-context";
import { ArrowLeft, Camera, CheckCircle } from "lucide-react";
import { useState } from "react";

const CATEGORIES = ["Plumbing", "Electrical", "Internet", "Elevator", "Cleaning", "Security", "Parking", "Pest Control", "Other"];
const PRIORITIES = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

const formSchema = z.object({
  category: z.string().min(1, "Category required"),
  title: z.string().min(3, "Title required"),
  description: z.string().min(10, "Please describe the issue in detail"),
  priority: z.enum(["low", "medium", "high"]),
  preferredVisitTime: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

export default function RaiseComplaintPage() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createComplaint = useCreateComplaint();
  const [submitted, setSubmitted] = useState(false);
  const [complaintId, setComplaintId] = useState("");

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      category: "",
      title: "",
      description: "",
      priority: "medium",
      preferredVisitTime: "",
    },
  });

  const selectedPriority = form.watch("priority");

  const onSubmit = async (data: FormData) => {
    try {
      const result = await createComplaint.mutateAsync({
        data: {
          residentName: user?.name ?? "Resident",
          residentId: user?.residentId ?? "",
          flatNumber: user?.flatNumber ?? "",
          category: data.category,
          title: data.title,
          description: data.description,
          priority: data.priority,
          preferredVisitTime: data.preferredVisitTime || undefined,
        }
      });
      queryClient.invalidateQueries({ queryKey: getListComplaintsQueryKey() });
      toast({ title: "Complaint submitted!", description: `ID: ${result.complaintId}` });
      setComplaintId(result.complaintId);
      setSubmitted(true);
    } catch {
      toast({ title: "Error submitting complaint", variant: "destructive" });
    }
  };

  if (submitted) {
    return (
      <ResidentLayout>
        <div className="p-6 flex flex-col items-center justify-center min-h-[60vh] space-y-4">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">Complaint Submitted!</h2>
          <p className="text-gray-500 text-sm text-center">Your complaint has been logged. Our team will review it shortly.</p>
          <div className="bg-gray-50 rounded-xl p-3 text-center w-full">
            <div className="text-xs text-gray-500">Complaint ID</div>
            <div className="font-mono font-bold text-primary text-lg">#{complaintId}</div>
          </div>
          <div className="flex flex-col w-full gap-3">
            <Button onClick={() => setLocation("/resident/complaints")} className="w-full">Track Complaint</Button>
            <Button variant="outline" onClick={() => { form.reset(); setSubmitted(false); }} className="w-full">Submit Another</Button>
          </div>
        </div>
      </ResidentLayout>
    );
  }

  return (
    <ResidentLayout>
      <div className="p-4 space-y-5">
        <div className="pt-2">
          <h1 className="text-xl font-bold text-gray-900">Raise Complaint</h1>
          <p className="text-sm text-gray-500 mt-0.5">Report issues directly to the society management team.</p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField control={form.control} name="category" render={({ field }) => (
              <FormItem>
                <FormLabel>Category</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-category"><SelectValue placeholder="Select Category" /></SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />

            {/* Priority */}
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">Priority Level</label>
              <div className="flex gap-3">
                {PRIORITIES.map(p => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => form.setValue("priority", p.value as "low" | "medium" | "high")}
                    className={`flex-1 py-2 px-3 rounded-xl border-2 text-sm font-semibold transition-colors flex items-center justify-center gap-2 ${
                      selectedPriority === p.value
                        ? p.value === "high" ? "border-red-500 bg-red-50 text-red-700"
                          : p.value === "medium" ? "border-primary bg-primary/5 text-primary"
                          : "border-green-500 bg-green-50 text-green-700"
                        : "border-gray-200 bg-white text-gray-500"
                    }`}
                    data-testid={`priority-${p.value}`}
                  >
                    {selectedPriority === p.value && <span className={`w-2 h-2 rounded-full ${p.value === "high" ? "bg-red-500" : p.value === "medium" ? "bg-primary" : "bg-green-500"}`} />}
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <FormField control={form.control} name="title" render={({ field }) => (
              <FormItem>
                <FormLabel>Complaint Title</FormLabel>
                <FormControl><Input placeholder="Brief title for the issue..." {...field} data-testid="input-complaint-title" /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="description" render={({ field }) => (
              <FormItem>
                <FormLabel>Issue Description</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Describe the issue in detail..."
                    className="min-h-[120px]"
                    {...field}
                    data-testid="input-complaint-description"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="preferredVisitTime" render={({ field }) => (
              <FormItem>
                <FormLabel>Preferred Visit Time (Optional)</FormLabel>
                <FormControl><Input placeholder="e.g. Mon-Fri 9am-5pm" {...field} data-testid="input-visit-time" /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            {/* Photo Upload Placeholder */}
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">Photos (Optional)</label>
              <div className="flex gap-3">
                <div className="w-20 h-20 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center gap-1 cursor-pointer hover:border-primary transition-colors">
                  <Camera className="w-5 h-5 text-gray-400" />
                  <span className="text-xs text-gray-400">Add</span>
                </div>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-14 text-base font-semibold"
              disabled={createComplaint.isPending}
              data-testid="button-submit-complaint"
            >
              {createComplaint.isPending ? "Submitting..." : "Submit Complaint"}
            </Button>
            <Button type="button" variant="outline" onClick={() => setLocation("/resident/complaints")} className="w-full">
              Cancel
            </Button>
          </form>
        </Form>
      </div>
    </ResidentLayout>
  );
}
