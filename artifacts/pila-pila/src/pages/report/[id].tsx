import { useLocation, useParams } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useGetService, useSubmitReport, getGetServiceQueryKey, getListServiceReportsQueryKey, getGetSummaryQueryKey, getGetActivityFeedQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const reportSchema = z.object({
  status: z.enum(["online", "offline", "fast", "slow", "closed"], {
    required_error: "Please select a current status.",
  }),
  waitMinutes: z.coerce.number().min(0).max(600).optional().or(z.literal("").transform(() => undefined)),
  note: z.string().max(200).optional(),
  reporterName: z.string().max(50).optional(),
});

type ReportFormValues = z.infer<typeof reportSchema>;

export default function ReportStatus() {
  const [, setLocation] = useLocation();
  const params = useParams();
  const serviceId = parseInt(params.id || "0", 10);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: service } = useGetService(serviceId, {
    query: { enabled: !!serviceId, queryKey: getGetServiceQueryKey(serviceId) }
  });

  const submitReport = useSubmitReport();

  const form = useForm<ReportFormValues>({
    resolver: zodResolver(reportSchema),
    defaultValues: {
      status: undefined,
      waitMinutes: undefined,
      note: "",
      reporterName: "",
    },
  });

  function onSubmit(data: ReportFormValues) {
    submitReport.mutate(
      { serviceId, data },
      {
        onSuccess: () => {
          toast({
            title: "Report submitted",
            description: "Thank you for helping the community!",
          });
          
          // Invalidate related queries
          queryClient.invalidateQueries({ queryKey: getGetServiceQueryKey(serviceId) });
          queryClient.invalidateQueries({ queryKey: getListServiceReportsQueryKey(serviceId) });
          queryClient.invalidateQueries({ queryKey: getGetSummaryQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetActivityFeedQueryKey() });
          
          // Go back to service detail
          setLocation(`/services/${serviceId}`);
        },
        onError: () => {
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to submit report. Please try again.",
          });
        }
      }
    );
  }

  const statuses = [
    { value: "fast", label: "Fast", desc: "Moving quickly", color: "bg-teal-100 text-teal-800 border-teal-200" },
    { value: "online", label: "Normal", desc: "Standard pace", color: "bg-green-100 text-green-800 border-green-200" },
    { value: "slow", label: "Slow", desc: "Long lines", color: "bg-amber-100 text-amber-800 border-amber-200" },
    { value: "offline", label: "Offline", desc: "System down", color: "bg-red-100 text-red-800 border-red-200" },
    { value: "closed", label: "Closed", desc: "Not operating", color: "bg-gray-100 text-gray-800 border-gray-200" },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <Button 
        variant="ghost" 
        onClick={() => setLocation(`/services/${serviceId}`)}
        className="text-muted-foreground -ml-4"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Cancel
      </Button>

      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Report Status</h1>
        {service && (
          <p className="text-muted-foreground text-lg">
            Updating <span className="font-semibold text-foreground">{service.name}</span> at {service.barangayName}
          </p>
        )}
      </div>

      <Card className="border-primary/20 shadow-md">
        <CardHeader className="bg-muted/30 border-b pb-4">
          <CardTitle>What's the situation right now?</CardTitle>
          <CardDescription>Your report helps others save time.</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel className="text-base font-semibold">Current Status <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
                      >
                        {statuses.map((status) => (
                          <FormItem key={status.value}>
                            <FormControl>
                              <RadioGroupItem value={status.value} className="sr-only" />
                            </FormControl>
                            <FormLabel 
                              className={`
                                flex flex-col items-center justify-center rounded-xl border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer transition-all
                                ${field.value === status.value ? `border-primary bg-primary/5 ring-2 ring-primary/20` : ''}
                              `}
                            >
                              <div className={`px-3 py-1 rounded-full text-sm font-bold mb-2 border ${status.color}`}>
                                {status.label}
                              </div>
                              <span className="text-xs text-muted-foreground font-normal">{status.desc}</span>
                              {field.value === status.value && (
                                <CheckCircle2 className="w-5 h-5 text-primary absolute top-3 right-3" />
                              )}
                            </FormLabel>
                          </FormItem>
                        ))}
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-border/50">
                <FormField
                  control={form.control}
                  name="waitMinutes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-semibold">Wait Time (optional)</FormLabel>
                      <FormDescription>Estimated wait in minutes</FormDescription>
                      <FormControl>
                        <Input type="number" placeholder="e.g. 45" className="h-12 text-lg" {...field} value={field.value ?? ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="reporterName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-semibold">Your Name (optional)</FormLabel>
                      <FormDescription>Leave blank to post anonymously</FormDescription>
                      <FormControl>
                        <Input placeholder="Juan Dela Cruz" className="h-12 text-lg" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="note"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-semibold">Additional Notes (optional)</FormLabel>
                    <FormDescription>Any helpful details for others</FormDescription>
                    <FormControl>
                      <Textarea 
                        placeholder="e.g. 'Cutoff is at 3PM today' or 'System is offline but they are accepting manual forms'" 
                        className="resize-none" 
                        rows={3}
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="pt-6">
                <Button 
                  type="submit" 
                  size="lg" 
                  className="w-full h-14 text-lg font-bold rounded-xl"
                  disabled={submitReport.isPending}
                >
                  {submitReport.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    "Submit Report"
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
