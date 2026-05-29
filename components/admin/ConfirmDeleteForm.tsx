"use client";

import { useTransition } from "react";

interface ConfirmDeleteFormProps {
  action: (formData: FormData) => Promise<unknown> | void;
  confirmMessage: string;
  hiddenFields?: Record<string, string>;
  className?: string;
  buttonClassName?: string;
  children: React.ReactNode;
}

export default function ConfirmDeleteForm({
  action,
  confirmMessage,
  hiddenFields = {},
  className = "inline",
  buttonClassName,
  children,
}: ConfirmDeleteFormProps) {
  const [pending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!confirm(confirmMessage)) return;
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      await action(formData);
    });
  };

  return (
    <form onSubmit={handleSubmit} className={className}>
      {Object.entries(hiddenFields).map(([key, value]) => (
        <input key={key} type="hidden" name={key} value={value} />
      ))}
      <button type="submit" disabled={pending} className={buttonClassName}>
        {children}
      </button>
    </form>
  );
}
