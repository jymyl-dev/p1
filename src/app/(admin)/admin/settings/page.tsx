import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  getAccountSettings,
  getSssTable,
  getPhilhealthTable,
  getPagibigTable,
  getTaxBrackets,
  getDayTypeMultipliers,
} from "./actions";
import { SettingsForm } from "./settings-form";

export default async function AdminSettingsPage(): Promise<React.JSX.Element> {
  const [settings, sssData, philhealthData, pagibigData, taxData, multiplierData] =
    await Promise.all([
      getAccountSettings(),
      getSssTable(),
      getPhilhealthTable(),
      getPagibigTable(),
      getTaxBrackets(),
      getDayTypeMultipliers(),
    ]);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Account Settings</h1>

      <Tabs defaultValue="general">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="sss">SSS</TabsTrigger>
          <TabsTrigger value="philhealth">PhilHealth</TabsTrigger>
          <TabsTrigger value="pagibig">Pag-IBIG</TabsTrigger>
          <TabsTrigger value="tax">Tax Brackets</TabsTrigger>
          <TabsTrigger value="multipliers">Day Multipliers</TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>Payroll Configuration</CardTitle>
            </CardHeader>
            <CardContent>
              {settings ? (
                <SettingsForm settings={settings} />
              ) : (
                <p className="text-muted-foreground text-sm">No settings configured.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* SSS */}
        <TabsContent value="sss">
          <Card>
            <CardHeader>
              <CardTitle>SSS Contribution Table ({sssData.length} brackets)</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Min Salary</TableHead>
                    <TableHead>Max Salary</TableHead>
                    <TableHead>Employee Share</TableHead>
                    <TableHead>Employer Share</TableHead>
                    <TableHead>Year</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sssData.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>₱{row.minSalary}</TableCell>
                      <TableCell>₱{row.maxSalary}</TableCell>
                      <TableCell>₱{row.employeeShare}</TableCell>
                      <TableCell>₱{row.employerShare}</TableCell>
                      <TableCell>{row.effectiveYear}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* PhilHealth */}
        <TabsContent value="philhealth">
          <Card>
            <CardHeader>
              <CardTitle>PhilHealth Contribution Table</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Min Salary</TableHead>
                    <TableHead>Max Salary</TableHead>
                    <TableHead>Premium Rate</TableHead>
                    <TableHead>Year</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {philhealthData.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>₱{row.minSalary}</TableCell>
                      <TableCell>₱{row.maxSalary}</TableCell>
                      <TableCell>{(parseFloat(row.premiumRate) * 100).toFixed(2)}%</TableCell>
                      <TableCell>{row.effectiveYear}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Pag-IBIG */}
        <TabsContent value="pagibig">
          <Card>
            <CardHeader>
              <CardTitle>Pag-IBIG Contribution Table</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Min Salary</TableHead>
                    <TableHead>Max Salary</TableHead>
                    <TableHead>EE Rate</TableHead>
                    <TableHead>ER Rate</TableHead>
                    <TableHead>EE Max</TableHead>
                    <TableHead>ER Max</TableHead>
                    <TableHead>Year</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pagibigData.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>₱{row.minSalary}</TableCell>
                      <TableCell>₱{row.maxSalary}</TableCell>
                      <TableCell>{(parseFloat(row.employeeRate) * 100).toFixed(1)}%</TableCell>
                      <TableCell>{(parseFloat(row.employerRate) * 100).toFixed(1)}%</TableCell>
                      <TableCell>₱{row.employeeMax}</TableCell>
                      <TableCell>₱{row.employerMax}</TableCell>
                      <TableCell>{row.effectiveYear}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tax Brackets */}
        <TabsContent value="tax">
          <Card>
            <CardHeader>
              <CardTitle>Income Tax Brackets</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Min Income</TableHead>
                    <TableHead>Max Income</TableHead>
                    <TableHead>Base Tax</TableHead>
                    <TableHead>Rate</TableHead>
                    <TableHead>Year</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {taxData.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>₱{row.minIncome}</TableCell>
                      <TableCell>{row.maxIncome ? `₱${row.maxIncome}` : "No cap"}</TableCell>
                      <TableCell>₱{row.baseTax}</TableCell>
                      <TableCell>{(parseFloat(row.rate) * 100).toFixed(1)}%</TableCell>
                      <TableCell>{row.effectiveYear}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Day Type Multipliers */}
        <TabsContent value="multipliers">
          <Card>
            <CardHeader>
              <CardTitle>Day Type Multipliers</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Day Type</TableHead>
                    <TableHead>Regular Multiplier</TableHead>
                    <TableHead>Overtime Multiplier</TableHead>
                    <TableHead>Year</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {multiplierData.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="capitalize">
                        {row.dayType.replace(/_/g, " ")}
                      </TableCell>
                      <TableCell>{(parseFloat(row.regularMultiplier) * 100).toFixed(0)}%</TableCell>
                      <TableCell>
                        {(parseFloat(row.overtimeMultiplier) * 100).toFixed(0)}%
                      </TableCell>
                      <TableCell>{row.effectiveYear}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
