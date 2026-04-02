import Link from "next/link";
import { getMyPayslips } from "./actions";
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

function formatDate(dateStr: string): string {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function peso(value: string | null): string {
  const n = parseFloat(value ?? "0");
  return n.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default async function PayslipsPage(): Promise<React.JSX.Element> {
  const payslips = await getMyPayslips();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">My Payslips</h1>

      <Card>
        <CardHeader>
          <CardTitle>Payslips ({payslips.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Period</TableHead>
                <TableHead className="text-right">Gross Pay</TableHead>
                <TableHead className="text-right">Deductions</TableHead>
                <TableHead className="text-right">Net Pay</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payslips.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-muted-foreground text-center">
                    No payslips available yet.
                  </TableCell>
                </TableRow>
              ) : (
                payslips.map((row) => (
                  <TableRow key={row.entry.id}>
                    <TableCell>
                      <Link
                        href={`/employee/payslips/${row.entry.id}`}
                        className="font-medium hover:underline"
                      >
                        {formatDate(row.startDate)} &ndash; {formatDate(row.endDate)}
                      </Link>
                    </TableCell>
                    <TableCell className="text-right">{peso(row.entry.grossPay)}</TableCell>
                    <TableCell className="text-right">{peso(row.entry.totalDeductions)}</TableCell>
                    <TableCell className="text-right font-semibold">{peso(row.entry.netPay)}</TableCell>
                    <TableCell>
                      <Badge variant={row.periodStatus === "paid" ? "default" : "secondary"}>
                        {row.periodStatus}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
