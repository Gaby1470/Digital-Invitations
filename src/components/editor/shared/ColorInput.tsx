// src/components/editor/shared/ColorInput.tsx
"use client";

export default function ColorInput({ label, value, onChange }: { label: string, value: string | undefined, onChange: (value: string) => void }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <div className="flex items-center gap-3 mt-1">
        <input
          type="color"
          aria-label={`Elegir ${label.toLowerCase()}`}
          value={value || '#000000'}
          onChange={(e) => onChange(e.target.value)}
          className="h-10 w-10 p-1 border border-gray-300 rounded-md cursor-pointer"
        />
        <input
          type="text"
          aria-label={`${label} (código hexadecimal)`}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          className="block w-full border border-gray-300 bg-white rounded-lg shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
        />
      </div>
    </div>
  );
}
