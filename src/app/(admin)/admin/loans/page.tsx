import { getLoans, getActiveEmployees } from "./actions";
import { LoansTable } from "./loans-table";

export default async function LoansPage(): Promise<React.JSX.Element> {
  const [loans, employees] = await Promise.all([
    getLoans(),
    getActiveEmployees(),
  ]);

  return <LoansTable loans={loans} employees={employees} />;
}
