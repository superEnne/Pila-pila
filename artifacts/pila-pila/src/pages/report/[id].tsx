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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ArrowLeft, Loader2, CheckCircle2, Zap, Wifi, TrendingDown, WifiOff, Moon } from "lucide-react";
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

const STATUSES = [
  {
    value: "fast",
    label: "Fast",
    desc: "Moving quickly, short wait",
    icon: Zap,
    activeClass: "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-200",
    iconColor: "text-emerald-600",
    dotColor: "bg-emerald-500",
  },
  {
    value: "online",
    label: "Normal",
    desc: "Standard pace, regular wait",
    icon: Wifi,
    activeClass: "border-blue-500 bg-blue-50 ring-2 ring-blue-200",
    iconColor: "text-blue-600",
    dotColor: "bg-blue-500",
  },
  {
    value: "slow",
    label: "Slow",
    desc: "Long lines, bring patience",
    icon: TrendingDown,
    activeClass: "border-amber-500 bg-amber-50 ring-2 ring-amber-200",
    iconColor: "text-amber-600",
    dotColor: "bg-amber-500",
  },
  {
    value: "offline",
    label: "Offline",
    desc: "System is down",
    icon: WifiOff,
    activeClass: "border-red-500 bg-red-50 ring-2 ring-red-200",
    iconColor: "text-red-600",
    dotColor: "bg-red-500",
  },
  {
    value: "closed",
    label: "Closed",
    desc: "Not operating today",
    icon: Moon,
    activeClass: "border-slate-500 bg-slate-50 ring-2 ring-slate-200",
    iconColor: "text-slate-600",
    dotColor: "bg-slate-500",
  },
];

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
            title: "Report submitted!",
            description: "Thank you for helping the community.",
          });
          queryClient.invalidateQueries({ queryKey: getGetServiceQueryKey(serviceId) });
          queryClient.invalidateQueries({ queryKey: getListServiceReportsQueryKey(serviceId) });
          queryClient.invalidateQueries({ queryKey: getGetSummaryQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetActivityFeedQueryKey() });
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

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <Button
        variant="ghost"
        onClick={() => setLocation(`/services/${serviceId}`)}
        className="text-muted-foreground -ml-2 rounded-xl"
        data-testid="button-cancel"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Cancel
      </Button>

      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight">Report Status</h1>
        {service && (
          <p className="text-muted-foreground text-lg">
            Updating <span className="font-bold text-foreground">{service.name}</span>
            <span className="text-muted-foreground font-normal"> at {service.barangayName}</span>
          </p>
        )}
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">

          {/* Status picker */}
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem className="space-y-3">
                <FormLabel className="text-base font-bold">
                  What's the situation right now? <span className="text-destructive">*</span>
                </FormLabel>
                <FormControl>
                  <RadioGroup
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                    data-testid="radio-status"
                  >
                    {STATUSES.map((s) => {
                      const Icon = s.icon;
                      const isSelected = field.value === s.value;
                      return (
                        <FormItem key={s.value}>
                          <FormControl>
                            <RadioGroupItem value={s.value} className="sr-only" />
                          </FormControl>
                          <FormLabel
                            className={`
                              relative flex items-center gap-4 rounded-2xl border-2 bg-white p-4 cursor-pointer transition-all hover:border-muted-foreground/30
                              ${isSelected ? s.activeClass : "border-border hover:bg-accent/30"}
                            `}
                            data-testid={`label-status-${s.value}`}
                          >
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isSelected ? "bg-white shadow-sm" : "bg-muted"}`}>
                              <Icon className={`w-5 h-5 ${isSelected ? s.iconColor : "text-muted-foreground"}`} />
                            </div>
                            <div className="flex-1">
                              <p className={`font-bold text-sm ${isSelected ? "text-foreground" : "text-foreground"}`}>
                                {s.label}
                              </p>
                              <p className="text-xs text-muted-foreground font-normal mt-0.5">{s.desc}</p>
                            </div>
                            {isSelected && (
                              <CheckCircle2 className={`w-5 h-5 shrink-0 ${s.iconColor}`} />
                            )}
                          </FormLabel>
                        </FormItem>
                      );
                    })}
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Wait time + name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-border/50">
            <FormField
              control={form.control}
              name="waitMinutes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-bold">Wait Time <span className="font-normal text-muted-foreground">(optional)</span></FormLabel>
                  <FormDescription>Estimated wait in minutes</FormDescription>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="e.g. 45"
                      className="h-12 text-base rounded-xl bg-white"
                      data-testid="input-wait-minutes"
                      {...field}
                      value={field.value ?? ""}
                    />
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
                  <FormLabel className="font-bold">Your Name <span className="font-normal text-muted-foreground">(optional)</span></FormLabel>
                  <FormDescription>Leave blank to stay anonymous</FormDescription>
                  <FormControl>
                    <Input
                      placeholder="Juan Dela Cruz"
                      className="h-12 text-base rounded-xl bg-white"
                      data-testid="input-reporter-name"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Note */}
          <FormField
            control={form.control}
            name="note"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-bold">Additional Notes <span className="font-normal text-muted-foreground">(optional)</span></FormLabel>
                <FormDescription>Any helpful info for others heading there</FormDescription>
                <FormControl>
                  <Textarea
                    placeholder="e.g. 'Cutoff is 3PM today' or 'System offline but accepting manual forms'"
                    className="resize-none rounded-xl bg-white text-base"
                    rows={3}
                    data-testid="textarea-note"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            size="lg"
            className="w-full h-14 text-base font-bold rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 border-0 shadow-lg hover:shadow-xl transition-all"
            disabled={submitReport.isPending}
            data-testid="button-submit"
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
        </form>
      </Form>
    </div>
  );
}
