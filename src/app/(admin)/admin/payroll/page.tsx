import { getPayrollPeriods } from "./actions";
import { PayrollPeriodsTable } from "./payroll-periods-table";

export default async function PayrollPage(): Promise<React.JSX.Element> {
  const periods = await getPayrollPeriods();

  return <PayrollPeriodsTable periods={periods} />;
}
