import { getCompletedPeriods } from "./actions";
import { ReportsView } from "./reports-view";

export default async function ReportsPage(): Promise<React.JSX.Element> {
  const periods = await getCompletedPeriods();

  return <ReportsView periods={periods} />;
}
