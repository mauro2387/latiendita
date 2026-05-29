import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getPostBySlug, getPublishedPosts } from "@/lib/actions/blog";
import { createAdminClient } from "@/lib/supabase/admin";
import BlockRenderer, { extractHeadings } from "@/components/BlockRenderer";

export const revalidate = 60;

function formatDate(iso: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("es-UY", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export async function generateStaticParams() {
  const admin = createAdminClient();
  const { data } = await admin
    .from("blog_posts")
    .select("slug")
    .eq("is_published", true);
  return (data ?? []).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Post no encontrado" };

  return {
    title: post.seo_title ?? `${post.title} — Blog La Tiendita`,
    description: post.seo_description ?? post.excerpt ?? undefined,
    openGraph: {
      title: post.seo_title ?? post.title,
      description: post.seo_description ?? post.excerpt ?? undefined,
      images: post.cover_url ? [{ url: post.cover_url, alt: post.cover_alt ?? post.title }] : [],
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, related] = await Promise.all([
    getPostBySlug(slug),
    getPublishedPosts(4),
  ]);

  if (!post) notFound();

  const relatedPosts = related.filter((p) => p.slug !== slug).slice(0, 3);
  const headings = extractHeadings(post.blocks ?? []);
  const showToc = headings.length > 2;

  return (
    <>
      {/* Hero */}
      <section className="relative pt-32 pb-0 md:pt-40 overflow-hidden">
        <div className="absolute right-0 top-0 w-[400px] h-[400px] rounded-full bg-[#fceee5] blur-[120px] opacity-40 pointer-events-none translate-x-1/3" />
        <div className="max-w-[800px] mx-auto px-6 md:px-10">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 mb-8 font-sans text-xs text-[#a79f99]">
            <Link href="/" className="hover:text-[#665e57] transition-colors">Inicio</Link>
            <span>/</span>
            <Link href="/blog" className="hover:text-[#665e57] transition-colors">Blog</Link>
            <span>/</span>
            <span className="text-[#665e57] truncate max-w-[200px]">{post.title}</span>
          </div>

          {/* Tags */}
          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-5">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="font-sans text-[0.6rem] uppercase tracking-widest text-[#ee9c60] bg-[#fceee5] px-2.5 py-1 rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          <h1 className="font-serif text-[2.2rem] md:text-[3.2rem] lg:text-[4rem] leading-[1.1] text-[#0c1014] mb-6">
            {post.title}
          </h1>

          <div className="flex items-center gap-3 mb-10">
            <span className="font-sans text-sm text-[#665e57]">{post.author}</span>
            <span className="text-[#ebcda8]">·</span>
            <time className="font-sans text-sm text-[#a79f99]">
              {formatDate(post.published_at)}
            </time>
            {post.read_time > 0 && (
              <>
                <span className="text-[#ebcda8]">·</span>
                <span className="font-sans text-sm text-[#a79f99]">{post.read_time} min de lectura</span>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Cover image */}
      {post.cover_url && (
        <div className="max-w-[1000px] mx-auto px-6 md:px-10 mb-12 md:mb-16">
          <div className="relative aspect-[16/7] rounded-2xl overflow-hidden shadow-lg">
            <Image
              src={post.cover_url}
              alt={post.cover_alt ?? post.title}
              fill
              sizes="(max-width: 1000px) 100vw, 1000px"
              className="object-cover"
              priority
            />
          </div>
        </div>
      )}

      {/* Content + TOC */}
      <div className={`max-w-[1100px] mx-auto px-6 md:px-10 pb-20 md:pb-32 ${showToc ? "grid md:grid-cols-[1fr_220px] gap-12 items-start" : ""}`}>
        <article>
          {post.excerpt && (
            <p className="font-serif text-xl md:text-2xl text-[#665e57] italic leading-relaxed mb-10 pb-10 border-b border-[#ebcda8]/50">
              {post.excerpt}
            </p>
          )}

          <BlockRenderer blocks={post.blocks ?? []} />

          {/* Back */}
          <div className="mt-16 pt-10 border-t border-[#ebcda8]/50">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 font-sans text-sm text-[#665e57] hover:text-[#ee9c60] transition-colors"
            >
              <span>←</span> Volver al blog
            </Link>
          </div>
        </article>

        {/* TOC */}
        {showToc && (
          <aside className="hidden md:block">
            <div className="sticky top-28 bg-[#faf8f5] rounded-2xl border border-[#ebcda8]/40 p-5">
              <p className="font-sans text-[0.6rem] uppercase tracking-widest text-[#a79f99] mb-4">
                Contenidos
              </p>
              <nav className="space-y-2">
                {headings.map((h) => (
                  <a
                    key={h.id}
                    href={`#${h.id}`}
                    className={`block font-sans text-[0.78rem] text-[#665e57] hover:text-[#ee9c60] transition-colors leading-snug ${h.level === 3 ? "pl-3 text-[0.73rem]" : ""}`}
                  >
                    {h.text}
                  </a>
                ))}
              </nav>
            </div>
          </aside>
        )}
      </div>

      {/* Related posts */}
      {relatedPosts.length > 0 && (
        <section className="py-20 bg-[#faf8f5] border-t border-[#ebcda8]/30">
          <div className="max-w-[1400px] mx-auto px-6 md:px-10">
            <div className="flex items-center gap-3 mb-10">
              <div className="w-8 h-px bg-[#ee9c60]" />
              <span className="font-sans text-[0.7rem] uppercase tracking-[0.2em] text-[#ee9c60] font-medium">
                Seguir leyendo
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedPosts.map((p) => (
                <Link
                  key={p.id}
                  href={`/blog/${p.slug}`}
                  className="group flex flex-col bg-white rounded-2xl overflow-hidden border border-[#ebcda8]/40 shadow-sm hover:shadow-md transition-all duration-300"
                >
                  <div className="relative aspect-[16/9] bg-[#faf8f5] overflow-hidden">
                    {p.cover_url ? (
                      <Image
                        src={p.cover_url}
                        alt={p.cover_alt ?? p.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover group-hover:scale-[1.03] transition-transform duration-500"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-[#fceee5] to-[#f5ede2] flex items-center justify-center">
                        <span className="font-serif text-4xl text-[#ebcda8]">✦</span>
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <h3 className="font-serif text-base text-[#0c1014] leading-snug group-hover:text-[#ee9c60] transition-colors line-clamp-2">
                      {p.title}
                    </h3>
                    <div className="flex items-center gap-2 mt-2">
                      <p className="font-sans text-xs text-[#a79f99]">
                        {formatDate(p.published_at)}
                      </p>
                      {p.read_time > 0 && (
                        <>
                          <span className="text-[#ebcda8] text-xs">·</span>
                          <p className="font-sans text-xs text-[#a79f99]">{p.read_time} min</p>
                        </>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>

  );
}
