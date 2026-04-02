import { getAccounts } from "./actions";
import { AccountsTable } from "./accounts-table";

export default async function AccountsPage(): Promise<React.JSX.Element> {
  const accountList = await getAccounts();

  return <AccountsTable accounts={accountList} />;
}
