import { Link, useParams } from "wouter";
import { useGetBlog } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, BookOpen, Calendar, User } from "lucide-react";
import { format } from "date-fns";

export function BlogDetail() {
  const params = useParams<{ id: string }>();
  const { data: blog, isLoading, isError } = useGetBlog(parseInt(params.id));

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-3xl">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-3/4" />
          <div className="h-4 bg-muted rounded w-1/3" />
          <div className="h-64 bg-muted rounded-2xl" />
          <div className="space-y-2">
            {[1,2,3,4,5].map(i => <div key={i} className="h-4 bg-muted rounded" />)}
          </div>
        </div>
      </div>
    );
  }

  if (isError || !blog) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <BookOpen className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold mb-2">Article not found</h2>
        <Link href="/blogs">
          <Button variant="outline" className="mt-4 rounded-xl">Browse all articles</Button>
        </Link>
      </div>
    );
  }

  const paragraphs = blog.content.split("\n\n");

  return (
    <div className="container mx-auto px-4 py-10 max-w-3xl">
      <Link href="/blogs">
        <Button variant="ghost" className="mb-6 rounded-xl gap-2 -ml-2 text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4" /> Back to Blog
        </Button>
      </Link>

      {blog.coverImage && (
        <img
          src={blog.coverImage}
          alt={blog.title}
          className="w-full h-64 object-cover rounded-2xl mb-8"
        />
      )}

      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <Badge variant="secondary" className="capitalize">{blog.status}</Badge>
        {blog.authorName && (
          <span className="flex items-center gap-1 text-sm text-muted-foreground">
            <User className="w-3.5 h-3.5" /> {blog.authorName}
          </span>
        )}
        {blog.createdAt && (
          <span className="flex items-center gap-1 text-sm text-muted-foreground">
            <Calendar className="w-3.5 h-3.5" />
            {format(new Date(blog.createdAt), "MMMM d, yyyy")}
          </span>
        )}
      </div>

      <h1 className="text-3xl md:text-4xl font-bold font-display mb-6 leading-tight">{blog.title}</h1>

      <div className="prose prose-zinc max-w-none dark:prose-invert">
        {paragraphs.map((para, i) => {
          if (para.startsWith("**") && para.endsWith("**") && !para.slice(2, -2).includes("**")) {
            return <h3 key={i} className="text-xl font-bold mt-6 mb-2">{para.slice(2, -2)}</h3>;
          }
          if (para.startsWith("- ")) {
            const items = para.split("\n").map(l => l.replace(/^- /, ""));
            return (
              <ul key={i} className="list-disc pl-6 space-y-1 my-3">
                {items.map((item, j) => <li key={j} className="text-muted-foreground">{item}</li>)}
              </ul>
            );
          }
          // Bold inline **text**
          const parts = para.split(/\*\*(.+?)\*\*/g);
          return (
            <p key={i} className="text-muted-foreground leading-relaxed mb-4">
              {parts.map((part, j) => j % 2 === 1 ? <strong key={j} className="text-foreground">{part}</strong> : part)}
            </p>
          );
        })}
      </div>
    </div>
  );
}
