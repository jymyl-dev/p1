import { notFound } from "next/navigation";
import Link from "next/link";
import { getMyPayslipDetail } from "../actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface PayslipDetailPageProps {
  params: Promise<{ id: string }>;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-PH", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function peso(value: string | null): string {
  const n = parseFloat(value ?? "0");
  return n.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function LineItem({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={`flex justify-between py-1 ${bold ? "font-semibold" : ""}`}>
      <span className="text-muted-foreground">{label}</span>
      <span>{value}</span>
    </div>
  );
}

export default async function PayslipDetailPage({
  params,
}: PayslipDetailPageProps): Promise<React.JSX.Element> {
  const { id } = await params;
  const data = await getMyPayslipDetail(id);

  if (!data) {
    notFound();
  }

  const { entry, startDate, endDate, periodStatus, deductions } = data;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <Link href="/employee/payslips" className="text-sm text-muted-foreground hover:underline">
          &larr; Back to Payslips
        </Link>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>
              Payslip: {formatDate(startDate)} &ndash; {formatDate(endDate)}
            </CardTitle>
            <Badge variant={periodStatus === "paid" ? "default" : "secondary"}>
              {periodStatus}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Earnings */}
          <div>
            <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Earnings</h3>
            <LineItem label="Basic Pay" value={peso(entry.basicPay)} />
            <LineItem label="Overtime Pay" value={peso(entry.overtimePay)} />
            <LineItem label="Holiday Pay" value={peso(entry.holidayPay)} />
            <LineItem label="Night Differential" value={peso(entry.nightDiffPay)} />
            <LineItem label="Allowance" value={peso(entry.allowance)} />
            <Separator className="my-2" />
            <LineItem label="Gross Pay" value={peso(entry.grossPay)} bold />
          </div>

          {/* Mandatory Deductions */}
          <div>
            <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Deductions</h3>
            <LineItem label="SSS" value={peso(entry.sssEe)} />
            <LineItem label="PhilHealth" value={peso(entry.philhealthEe)} />
            <LineItem label="Pag-IBIG" value={peso(entry.pagibigEe)} />
            <LineItem label="Withholding Tax" value={peso(entry.withholdingTax)} />
            {deductions.length > 0 && (
              <>
                <Separator className="my-2" />
                <h4 className="mb-1 text-xs font-medium text-muted-foreground">Loan Deductions</h4>
                {deductions.map((d) => (
                  <LineItem
                    key={d.id}
                    label={d.deductionType.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                    value={peso(d.amount)}
                  />
                ))}
              </>
            )}
            <Separator className="my-2" />
            <LineItem label="Total Deductions" value={peso(entry.totalDeductions)} bold />
          </div>

          {/* Net Pay */}
          <div className="rounded-lg bg-muted/50 p-4">
            <div className="flex justify-between text-lg font-bold">
              <span>Net Pay</span>
              <span>{peso(entry.netPay)}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
