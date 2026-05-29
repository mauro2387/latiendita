import { notFound } from "next/navigation";
import { getPostByIdAdmin } from "@/lib/actions/blog";
import BlogPostForm from "@/components/admin/BlogPostForm";

export const metadata = { title: "Editar post — Admin Blog" };

export default async function EditBlogPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = await getPostByIdAdmin(id);

  if (!post) notFound();

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-3xl text-[#0c1014]">Editar post</h1>
        <p className="font-sans text-sm text-[#a79f99] mt-1 truncate max-w-xl">
          {post.title}
        </p>
      </div>

      <div className="max-w-3xl bg-white rounded-2xl border border-[#ebcda8]/40 shadow-sm p-8">
        <BlogPostForm post={post} />
      </div>
    </div>
  );
}
