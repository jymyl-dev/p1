import Link from "next/link";
import { getAttendanceByDate } from "./actions";
import { buttonVariants } from "@/components/ui/button-variants";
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

interface AttendancePageProps {
  searchParams: Promise<{ date?: string }>;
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

export default async function AttendancePage({
  searchParams,
}: AttendancePageProps): Promise<React.JSX.Element> {
  const { date } = await searchParams;
  const today = new Date().toISOString().split("T")[0]!;
  const selectedDate = date ?? today;
  const records = await getAttendanceByDate(selectedDate);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Attendance</h1>
        <div className="flex gap-2">
          <Link
            href={`/admin/attendance/individual?date=${selectedDate}`}
            className={buttonVariants({ variant: "outline" })}
          >
            Individual Entry
          </Link>
          <Link
            href={`/admin/attendance/bulk?date=${selectedDate}`}
            className={buttonVariants()}
          >
            Bulk Entry
          </Link>
        </div>
      </div>

      <Card className="mb-6">
        <CardContent className="pt-6">
          <form className="flex items-end gap-4">
            <div className="space-y-2">
              <label htmlFor="date" className="text-sm font-medium">
                Date
              </label>
              <input
                id="date"
                name="date"
                type="date"
                defaultValue={selectedDate}
                className="border-input bg-background flex h-9 rounded-md border px-3 py-1 text-sm"
              />
            </div>
            <button
              type="submit"
              className={buttonVariants({ variant: "secondary" })}
            >
              View
            </button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            Records for {selectedDate} ({records.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Day Type</TableHead>
                <TableHead className="text-right">Hours</TableHead>
                <TableHead className="text-right">OT</TableHead>
                <TableHead className="text-right">Night Diff</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Remarks</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-muted-foreground text-center">
                    No attendance records for this date.
                  </TableCell>
                </TableRow>
              ) : (
                records.map((row) => (
                  <TableRow key={row.attendance.id}>
                    <TableCell className="font-medium">{row.employeeName}</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {DAY_TYPE_LABELS[row.attendance.dayType] ?? row.attendance.dayType}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">{row.attendance.hoursWorked}</TableCell>
                    <TableCell className="text-right">{row.attendance.overtimeHours}</TableCell>
                    <TableCell className="text-right">{row.attendance.nightDiffHours}</TableCell>
                    <TableCell>
                      {row.attendance.isAbsent ? (
                        <Badge variant={row.attendance.absenceWithPay ? "secondary" : "destructive"}>
                          {row.attendance.absenceWithPay ? "Absent (Paid)" : "Absent"}
                        </Badge>
                      ) : (
                        <Badge variant="default">Present</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {row.attendance.remarks ?? ""}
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
