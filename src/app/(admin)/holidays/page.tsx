import { getHolidays } from "./actions";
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
import { HolidayForm } from "./holiday-form";
import { DeleteHolidayButton } from "./delete-holiday-button";

interface HolidaysPageProps {
  searchParams: Promise<{ year?: string }>;
}

const TYPE_LABELS: Record<string, string> = {
  regular: "Regular",
  special_non_working: "Special Non-Working",
  double: "Double",
};

const TYPE_VARIANTS: Record<string, "default" | "secondary" | "outline"> = {
  regular: "default",
  special_non_working: "secondary",
  double: "outline",
};

export default async function HolidaysPage({
  searchParams,
}: HolidaysPageProps): Promise<React.JSX.Element> {
  const { year } = await searchParams;
  const targetYear = year ? parseInt(year, 10) : new Date().getFullYear();
  const holidayList = await getHolidays(targetYear);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Holidays ({targetYear})</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>All Holidays ({holidayList.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead className="w-16" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {holidayList.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-muted-foreground text-center">
                        No holidays found for {targetYear}.
                      </TableCell>
                    </TableRow>
                  ) : (
                    holidayList.map((holiday) => (
                      <TableRow key={holiday.id}>
                        <TableCell className="font-mono text-sm">
                          {holiday.date}
                        </TableCell>
                        <TableCell className="font-medium">{holiday.name}</TableCell>
                        <TableCell>
                          <Badge variant={TYPE_VARIANTS[holiday.type] ?? "default"}>
                            {TYPE_LABELS[holiday.type] ?? holiday.type}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={holiday.accountId ? "outline" : "secondary"}>
                            {holiday.accountId ? "Custom" : "National"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {holiday.accountId && (
                            <DeleteHolidayButton id={holiday.id} name={holiday.name} />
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

        <div>
          <HolidayForm year={targetYear} />
        </div>
      </div>
    </div>
  );
}
