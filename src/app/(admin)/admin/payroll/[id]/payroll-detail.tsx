"use client";

import { useTransition, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  triggerComputation,
  approvePayrollPeriod,
  markPayrollPeriodPaid,
} from "../actions";
import type { payrollPeriods, payrollEntries, employees } from "@/lib/db/schema";

type Period = typeof payrollPeriods.$inferSelect;
type EntryRow = {
  entry: typeof payrollEntries.$inferSelect;
  employeeFirstName: string;
  employeeLastName: string;
};

const STATUS_VARIANT: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  draft: "outline",
  computing: "secondary",
  review: "secondary",
  approved: "default",
  paid: "default",
};

function peso(value: string | null): string {
  const n = parseFloat(value ?? "0");
  return n.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDate(dateStr: string): string {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

interface PayrollDetailProps {
  period: Period;
  entries: EntryRow[];
}

export function PayrollDetail({ period, entries }: PayrollDetailProps): React.JSX.Element {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function handleAction(action: () => Promise<{ success: boolean; error?: string }>) {
    setError("");
    startTransition(async () => {
      const result = await action();
      if (!result.success) {
        setError(result.error ?? "Action failed");
      }
    });
  }

  return (
    <div>
      <div className="mb-6">
        <Link href="/admin/payroll" className="text-sm text-muted-foreground hover:underline">
          &larr; Back to Payroll
        </Link>
      </div>

      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {formatDate(period.startDate)} &ndash; {formatDate(period.endDate)}
          </h1>
          <div className="mt-1 flex items-center gap-2">
            <Badge variant={STATUS_VARIANT[period.status] ?? "outline"}>
              {period.status}
            </Badge>
          </div>
        </div>
        <div className="flex gap-2">
          {period.status === "draft" && (
            <Button
              onClick={() => handleAction(() => triggerComputation(period.id))}
              disabled={isPending}
            >
              {isPending ? "Computing..." : "Compute Payroll"}
            </Button>
          )}
          {period.status === "review" && (
            <Button
              onClick={() => handleAction(() => approvePayrollPeriod(period.id))}
              disabled={isPending}
            >
              {isPending ? "Approving..." : "Approve"}
            </Button>
          )}
          {period.status === "approved" && (
            <Button
              onClick={() => handleAction(() => markPayrollPeriodPaid(period.id))}
              disabled={isPending}
            >
              {isPending ? "Processing..." : "Mark as Paid"}
            </Button>
          )}
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded border border-destructive/50 bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Payroll Entries ({entries.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="sticky left-0 bg-background">Employee</TableHead>
                  <TableHead className="text-right">Basic</TableHead>
                  <TableHead className="text-right">OT</TableHead>
                  <TableHead className="text-right">Holiday</TableHead>
                  <TableHead className="text-right">Night Diff</TableHead>
                  <TableHead className="text-right">Allowance</TableHead>
                  <TableHead className="text-right font-semibold">Gross</TableHead>
                  <TableHead className="text-right">SSS</TableHead>
                  <TableHead className="text-right">PhilHealth</TableHead>
                  <TableHead className="text-right">Pag-IBIG</TableHead>
                  <TableHead className="text-right">Tax</TableHead>
                  <TableHead className="text-right">Others</TableHead>
                  <TableHead className="text-right font-semibold">Deductions</TableHead>
                  <TableHead className="text-right font-semibold">Net Pay</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {entries.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={14} className="text-muted-foreground text-center">
                      {period.status === "draft"
                        ? 'No entries yet. Click "Compute Payroll" to generate.'
                        : "No entries found."}
                    </TableCell>
                  </TableRow>
                ) : (
                  entries.map((row) => (
                    <TableRow key={row.entry.id}>
                      <TableCell className="sticky left-0 bg-background font-medium whitespace-nowrap">
                        {row.employeeLastName}, {row.employeeFirstName}
                      </TableCell>
                      <TableCell className="text-right">{peso(row.entry.basicPay)}</TableCell>
                      <TableCell className="text-right">{peso(row.entry.overtimePay)}</TableCell>
                      <TableCell className="text-right">{peso(row.entry.holidayPay)}</TableCell>
                      <TableCell className="text-right">{peso(row.entry.nightDiffPay)}</TableCell>
                      <TableCell className="text-right">{peso(row.entry.allowance)}</TableCell>
                      <TableCell className="text-right font-semibold">{peso(row.entry.grossPay)}</TableCell>
                      <TableCell className="text-right">{peso(row.entry.sssEe)}</TableCell>
                      <TableCell className="text-right">{peso(row.entry.philhealthEe)}</TableCell>
                      <TableCell className="text-right">{peso(row.entry.pagibigEe)}</TableCell>
                      <TableCell className="text-right">{peso(row.entry.withholdingTax)}</TableCell>
                      <TableCell className="text-right">{peso(row.entry.otherDeductions)}</TableCell>
                      <TableCell className="text-right font-semibold">{peso(row.entry.totalDeductions)}</TableCell>
                      <TableCell className="text-right font-semibold">{peso(row.entry.netPay)}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
