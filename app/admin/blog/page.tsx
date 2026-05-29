import Link from "next/link";
import { getAllPostsAdmin, toggleBlogPostPublished, deleteBlogPost } from "@/lib/actions/blog";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import ConfirmDeleteForm from "@/components/admin/ConfirmDeleteForm";

export const metadata = { title: "Blog — Admin" };

async function toggleAction(formData: FormData) {
  "use server";
  const id = formData.get("id") as string;
  const current = formData.get("current") === "true";
  await toggleBlogPostPublished(id, current);
}

async function deleteAction(formData: FormData) {
  "use server";
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const id = formData.get("id") as string;
  await deleteBlogPost(id);
}

function formatDate(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("es-UY", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default async function AdminBlogPage() {
  const posts = await getAllPostsAdmin();

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-3xl text-[#0c1014]">Blog</h1>
          <p className="font-sans text-sm text-[#a79f99] mt-1">
            {posts.length} artículo{posts.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Link
          href="/admin/blog/nuevo"
          className="bg-[#ee9c60] hover:bg-[#e08a4a] text-white font-sans text-sm px-5 py-2.5 rounded-xl transition-colors shadow-sm"
        >
          + Nuevo post
        </Link>
      </div>

      {/* Table */}
      {posts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#ebcda8]/40 shadow-sm py-16 text-center">
          <p className="font-serif text-2xl text-[#0c1014] mb-2">Sin artículos todavía</p>
          <p className="font-sans text-sm text-[#a79f99]">
            Creá el primer post del blog.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#ebcda8]/40 shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[#ebcda8]/40 bg-[#faf8f5]">
                <th className="font-sans text-[0.65rem] uppercase tracking-widest text-[#a79f99] px-6 py-3.5">
                  Título
                </th>
                <th className="font-sans text-[0.65rem] uppercase tracking-widest text-[#a79f99] px-4 py-3.5 hidden md:table-cell">
                  Tags
                </th>
                <th className="font-sans text-[0.65rem] uppercase tracking-widest text-[#a79f99] px-4 py-3.5 hidden lg:table-cell">
                  Publicado
                </th>
                <th className="font-sans text-[0.65rem] uppercase tracking-widest text-[#a79f99] px-4 py-3.5">
                  Estado
                </th>
                <th className="font-sans text-[0.65rem] uppercase tracking-widest text-[#a79f99] px-6 py-3.5 text-right">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ebcda8]/30">
              {posts.map((post) => (
                <tr key={post.id} className="hover:bg-[#faf8f5]/60 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-sans text-sm font-medium text-[#0c1014] line-clamp-1">
                      {post.title}
                    </p>
                    <p className="font-sans text-xs text-[#a79f99] mt-0.5">{post.slug}</p>
                  </td>
                  <td className="px-4 py-4 hidden md:table-cell">
                    <div className="flex flex-wrap gap-1">
                      {(post.tags ?? []).slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="font-sans text-[0.6rem] uppercase tracking-widest text-[#ee9c60] bg-[#fceee5] px-2 py-0.5 rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-4 hidden lg:table-cell">
                    <span className="font-sans text-sm text-[#665e57]">
                      {formatDate(post.published_at)}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <form action={toggleAction}>
                      <input type="hidden" name="id" value={post.id} />
                      <input
                        type="hidden"
                        name="current"
                        value={String(post.is_published)}
                      />
                      <button
                        type="submit"
                        className={`font-sans text-xs px-3 py-1 rounded-full transition-colors ${
                          post.is_published
                            ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "bg-[#faf8f5] text-[#a79f99] hover:bg-[#ebcda8]/30"
                        }`}
                      >
                        {post.is_published ? "Publicado" : "Borrador"}
                      </button>
                    </form>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-3">
                      {post.is_published && (
                        <Link
                          href={`/blog/${post.slug}`}
                          target="_blank"
                          className="font-sans text-xs text-[#a79f99] hover:text-[#ee9c60] transition-colors"
                        >
                          Ver
                        </Link>
                      )}
                      <Link
                        href={`/admin/blog/${post.id}`}
                        className="font-sans text-xs text-[#665e57] hover:text-[#0c1014] transition-colors"
                      >
                        Editar
                      </Link>
                      <ConfirmDeleteForm
                        action={deleteAction}
                        confirmMessage={`¿Eliminar "${post.title}"?`}
                        hiddenFields={{ id: post.id }}
                        buttonClassName="font-sans text-xs text-red-400 hover:text-red-600 transition-colors disabled:opacity-50"
                      >
                        Eliminar
                      </ConfirmDeleteForm>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
