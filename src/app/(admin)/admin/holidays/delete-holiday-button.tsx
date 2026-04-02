"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { deleteHoliday } from "./actions";

interface DeleteHolidayButtonProps {
  id: string;
  name: string;
}

interface FormState {
  success: boolean;
  error?: string;
}

const initialState: FormState = { success: false };

export function DeleteHolidayButton({ id, name }: DeleteHolidayButtonProps): React.JSX.Element {
  async function handleDelete(_prev: FormState): Promise<FormState> {
    if (!confirm(`Delete holiday "${name}"?`)) {
      return { success: false };
    }
    return deleteHoliday(id);
  }

  const [state, formAction, isPending] = useActionState(handleDelete, initialState);

  return (
    <form action={formAction}>
      {state.error && <p className="text-xs text-red-600">{state.error}</p>}
      <Button type="submit" variant="ghost" size="sm" disabled={isPending} className="text-red-600 hover:text-red-700">
        {isPending ? "..." : "Delete"}
      </Button>
    </form>
  );
}
