import { getMyAttendance } from "./actions";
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
import { buttonVariants } from "@/components/ui/button";

interface AttendancePageProps {
  searchParams: Promise<{ month?: string }>;
}

const DAY_TYPE_LABELS: Record<string, string> = {
  regular: "Regular",
  rest_day: "Rest Day",
  special_holiday: "Special Holiday",
  special_holiday_rest_day: "Special Holiday + RD",
  regular_holiday: "Regular Holiday",
  regular_holiday_rest_day: "Regular Holiday + RD",
  double_holiday: "Double Holiday",
  double_holiday_rest_day: "Double Holiday + RD",
};

export default async function EmployeeAttendancePage({
  searchParams,
}: AttendancePageProps): Promise<React.JSX.Element> {
  const { month } = await searchParams;
  const now = new Date();
  const currentMonth = month ?? `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const records = await getMyAttendance(currentMonth);

  const totalHours = records.reduce((sum, r) => sum + parseFloat(r.hoursWorked), 0);
  const totalOT = records.reduce((sum, r) => sum + parseFloat(r.overtimeHours), 0);
  const totalND = records.reduce((sum, r) => sum + parseFloat(r.nightDiffHours), 0);
  const daysPresent = records.filter((r) => !r.isAbsent).length;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">My Attendance</h1>
      </div>

      <Card className="mb-6">
        <CardContent className="pt-6">
          <form className="flex items-end gap-4">
            <div className="space-y-2">
              <label htmlFor="month" className="text-sm font-medium">
                Month
              </label>
              <input
                id="month"
                name="month"
                type="month"
                defaultValue={currentMonth}
                className="border-input bg-background flex h-9 rounded-md border px-3 py-1 text-sm"
              />
            </div>
            <button type="submit" className={buttonVariants({ variant: "secondary" })}>
              View
            </button>
          </form>
        </CardContent>
      </Card>

      <div className="mb-6 grid gap-4 sm:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground text-sm">Days Present</p>
            <p className="text-2xl font-bold">{daysPresent}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground text-sm">Total Hours</p>
            <p className="text-2xl font-bold">{totalHours.toFixed(2)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground text-sm">Overtime Hours</p>
            <p className="text-2xl font-bold">{totalOT.toFixed(2)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground text-sm">Night Diff Hours</p>
            <p className="text-2xl font-bold">{totalND.toFixed(2)}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Records ({records.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Day Type</TableHead>
                <TableHead className="text-right">Hours</TableHead>
                <TableHead className="text-right">OT</TableHead>
                <TableHead className="text-right">Night Diff</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-muted-foreground text-center">
                    No attendance records for this month.
                  </TableCell>
                </TableRow>
              ) : (
                records.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="font-mono text-sm">{record.date}</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {DAY_TYPE_LABELS[record.dayType] ?? record.dayType}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">{record.hoursWorked}</TableCell>
                    <TableCell className="text-right">{record.overtimeHours}</TableCell>
                    <TableCell className="text-right">{record.nightDiffHours}</TableCell>
                    <TableCell>
                      {record.isAbsent ? (
                        <Badge variant={record.absenceWithPay ? "secondary" : "destructive"}>
                          {record.absenceWithPay ? "Absent (Paid)" : "Absent"}
                        </Badge>
                      ) : (
                        <Badge variant="default">Present</Badge>
                      )}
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
