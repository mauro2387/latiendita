import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getPublishedPosts } from "@/lib/actions/blog";

export const metadata: Metadata = {
  title: "Blog — La Tiendita",
  description:
    "Consejos de aromaterapia, cosmética natural y cuidado artesanal. Ideas, rituales y novedades de La Tiendita.",
};

export const revalidate = 60;

function formatDate(iso: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("es-UY", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default async function BlogPage() {
  const posts = await getPublishedPosts(24);

  return (
    <>
      {/* Hero */}
      <section className="relative pt-36 pb-16 md:pt-44 md:pb-20 overflow-hidden">
        <div className="absolute left-0 top-0 w-[500px] h-[500px] rounded-full bg-[#fceee5] blur-[140px] opacity-40 pointer-events-none -translate-x-1/3" />
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-px bg-[#ee9c60]" />
            <span className="font-sans text-[0.7rem] uppercase tracking-[0.2em] text-[#ee9c60] font-medium">
              Blog
            </span>
          </div>
          <h1 className="font-serif text-[2.8rem] md:text-[4.5rem] lg:text-[5.5rem] leading-[1.05] text-[#0c1014] max-w-3xl">
            Ideas,{" "}
            <span className="italic font-light text-[#665e57]">rituales</span>
            <br />y novedades
          </h1>
        </div>
      </section>

      {/* Posts grid */}
      <section className="pb-32">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          {posts.length === 0 ? (
            <div className="py-24 text-center">
              <p className="font-sans text-[#a79f99] text-base">
                Próximamente publicaremos nuestros primeros artículos.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
              {posts.map((post, i) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="group flex flex-col bg-white rounded-2xl overflow-hidden border border-[#ebcda8]/40 shadow-sm hover:shadow-md transition-all duration-300"
                >
                  {/* Cover */}
                  <div className="relative aspect-[16/9] bg-[#faf8f5] overflow-hidden">
                    {post.cover_url ? (
                      <Image
                        src={post.cover_url}
                        alt={post.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover group-hover:scale-[1.03] transition-transform duration-500"
                        priority={i < 3}
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-[#fceee5] to-[#f5ede2] flex items-center justify-center">
                        <span className="font-serif text-4xl text-[#ebcda8]">✦</span>
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex flex-col flex-1 p-6">
                    {/* Tags */}
                    {post.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {post.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="font-sans text-[0.6rem] uppercase tracking-widest text-[#ee9c60] bg-[#fceee5] px-2 py-0.5 rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <h2 className="font-serif text-xl text-[#0c1014] leading-snug mb-3 group-hover:text-[#ee9c60] transition-colors duration-300 line-clamp-2">
                      {post.title}
                    </h2>

                    {post.excerpt && (
                      <p className="font-sans text-sm text-[#665e57] leading-relaxed line-clamp-3 flex-1">
                        {post.excerpt}
                      </p>
                    )}

                    <div className="flex items-center justify-between mt-5 pt-4 border-t border-[#ebcda8]/40">
                      <span className="font-sans text-xs text-[#a79f99]">
                        {post.author}
                      </span>
                      <span className="font-sans text-xs text-[#a79f99]">
                        {formatDate(post.published_at)}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
