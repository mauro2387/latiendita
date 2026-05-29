import BlogPostForm from "@/components/admin/BlogPostForm";

export const metadata = { title: "Nuevo post — Admin Blog" };

export default function NuevoBlogPostPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-3xl text-[#0c1014]">Nuevo post</h1>
        <p className="font-sans text-sm text-[#a79f99] mt-1">
          Completá los campos para crear un nuevo artículo en el blog.
        </p>
      </div>

      <div className="max-w-3xl bg-white rounded-2xl border border-[#ebcda8]/40 shadow-sm p-8">
        <BlogPostForm />
      </div>
    </div>
  );
}
