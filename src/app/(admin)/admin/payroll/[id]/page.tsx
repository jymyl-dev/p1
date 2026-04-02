import { notFound } from "next/navigation";
import { getPayrollPeriod, getPayrollEntries } from "../actions";
import { PayrollDetail } from "./payroll-detail";

interface PayrollPeriodPageProps {
  params: Promise<{ id: string }>;
}

export default async function PayrollPeriodPage({
  params,
}: PayrollPeriodPageProps): Promise<React.JSX.Element> {
  const { id } = await params;
  const [period, entries] = await Promise.all([
    getPayrollPeriod(id),
    getPayrollEntries(id),
  ]);

  if (!period) {
    notFound();
  }

  return <PayrollDetail period={period} entries={entries} />;
}
