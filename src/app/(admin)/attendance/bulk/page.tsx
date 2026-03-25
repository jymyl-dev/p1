import { getActiveEmployees } from "../actions";
import { BulkAttendanceForm } from "./bulk-form";

interface BulkPageProps {
  searchParams: Promise<{ date?: string }>;
}

export default async function BulkAttendancePage({
  searchParams,
}: BulkPageProps): Promise<React.JSX.Element> {
  const { date } = await searchParams;
  const today = new Date().toISOString().split("T")[0]!;
  const selectedDate = date ?? today;
  const employeeList = await getActiveEmployees();

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Bulk Attendance Entry</h1>
        <p className="text-muted-foreground text-sm">
          Record attendance for all active employees at once.
        </p>
      </div>

      <BulkAttendanceForm
        employees={employeeList}
        defaultDate={selectedDate}
      />
    </div>
  );
}
