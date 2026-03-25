import { getActiveEmployees } from "../actions";
import { IndividualAttendanceForm } from "./individual-form";

interface IndividualPageProps {
  searchParams: Promise<{ date?: string }>;
}

export default async function IndividualAttendancePage({
  searchParams,
}: IndividualPageProps): Promise<React.JSX.Element> {
  const { date } = await searchParams;
  const today = new Date().toISOString().split("T")[0]!;
  const selectedDate = date ?? today;
  const employeeList = await getActiveEmployees();

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Individual Attendance Entry</h1>
        <p className="text-muted-foreground text-sm">Record attendance for a single employee.</p>
      </div>

      <IndividualAttendanceForm
        employees={employeeList}
        defaultDate={selectedDate}
      />
    </div>
  );
}
