import { EmployeeForm } from "../employee-form";

export default function NewEmployeePage(): React.JSX.Element {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Add New Employee</h1>
      <EmployeeForm />
    </div>
  );
}
