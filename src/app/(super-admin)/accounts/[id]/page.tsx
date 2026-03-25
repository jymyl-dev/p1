import { notFound } from "next/navigation";
import { getAccountById } from "../actions";
import { AccountForm } from "../account-form";

interface AccountDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function AccountDetailPage({
  params,
}: AccountDetailPageProps): Promise<React.JSX.Element> {
  const { id } = await params;
  const account = await getAccountById(id);

  if (!account) {
    notFound();
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Edit Account: {account.name}</h1>
      <AccountForm account={account} />
    </div>
  );
}
