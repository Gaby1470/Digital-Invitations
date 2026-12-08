// src/components/editor/shared/TextInput.tsx
"use client";

import { useId } from "react";

export default function TextInput({ label, value, onChange, placeholder }: { label: string, value: string | undefined, onChange: (value: string) => void, placeholder?: string }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input
        id={id}
        type="text"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 block w-full border border-gray-300 bg-white rounded-lg shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow text-slate-900"
        placeholder={placeholder}
      />
    </div>
  );
}
