import { AccountForm } from "../account-form";

export default function NewAccountPage(): React.JSX.Element {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Create New Account</h1>
      <AccountForm />
    </div>
  );
}
