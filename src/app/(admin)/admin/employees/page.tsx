import Link from "next/link";
import { getEmployees } from "./actions";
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

interface EmployeesPageProps {
  searchParams: Promise<{ search?: string; status?: string }>;
}

export default async function EmployeesPage({
  searchParams,
}: EmployeesPageProps): Promise<React.JSX.Element> {
  const { search, status } = await searchParams;
  const employeeList = await getEmployees(search, status);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Employees</h1>
        <Link href="/admin/employees/new" className={buttonVariants()}>
          Add Employee
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Employees ({employeeList.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Pay Type</TableHead>
                <TableHead>Rate</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {employeeList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-muted-foreground text-center">
                    No employees found.
                  </TableCell>
                </TableRow>
              ) : (
                employeeList.map((emp) => (
                  <TableRow key={emp.id}>
                    <TableCell>
                      <Link
                        href={`/admin/employees/${emp.id}`}
                        className="font-medium hover:underline"
                      >
                        {emp.lastName}, {emp.firstName} {emp.middleName ?? ""}
                      </Link>
                    </TableCell>
                    <TableCell className="capitalize">{emp.employmentType}</TableCell>
                    <TableCell className="capitalize">{emp.payType}</TableCell>
                    <TableCell>
                      {emp.payType === "daily"
                        ? `₱${emp.dailyRate}/day`
                        : `₱${emp.monthlyRate}/mo`}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={emp.status === "active" ? "default" : "secondary"}
                      >
                        {emp.status}
                      </Badge>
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
