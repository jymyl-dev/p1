import { notFound } from "next/navigation";
import { getEmployeeById } from "../actions";
import { EmployeeForm } from "../employee-form";

interface EmployeeDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function EmployeeDetailPage({
  params,
}: EmployeeDetailPageProps): Promise<React.JSX.Element> {
  const { id } = await params;
  const employee = await getEmployeeById(id);

  if (!employee) {
    notFound();
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">
        Edit: {employee.lastName}, {employee.firstName}
      </h1>
      <EmployeeForm employee={employee} />
    </div>
  );
}
