import Image from "next/image";
import Link from "next/link";
import type { BlogArticleCardDto } from "@/lib/blog-serializer";
import { BLOG_PUBLIC_PATH } from "@/lib/blog";

type BlogPageProps = {
  articles: BlogArticleCardDto[];
};

function formatDate(iso: string | null): string {
  if (!iso) return "";
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(iso));
}

export function BlogPage({ articles }: BlogPageProps) {
  return (
    <section className="blog-page">
      <div className="container mx-auto px-6">
        <header className="blog-page__header">
          <h1 className="blog-page__title">Полезно знать</h1>
          <p className="blog-page__lead">
            Медицинский блог Clevermed — статьи о неврологии, диагностике и
            заботе о здоровье от наших специалистов.
          </p>
        </header>

        {articles.length === 0 ? (
          <p className="blog-page__empty">
            Скоро здесь появятся полезные материалы.
          </p>
        ) : (
          <ul className="blog-page__grid">
            {articles.map((article) => (
              <li key={article.id}>
                <Link href={`${BLOG_PUBLIC_PATH}/${article.slug}`} className="blog-card">
                  <div className="blog-card__media">
                    {article.coverImageUrl ? (
                      <Image
                        src={article.coverImageUrl}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                    ) : null}
                  </div>
                  <div className="blog-card__body">
                    {article.tags.length > 0 ? (
                      <div className="blog-card__tags">
                        {article.tags.slice(0, 3).map((tag) => (
                          <span key={tag.id} className="blog-card__tag">
                            {tag.name}
                          </span>
                        ))}
                      </div>
                    ) : null}
                    <h2 className="blog-card__title">{article.title}</h2>
                    {article.excerpt ? (
                      <p className="blog-card__excerpt">{article.excerpt}</p>
                    ) : null}
                    <span className="blog-card__more">Читать →</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export function BlogArticleMeta({ date }: { date: string | null }) {
  const formatted = formatDate(date);
  if (!formatted) return null;
  return <time dateTime={date ?? undefined}>{formatted}</time>;
}
