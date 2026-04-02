"use client";

import { useState, useTransition } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getPayrollSummary, getRemittanceReport } from "./actions";
import type { RemittanceRow } from "./actions";
import type { payrollPeriods, payrollEntries, employees } from "@/lib/db/schema";

type Period = typeof payrollPeriods.$inferSelect;
type SummaryRow = {
  entry: typeof payrollEntries.$inferSelect;
  employeeFirstName: string;
  employeeLastName: string;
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

interface ReportsViewProps {
  periods: Period[];
}

export function ReportsView({ periods }: ReportsViewProps): React.JSX.Element {
  const [selectedPeriod, setSelectedPeriod] = useState("");
  const [summaryData, setSummaryData] = useState<SummaryRow[]>([]);
  const [remittanceData, setRemittanceData] = useState<RemittanceRow[]>([]);
  const [remittanceType, setRemittanceType] = useState<"sss" | "philhealth" | "pagibig">("sss");
  const [isPending, startTransition] = useTransition();

  function handlePeriodChange(periodId: string) {
    setSelectedPeriod(periodId);
    startTransition(async () => {
      const [summary, remittance] = await Promise.all([
        getPayrollSummary(periodId),
        getRemittanceReport(periodId, remittanceType),
      ]);
      setSummaryData(summary);
      setRemittanceData(remittance);
    });
  }

  function handleRemittanceTypeChange(type: "sss" | "philhealth" | "pagibig") {
    setRemittanceType(type);
    if (selectedPeriod) {
      startTransition(async () => {
        const data = await getRemittanceReport(selectedPeriod, type);
        setRemittanceData(data);
      });
    }
  }

  const summaryTotals = summaryData.reduce(
    (acc, row) => ({
      grossPay: acc.grossPay + parseFloat(row.entry.grossPay),
      totalDeductions: acc.totalDeductions + parseFloat(row.entry.totalDeductions),
      netPay: acc.netPay + parseFloat(row.entry.netPay),
    }),
    { grossPay: 0, totalDeductions: 0, netPay: 0 },
  );

  const remittanceTotals = remittanceData.reduce(
    (acc, row) => ({
      ee: acc.ee + parseFloat(row.employeeShare),
      er: acc.er + parseFloat(row.employerShare),
      total: acc.total + parseFloat(row.total),
    }),
    { ee: 0, er: 0, total: 0 },
  );

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Reports</h1>

      <div className="mb-6 max-w-xs">
        <Select value={selectedPeriod} onValueChange={(v) => v && handlePeriodChange(v)}>
          <SelectTrigger>
            <SelectValue placeholder="Select payroll period" />
          </SelectTrigger>
          <SelectContent>
            {periods.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {formatDate(p.startDate)} &ndash; {formatDate(p.endDate)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {!selectedPeriod ? (
        <p className="text-sm text-muted-foreground">Select a payroll period to view reports.</p>
      ) : isPending ? (
        <p className="text-sm text-muted-foreground">Loading...</p>
      ) : (
        <Tabs defaultValue="summary">
          <TabsList>
            <TabsTrigger value="summary">Payroll Summary</TabsTrigger>
            <TabsTrigger value="remittance">Government Remittance</TabsTrigger>
          </TabsList>

          <TabsContent value="summary">
            <Card>
              <CardHeader>
                <CardTitle>Payroll Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Employee</TableHead>
                        <TableHead className="text-right">Basic</TableHead>
                        <TableHead className="text-right">OT</TableHead>
                        <TableHead className="text-right">Holiday</TableHead>
                        <TableHead className="text-right">Night Diff</TableHead>
                        <TableHead className="text-right">Allowance</TableHead>
                        <TableHead className="text-right font-semibold">Gross</TableHead>
                        <TableHead className="text-right font-semibold">Deductions</TableHead>
                        <TableHead className="text-right font-semibold">Net Pay</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {summaryData.map((row) => (
                        <TableRow key={row.entry.id}>
                          <TableCell className="font-medium whitespace-nowrap">
                            {row.employeeLastName}, {row.employeeFirstName}
                          </TableCell>
                          <TableCell className="text-right">{peso(row.entry.basicPay)}</TableCell>
                          <TableCell className="text-right">{peso(row.entry.overtimePay)}</TableCell>
                          <TableCell className="text-right">{peso(row.entry.holidayPay)}</TableCell>
                          <TableCell className="text-right">{peso(row.entry.nightDiffPay)}</TableCell>
                          <TableCell className="text-right">{peso(row.entry.allowance)}</TableCell>
                          <TableCell className="text-right font-semibold">{peso(row.entry.grossPay)}</TableCell>
                          <TableCell className="text-right font-semibold">{peso(row.entry.totalDeductions)}</TableCell>
                          <TableCell className="text-right font-semibold">{peso(row.entry.netPay)}</TableCell>
                        </TableRow>
                      ))}
                      {summaryData.length > 0 && (
                        <TableRow className="bg-muted/50 font-semibold">
                          <TableCell>Total</TableCell>
                          <TableCell className="text-right" colSpan={5}></TableCell>
                          <TableCell className="text-right">{peso(summaryTotals.grossPay.toFixed(2))}</TableCell>
                          <TableCell className="text-right">{peso(summaryTotals.totalDeductions.toFixed(2))}</TableCell>
                          <TableCell className="text-right">{peso(summaryTotals.netPay.toFixed(2))}</TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="remittance">
            <div className="mb-4 max-w-xs">
              <Select value={remittanceType} onValueChange={(v) => v && handleRemittanceTypeChange(v as "sss" | "philhealth" | "pagibig")}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sss">SSS</SelectItem>
                  <SelectItem value="philhealth">PhilHealth</SelectItem>
                  <SelectItem value="pagibig">Pag-IBIG</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Card>
              <CardHeader>
                <CardTitle>{remittanceType === "sss" ? "SSS" : remittanceType === "philhealth" ? "PhilHealth" : "Pag-IBIG"} Remittance Report</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead className="text-right">Employee Share</TableHead>
                      <TableHead className="text-right">Employer Share</TableHead>
                      <TableHead className="text-right font-semibold">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {remittanceData.map((row, i) => (
                      <TableRow key={i}>
                        <TableCell className="font-medium">{row.employeeName}</TableCell>
                        <TableCell className="text-right">{peso(row.employeeShare)}</TableCell>
                        <TableCell className="text-right">{peso(row.employerShare)}</TableCell>
                        <TableCell className="text-right font-semibold">{peso(row.total)}</TableCell>
                      </TableRow>
                    ))}
                    {remittanceData.length > 0 && (
                      <TableRow className="bg-muted/50 font-semibold">
                        <TableCell>Total</TableCell>
                        <TableCell className="text-right">{peso(remittanceTotals.ee.toFixed(2))}</TableCell>
                        <TableCell className="text-right">{peso(remittanceTotals.er.toFixed(2))}</TableCell>
                        <TableCell className="text-right">{peso(remittanceTotals.total.toFixed(2))}</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
