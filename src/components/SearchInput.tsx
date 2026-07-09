"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface SearchInputProps {
  placeholder?: string;
  onSearch?: (term: string) => void;
}

export default function SearchInput({
  placeholder = "Buscar...",
  onSearch,
}: SearchInputProps) {
  const [value, setValue] = useState("");
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(value);
    } else {
      router.push(`?q=${encodeURIComponent(value)}`);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        className="border border-gray-300 rounded-md px-3 py-2 text-sm flex-1 focus:outline-none focus:ring-2 focus:ring-[#f5c518]"
      />
      <button
        type="submit"
        className="bg-[#1a1a2e] text-white px-4 py-2 rounded-md text-sm hover:bg-gray-800 transition-colors"
      >
        Buscar
      </button>
    </form>
  );
}
