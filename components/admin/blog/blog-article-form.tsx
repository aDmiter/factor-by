"use client";

import Image from "next/image";
import { Loader2, Upload, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import type { BlogArticleDto } from "@/lib/blog-serializer";
import { slugifyText } from "@/lib/slug";
import { uploadBlogCoverAction } from "@/app/admin/(dashboard)/blog/actions";
import { AdminJoditEditor } from "./jodit-editor";
import { BlogTagsInput } from "./blog-tags-input";

export type BlogArticleFormValues = {
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  coverImageUrl: string;
  published: boolean;
  tagNames: string[];
};

const emptyValues: BlogArticleFormValues = {
  title: "",
  slug: "",
  content: "",
  excerpt: "",
  coverImageUrl: "",
  published: false,
  tagNames: [],
};

function valuesFromArticle(article: BlogArticleDto): BlogArticleFormValues {
  return {
    title: article.title,
    slug: article.slug,
    content: article.content,
    excerpt: article.excerpt,
    coverImageUrl: article.coverImageUrl ?? "",
    published: article.published,
    tagNames: article.tags.map((t) => t.name),
  };
}

type BlogArticleFormProps = {
  article?: BlogArticleDto | null;
  onSave: (values: BlogArticleFormValues, id?: string) => Promise<void>;
  onCancel: () => void;
};

export function BlogArticleForm({
  article,
  onSave,
  onCancel,
}: BlogArticleFormProps) {
  const [values, setValues] = useState<BlogArticleFormValues>(
    article ? valuesFromArticle(article) : emptyValues,
  );
  const [slugTouched, setSlugTouched] = useState(Boolean(article));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setValues(article ? valuesFromArticle(article) : emptyValues);
    setSlugTouched(Boolean(article));
  }, [article]);

  function update<K extends keyof BlogArticleFormValues>(
    key: K,
    value: BlogArticleFormValues[K],
  ) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  function updateTitle(title: string) {
    setValues((prev) => {
      const next = { ...prev, title };
      if (!slugTouched) {
        next.slug = slugifyText(title);
      }
      return next;
    });
  }

  async function handleCoverUpload(file: File) {
    setUploading(true);
    setError(null);
    try {
      const body = new FormData();
      body.set("file", file);
      const result = await uploadBlogCoverAction(body);
      if (result.error) {
        throw new Error(result.error);
      }
      if (!result.imageUrl) {
        throw new Error("Сервер не вернул адрес изображения");
      }
      update("coverImageUrl", result.imageUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка загрузки");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const slug =
      slugifyText(values.slug) || slugifyText(values.title) || "statya";
    if (!values.title.trim()) {
      setError("Укажите название статьи");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSave({ ...values, slug }, article?.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка сохранения");
    } finally {
      setSaving(false);
    }
  }

  const fieldClass =
    "mt-1 w-full rounded-lg border border-neutral-border px-3 py-2 text-sm text-primary-dark outline-none focus:border-primary-green";

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-5">
      <h2 className="text-xl font-semibold text-primary-dark">
        {article ? "Редактирование статьи" : "Новая статья"}
      </h2>

      {error ? (
        <p className="rounded-lg bg-accent-warmth/10 px-3 py-2 text-sm text-accent-warmth">
          {error}
        </p>
      ) : null}

      <label className="block text-sm font-medium text-primary-dark">
        Название
        <input
          required
          className={fieldClass}
          value={values.title}
          onChange={(e) => updateTitle(e.target.value)}
        />
      </label>

      <label className="block text-sm font-medium text-primary-dark">
        Slug (URL)
        <input
          className={fieldClass}
          value={values.slug}
          onChange={(e) => {
            setSlugTouched(true);
            update("slug", slugifyText(e.target.value));
          }}
        />
        <span className="mt-1 block text-xs text-primary-dark/50">
          Адрес: /blog/{values.slug || "…"}
        </span>
      </label>

      <div>
        <span className="mb-2 block text-sm font-medium text-primary-dark">
          Теги
        </span>
        <BlogTagsInput
          value={values.tagNames}
          onChange={(tagNames) => update("tagNames", tagNames)}
        />
      </div>

      <div>
        <span className="mb-2 block text-sm font-medium text-primary-dark">
          Обложка
        </span>
        <div className="flex flex-wrap items-start gap-4">
          {values.coverImageUrl ? (
            <div className="relative h-36 w-56 overflow-hidden rounded-xl border border-neutral-border">
              <Image
                src={values.coverImageUrl}
                alt=""
                fill
                className="object-cover"
                sizes="224px"
              />
              <button
                type="button"
                onClick={() => update("coverImageUrl", "")}
                className="absolute top-1 right-1 rounded-full bg-primary-dark/70 p-1 text-white"
                aria-label="Удалить обложку"
              >
                <X size={14} />
              </button>
            </div>
          ) : null}
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-neutral-border px-4 py-3 text-sm text-primary-dark/70 hover:border-primary-green hover:text-primary-green">
            {uploading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Upload size={18} />
            )}
            Загрузить фото
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleCoverUpload(file);
                e.target.value = "";
              }}
            />
          </label>
        </div>
      </div>

      <label className="block text-sm font-medium text-primary-dark">
        Краткое описание (для списка)
        <textarea
          rows={2}
          className={fieldClass}
          value={values.excerpt}
          onChange={(e) => update("excerpt", e.target.value)}
          placeholder="Если пусто — сформируется из текста статьи"
        />
      </label>

      <div>
        <span className="mb-2 block text-sm font-medium text-primary-dark">
          Текст статьи
        </span>
        <AdminJoditEditor
          value={values.content}
          onChange={(content) => update("content", content)}
        />
      </div>

      <label className="flex items-center gap-2 text-sm font-medium text-primary-dark">
        <input
          type="checkbox"
          checked={values.published}
          onChange={(e) => update("published", e.target.checked)}
          className="size-4 rounded border-neutral-border text-primary-green"
        />
        Опубликовать на сайте
      </label>

      <div className="flex flex-wrap gap-3 pt-2">
        <Button type="submit" disabled={saving}>
          {saving ? "Сохранение…" : "Сохранить"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Отмена
        </Button>
      </div>
    </form>
  );
}
