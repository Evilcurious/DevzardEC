"use client";

import { useTransition } from "react";
import { cancelOrder } from "@/lib/admin-actions";

export function CancelOrderButton({
  orderId,
  disabled,
}: {
  orderId: number;
  disabled?: boolean;
}) {
  const [pending, startTransition] = useTransition();

  function handleCancel() {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order? This cannot be undone."
    );

    if (!confirmed) return;

    startTransition(async () => {
      await cancelOrder(orderId);
    });
  }

  return (
    <button
      type="button"
      onClick={handleCancel}
      disabled={disabled || pending}
      className="w-full rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {pending ? "CANCELLING..." : "CANCEL ORDER"}
    </button>
  );
}