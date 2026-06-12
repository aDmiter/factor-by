"use client";

import Image from "next/image";
import { useCallback, useEffect, useState, useTransition } from "react";
import { Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { BlogArticleDto } from "@/lib/blog-serializer";
import { BLOG_PUBLIC_PATH } from "@/lib/blog";
import {
  deleteBlogArticleAction,
  fetchBlogArticlesAction,
  saveBlogArticleAction,
} from "@/app/admin/(dashboard)/blog/actions";
import {
  BlogArticleForm,
  type BlogArticleFormValues,
} from "./blog-article-form";
import { slugifyText } from "@/lib/slug";

export function BlogAdmin() {
  const [articles, setArticles] = useState<BlogArticleDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<BlogArticleDto | null | "new">(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const loadArticles = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const result = await fetchBlogArticlesAction();
      if (result.error) {
        setLoadError(result.error);
        setArticles([]);
        return;
      }
      setArticles(result.articles ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadArticles();
  }, [loadArticles]);

  async function saveArticle(values: BlogArticleFormValues, id?: string) {
    const slug =
      slugifyText(values.slug) || slugifyText(values.title) || "statya";

    const result = await saveBlogArticleAction(
      {
        title: values.title,
        slug,
        content: values.content,
        excerpt: values.excerpt,
        coverImageUrl: values.coverImageUrl || null,
        published: values.published,
        tagNames: values.tagNames,
      },
      id,
    );

    if (result.error) {
      throw new Error(result.error);
    }

    setEditing(null);
    setMessage(id ? "Статья обновлена" : "Статья добавлена");
    await loadArticles();
  }

  function handleDelete(id: string) {
    if (!confirm("Удалить статью?")) return;
    startTransition(async () => {
      const result = await deleteBlogArticleAction(id);
      if (result.error) {
        setLoadError(result.error);
        return;
      }
      setMessage("Статья удалена");
      await loadArticles();
    });
  }

  if (editing !== null) {
    return (
      <BlogArticleForm
        article={editing === "new" ? null : editing}
        onSave={saveArticle}
        onCancel={() => setEditing(null)}
      />
    );
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-primary-dark">
            Полезно знать
          </h1>
          <p className="mt-1 text-sm text-primary-dark/60">
            Медицинский блог на сайте ({BLOG_PUBLIC_PATH})
          </p>
        </div>
        <Button type="button" onClick={() => setEditing("new")}>
          <Plus size={18} />
          Новая статья
        </Button>
      </div>

      {loadError ? (
        <p className="mb-4 rounded-lg bg-accent-warmth/10 px-3 py-2 text-sm text-accent-warmth">
          {loadError}
        </p>
      ) : null}

      {message ? (
        <p className="mb-4 rounded-xl bg-secondary-mint px-4 py-2 text-sm text-primary-green">
          {message}
        </p>
      ) : null}

      {loading ? (
        <p className="text-sm text-primary-dark/50">Загрузка…</p>
      ) : articles.length === 0 ? (
        <p className="text-sm text-primary-dark/50">Статей пока нет.</p>
      ) : (
        <ul className="space-y-3">
          {articles.map((article) => (
            <li
              key={article.id}
              className="flex flex-wrap items-center gap-4 rounded-xl border border-neutral-border bg-white/60 p-4 backdrop-blur-[15px]"
            >
              <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-secondary-mint">
                {article.coverImageUrl ? (
                  <Image
                    src={article.coverImageUrl}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="96px"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-primary-dark/30">
                    Нет фото
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-semibold text-primary-dark">{article.title}</p>
                <p className="text-sm text-primary-dark/50">
                  /blog/{article.slug}
                </p>
                {article.tags.length > 0 ? (
                  <p className="mt-1 text-xs text-primary-green">
                    {article.tags.map((t) => t.name).join(" · ")}
                  </p>
                ) : null}
              </div>

              <span
                className={
                  article.published
                    ? "text-xs font-medium text-primary-green"
                    : "text-xs font-medium text-primary-dark/40"
                }
              >
                {article.published ? (
                  <span className="inline-flex items-center gap-1">
                    <Eye size={14} /> Опубликовано
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1">
                    <EyeOff size={14} /> Черновик
                  </span>
                )}
              </span>

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditing(article)}
                >
                  <Pencil size={16} />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleDelete(article.id)}
                >
                  <Trash2 size={16} className="text-accent-warmth" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
