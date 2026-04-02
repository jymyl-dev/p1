import { getAccountsList } from "../actions";
import { UserForm } from "../user-form";

export default async function NewUserPage(): Promise<React.JSX.Element> {
  const accountsList = await getAccountsList();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Create New User</h1>
      <UserForm accounts={accountsList} />
    </div>
  );
}
