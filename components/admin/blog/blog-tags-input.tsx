"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { fetchBlogTagsAction } from "@/app/admin/(dashboard)/blog/actions";
import type { BlogTagDto } from "@/lib/blog-serializer";

type BlogTagsInputProps = {
  value: string[];
  onChange: (tags: string[]) => void;
  suggestions?: BlogTagDto[];
};

export function BlogTagsInput({
  value,
  onChange,
  suggestions = [],
}: BlogTagsInputProps) {
  const [input, setInput] = useState("");
  const [allTags, setAllTags] = useState<BlogTagDto[]>(suggestions);

  useEffect(() => {
    void fetchBlogTagsAction().then((data) => {
      if (data.tags) setAllTags(data.tags);
    });
  }, []);

  function addTag(raw: string) {
    const name = raw.trim().replace(/\s+/g, " ");
    if (!name) return;
    if (value.some((t) => t.toLowerCase() === name.toLowerCase())) {
      setInput("");
      return;
    }
    onChange([...value, name]);
    setInput("");
  }

  function removeTag(name: string) {
    onChange(value.filter((t) => t !== name));
  }

  const filteredSuggestions = allTags.filter(
    (tag) =>
      !value.some((v) => v.toLowerCase() === tag.name.toLowerCase()) &&
      (!input.trim() ||
        tag.name.toLowerCase().includes(input.trim().toLowerCase())),
  );

  return (
    <div className="space-y-2">
      <div className="flex min-h-[2.75rem] flex-wrap gap-2 rounded-xl border border-neutral-border bg-white px-3 py-2">
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-full bg-secondary-mint px-3 py-1 text-sm text-primary-dark"
          >
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="text-primary-dark/50 hover:text-primary-dark"
              aria-label={`Удалить тег ${tag}`}
            >
              <X size={14} />
            </button>
          </span>
        ))}
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              addTag(input);
            } else if (e.key === "Backspace" && !input && value.length > 0) {
              removeTag(value[value.length - 1]);
            }
          }}
          onBlur={() => {
            if (input.trim()) addTag(input);
          }}
          placeholder={value.length === 0 ? "Введите тег и Enter" : "Ещё тег"}
          className="min-w-[8rem] flex-1 border-0 bg-transparent text-sm outline-none"
        />
      </div>
      {filteredSuggestions.length > 0 && input.trim() ? (
        <ul className="flex flex-wrap gap-2">
          {filteredSuggestions.slice(0, 8).map((tag) => (
            <li key={tag.id}>
              <button
                type="button"
                className={cn(
                  "rounded-full border border-neutral-border px-3 py-1 text-xs text-primary-dark/70",
                  "hover:border-primary-green hover:text-primary-green",
                )}
                onClick={() => addTag(tag.name)}
              >
                {tag.name}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <p className="text-xs text-primary-dark/50">
        Теги через Enter или запятую. Можно выбрать из уже существующих.
      </p>
    </div>
  );
}
