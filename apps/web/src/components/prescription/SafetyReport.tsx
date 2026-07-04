import { AlertTriangle, AlertCircle, Info, ShieldCheck } from "lucide-react";
import type { SafetyReport as SafetyReportType } from "@medscript/contracts";

const styles = {
  major: { cls: "text-destructive bg-destructive/10 border-destructive/30", Icon: AlertTriangle },
  moderate: { cls: "text-amber-600 bg-amber-500/10 border-amber-500/30", Icon: AlertCircle },
  minor: { cls: "text-muted-foreground bg-muted border-border", Icon: Info },
} as const;

/** Renders the prescribe-time safety warnings (ADR-12). */
export function SafetyReport({ report }: { report?: SafetyReportType }) {
  if (!report) return null;

  if (report.warnings.length === 0) {
    return (
      <div className="flex items-center gap-2 text-sm text-success bg-success/10 border border-success/30 rounded-md px-4 py-2">
        <ShieldCheck className="w-4 h-4" /> No safety warnings.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {report.warnings.map((w, i) => {
        const { cls, Icon } = styles[w.severity];
        return (
          <div key={i} className={`flex items-start gap-2 text-sm border rounded-md px-3 py-2 ${cls}`}>
            <Icon className="w-4 h-4 mt-0.5 shrink-0" />
            <div>
              <p className="font-medium">{w.message}</p>
              {w.detail && <p className="opacity-80">{w.detail}</p>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
