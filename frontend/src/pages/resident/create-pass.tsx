import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import ResidentLayout from "@/components/layout/resident-layout";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreateVisitorPass, getListVisitorPassesQueryKey } from "@/api-client";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth-context";
import { ArrowLeft, Shield, QrCode, Minus, Plus } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const PURPOSES = ["Personal Guest", "Delivery", "Service Professional", "Domestic Help", "Medical", "Other"];

const DURATION_OPTIONS = [
  { label: "4 Hours", hours: 4 },
  { label: "1 Day", hours: 24 },
  { label: "3 Days", hours: 72 },
  { label: "Custom", hours: null },
];

const formSchema = z.object({
  visitorName: z.string().min(2, "Visitor name required"),
  visitorMobile: z.string().min(10, "Valid mobile number required"),
  purpose: z.string().min(1, "Purpose required"),
  numberOfVisitors: z.number().min(1).max(20),
  vehicleNumber: z.string().optional(),
  wing: z.string().min(1, "Wing/Building required"),
  flatNumber: z.string().min(1, "Flat number required"),
  validFrom: z.string().min(1, "Start time required"),
  validUntil: z.string().min(1, "End time required"),
});

type FormData = z.infer<typeof formSchema>;

export default function CreatePassPage() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createPass = useCreateVisitorPass();
  const [selectedDuration, setSelectedDuration] = useState(0);
  const [visitorCount, setVisitorCount] = useState(1);
  const [isCreated, setIsCreated] = useState(false);
  const [createdPassId, setCreatedPassId] = useState("");

  const now = new Date();
  const validFrom = now.toISOString().slice(0, 16);
  const validUntil4h = new Date(now.getTime() + 4 * 60 * 60 * 1000).toISOString().slice(0, 16);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      visitorName: "",
      visitorMobile: "",
      purpose: "",
      numberOfVisitors: 1,
      vehicleNumber: "",
      wing: "Tower A",
      flatNumber: user?.flatNumber ?? "",
      validFrom,
      validUntil: validUntil4h,
    },
  });

  const onSubmit = async (data: FormData) => {
    try {
      const result = await createPass.mutateAsync({
        data: {
          visitorName: data.visitorName,
          visitorMobile: data.visitorMobile,
          residentName: user?.name ?? "Resident",
          residentMobile: "",
          flatNumber: data.flatNumber,
          wing: data.wing,
          purpose: data.purpose,
          vehicleNumber: data.vehicleNumber || undefined,
          numberOfVisitors: visitorCount,
          validFrom: new Date(data.validFrom).toISOString(),
          validUntil: new Date(data.validUntil).toISOString(),
          createdBy: user?.residentId,
        }
      });
      queryClient.invalidateQueries({ queryKey: getListVisitorPassesQueryKey() });
      toast({ title: "Visitor pass created!", description: `Pass ID: ${result.passId}` });
      setCreatedPassId(result.passId);
      setIsCreated(true);
    } catch {
      toast({ title: "Error creating pass", variant: "destructive" });
    }
  };

  const handleDurationChange = (idx: number) => {
    setSelectedDuration(idx);
    const opt = DURATION_OPTIONS[idx];
    if (opt.hours !== null) {
      const from = new Date(form.getValues("validFrom"));
      const until = new Date(from.getTime() + opt.hours * 60 * 60 * 1000);
      form.setValue("validUntil", until.toISOString().slice(0, 16));
    }
  };

  if (isCreated) {
    return (
      <ResidentLayout>
        <div className="p-6 flex flex-col items-center justify-center min-h-[60vh] space-y-4">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <QrCode className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">Pass Created!</h2>
          <p className="text-gray-500 text-sm text-center">Your visitor pass has been generated successfully.</p>
          <div className="flex flex-col w-full gap-3">
            <Button onClick={() => setLocation(`/resident/visitors/${createdPassId}`)} className="w-full">
              View Pass Details
            </Button>
            <Button variant="outline" onClick={() => { form.reset(); setIsCreated(false); }} className="w-full">
              Create Another Pass
            </Button>
          </div>
        </div>
      </ResidentLayout>
    );
  }

  return (
    <ResidentLayout>
      <div className="p-4">
        <button onClick={() => setLocation("/resident/visitors")} className="flex items-center gap-2 text-gray-600 mb-4">
          <ArrowLeft className="w-4 h-4" /> Create Visitor Pass
        </button>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            {/* Visitor Info */}
            <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm space-y-4">
              <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wide flex items-center gap-2">
                <span>Visitor Information</span>
              </h2>
              <FormField control={form.control} name="visitorName" render={({ field }) => (
                <FormItem>
                  <FormLabel>Visitor Name</FormLabel>
                  <FormControl><Input placeholder="e.g. Michael Chen" {...field} data-testid="input-visitor-name" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="visitorMobile" render={({ field }) => (
                <FormItem>
                  <FormLabel>Mobile Number</FormLabel>
                  <FormControl><Input placeholder="+1 (555) 000-0000" {...field} data-testid="input-visitor-mobile" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="purpose" render={({ field }) => (
                <FormItem>
                  <FormLabel>Purpose of Visit</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-purpose"><SelectValue placeholder="Select purpose" /></SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {PURPOSES.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              {/* Visitor Count */}
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">Visitor Count</label>
                <div className="flex items-center gap-4">
                  <button type="button" onClick={() => setVisitorCount(Math.max(1, visitorCount - 1))}
                    className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-50">
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="text-lg font-bold text-gray-900 w-6 text-center" data-testid="text-visitor-count">{visitorCount}</span>
                  <button type="button" onClick={() => setVisitorCount(Math.min(20, visitorCount + 1))}
                    className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-50">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <FormField control={form.control} name="vehicleNumber" render={({ field }) => (
                <FormItem>
                  <FormLabel>Vehicle Details (Optional)</FormLabel>
                  <FormControl><Input placeholder="Plate Number / Model" {...field} data-testid="input-vehicle" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            {/* Resident & Duration */}
            <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm space-y-4">
              <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wide">Resident Details & Duration</h2>
              <FormField control={form.control} name="wing" render={({ field }) => (
                <FormItem>
                  <FormLabel>Wing / Building</FormLabel>
                  <FormControl><Input placeholder="Tower A" {...field} data-testid="input-wing" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="flatNumber" render={({ field }) => (
                <FormItem>
                  <FormLabel>Flat / Villa Number</FormLabel>
                  <FormControl><Input placeholder="402" {...field} data-testid="input-flat-number" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              {/* Duration */}
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">Pass Duration</label>
                <div className="grid grid-cols-4 gap-2">
                  {DURATION_OPTIONS.map((opt, idx) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => handleDurationChange(idx)}
                      className={`py-2 px-1 rounded-lg text-xs font-semibold border transition-colors ${
                        selectedDuration === idx ? "bg-primary text-white border-primary" : "bg-white text-gray-600 border-gray-200"
                      }`}
                      data-testid={`duration-${opt.label.toLowerCase().replace(" ", "-")}`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              {selectedDuration === 3 && (
                <>
                  <FormField control={form.control} name="validFrom" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Valid From</FormLabel>
                      <FormControl><Input type="datetime-local" {...field} data-testid="input-valid-from" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="validUntil" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Valid Until</FormLabel>
                      <FormControl><Input type="datetime-local" {...field} data-testid="input-valid-until" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </>
              )}
            </div>

            {/* Security Protocol */}
            <div className="bg-blue-50 rounded-xl p-4 border border-blue-100 space-y-2">
              <div className="flex items-center gap-2 text-blue-700 font-semibold text-sm">
                <Shield className="w-4 h-4" /> Security Protocol
              </div>
              <ul className="space-y-1 text-xs text-blue-600">
                <li className="flex items-start gap-1.5"><span className="mt-0.5">&#10003;</span>Pass will be sent via SMS to the visitor's mobile number.</li>
                <li className="flex items-start gap-1.5"><span className="mt-0.5">&#10003;</span>Valid for one-time entry and exit only within the selected window.</li>
                <li className="flex items-start gap-1.5"><span className="mt-0.5">&#10003;</span>Security will verify the visitor's ID at the main gate.</li>
              </ul>
            </div>

            {/* QR Preview */}
            <div className="bg-white rounded-xl p-6 border-2 border-dashed border-gray-200 flex flex-col items-center gap-2">
              <QrCode className="w-12 h-12 text-gray-300" />
              <p className="text-xs text-gray-400">Preview Not Available</p>
              <p className="text-xs text-gray-400">Fill in the details to generate the unique entry code.</p>
            </div>

            <Button
              type="submit"
              className="w-full h-14 text-base font-semibold"
              disabled={createPass.isPending}
              data-testid="button-generate-pass"
            >
              {createPass.isPending ? "Generating..." : "Generate QR Pass"}
            </Button>
            <Button type="button" variant="outline" onClick={() => setLocation("/resident/visitors")} className="w-full">
              Cancel
            </Button>
          </form>
        </Form>
      </div>
    </ResidentLayout>
  );
}
