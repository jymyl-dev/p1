import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { getMyProfile } from "./actions";

function Field({ label, value }: { label: string; value: string | null | undefined }): React.JSX.Element {
  return (
    <div>
      <dt className="text-muted-foreground text-sm">{label}</dt>
      <dd className="font-medium">{value || "-"}</dd>
    </div>
  );
}

export default async function ProfilePage(): Promise<React.JSX.Element> {
  const employee = await getMyProfile();

  if (!employee) {
    return (
      <div>
        <h1 className="mb-6 text-2xl font-bold">My Profile</h1>
        <Card>
          <CardContent className="py-6">
            <p className="text-muted-foreground">
              Your profile has not been linked yet. Please contact your administrator.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <h1 className="text-2xl font-bold">
          {employee.firstName} {employee.middleName ?? ""} {employee.lastName}
        </h1>
        <Badge variant={employee.status === "active" ? "default" : "secondary"}>
          {employee.status}
        </Badge>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Personal Info */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Personal Information</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-3 sm:grid-cols-2">
              <Field label="First Name" value={employee.firstName} />
              <Field label="Middle Name" value={employee.middleName} />
              <Field label="Last Name" value={employee.lastName} />
              <Field label="Address" value={employee.address} />
            </dl>
          </CardContent>
        </Card>

        {/* Government IDs */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Government IDs</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-3 sm:grid-cols-2">
              <Field label="TIN" value={employee.tinNumber} />
              <Field label="SSS" value={employee.sssNumber} />
              <Field label="PhilHealth" value={employee.philhealthNumber} />
              <Field label="Pag-IBIG" value={employee.pagibigNumber} />
            </dl>
          </CardContent>
        </Card>

        {/* Employment */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Employment Details</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-3 sm:grid-cols-2">
              <Field label="Type" value={employee.employmentType} />
              <Field label="Start Date" value={employee.employmentStart} />
              <Field label="End Date" value={employee.employmentEnd} />
            </dl>
          </CardContent>
        </Card>

        {/* Compensation */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Compensation</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-3 sm:grid-cols-2">
              <Field label="Pay Type" value={employee.payType} />
              <Field
                label="Rate"
                value={
                  employee.payType === "daily"
                    ? employee.dailyRate ? `₱${employee.dailyRate}/day` : null
                    : employee.monthlyRate ? `₱${employee.monthlyRate}/mo` : null
                }
              />
              <Field label="Allowance" value={employee.allowance ? `₱${employee.allowance}` : null} />
              <Field label="Fringe Benefits" value={employee.fringeBenefits ? `₱${employee.fringeBenefits}` : null} />
            </dl>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
