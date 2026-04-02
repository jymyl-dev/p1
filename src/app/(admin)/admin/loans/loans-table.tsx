"use client";

import { useState, useTransition } from "react";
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
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createLoan, cancelLoan } from "./actions";
import { LOAN_TYPES } from "@/lib/validations/loan";
import type { employeeLoans } from "@/lib/db/schema";

type LoanRow = {
  loan: typeof employeeLoans.$inferSelect;
  employeeFirstName: string;
  employeeLastName: string;
};

type Employee = { id: string; firstName: string; lastName: string };

const STATUS_VARIANT: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  active: "default",
  paid: "secondary",
  cancelled: "destructive",
};

function peso(value: string | null): string {
  const n = parseFloat(value ?? "0");
  return n.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatLoanType(type: string): string {
  return type.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

interface LoansTableProps {
  loans: LoanRow[];
  employees: Employee[];
}

export function LoansTable({ loans, employees }: LoansTableProps): React.JSX.Element {
  const [createOpen, setCreateOpen] = useState(false);
  const [employeeId, setEmployeeId] = useState("");
  const [loanType, setLoanType] = useState("");
  const [principalAmount, setPrincipalAmount] = useState("");
  const [monthlyAmortization, setMonthlyAmortization] = useState("");
  const [startDate, setStartDate] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function resetForm() {
    setEmployeeId("");
    setLoanType("");
    setPrincipalAmount("");
    setMonthlyAmortization("");
    setStartDate("");
    setError("");
  }

  function handleCreate() {
    setError("");
    startTransition(async () => {
      const result = await createLoan({
        employeeId,
        loanType: loanType as typeof LOAN_TYPES[number],
        principalAmount: parseFloat(principalAmount),
        monthlyAmortization: parseFloat(monthlyAmortization),
        startDate: startDate || undefined,
      });
      if (result.success) {
        setCreateOpen(false);
        resetForm();
      } else {
        setError(result.error ?? "Failed to create");
      }
    });
  }

  function handleCancel(loanId: string) {
    startTransition(async () => {
      await cancelLoan(loanId);
    });
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Loans</h1>
        <Button onClick={() => { resetForm(); setCreateOpen(true); }}>New Loan</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Loans ({loans.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Principal</TableHead>
                <TableHead className="text-right">Monthly</TableHead>
                <TableHead className="text-right">Remaining</TableHead>
                <TableHead>Status</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loans.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-muted-foreground text-center">
                    No loans found.
                  </TableCell>
                </TableRow>
              ) : (
                loans.map((row) => (
                  <TableRow key={row.loan.id}>
                    <TableCell className="font-medium">
                      {row.employeeLastName}, {row.employeeFirstName}
                    </TableCell>
                    <TableCell>{formatLoanType(row.loan.loanType)}</TableCell>
                    <TableCell className="text-right">{peso(row.loan.principalAmount)}</TableCell>
                    <TableCell className="text-right">{peso(row.loan.monthlyAmortization)}</TableCell>
                    <TableCell className="text-right">{peso(row.loan.remainingBalance)}</TableCell>
                    <TableCell>
                      <Badge variant={STATUS_VARIANT[row.loan.status] ?? "outline"}>
                        {row.loan.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {row.loan.status === "active" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCancel(row.loan.id)}
                          disabled={isPending}
                        >
                          Cancel
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>New Loan</DialogTitle>
            <DialogDescription>Record a new loan for an employee.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="employee">Employee</Label>
              <Select value={employeeId} onValueChange={(v) => setEmployeeId(v ?? "")}>
                <SelectTrigger id="employee">
                  <SelectValue placeholder="Select employee" />
                </SelectTrigger>
                <SelectContent>
                  {employees.map((emp) => (
                    <SelectItem key={emp.id} value={emp.id}>
                      {emp.lastName}, {emp.firstName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="loanType">Loan Type</Label>
              <Select value={loanType} onValueChange={(v) => setLoanType(v ?? "")}>
                <SelectTrigger id="loanType">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {LOAN_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {formatLoanType(t)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="principal">Principal Amount</Label>
              <Input
                id="principal"
                type="number"
                step="0.01"
                value={principalAmount}
                onChange={(e) => setPrincipalAmount(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="amortization">Monthly Amortization</Label>
              <Input
                id="amortization"
                type="number"
                step="0.01"
                value={monthlyAmortization}
                onChange={(e) => setMonthlyAmortization(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date (optional)</Label>
              <Input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
          <DialogFooter>
            <Button
              onClick={handleCreate}
              disabled={isPending || !employeeId || !loanType || !principalAmount || !monthlyAmortization}
            >
              {isPending ? "Creating..." : "Create Loan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
