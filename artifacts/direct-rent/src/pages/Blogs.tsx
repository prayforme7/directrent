import { useState } from "react";
import { Link } from "wouter";
import { useListBlogs } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Search, Calendar, User, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";

export function Blogs() {
  const [search, setSearch] = useState("");
  const { data: blogs = [], isLoading } = useListBlogs();
  const { user } = useAuth();

  const filtered = blogs.filter(b =>
    b.title.toLowerCase().includes(search.toLowerCase()) ||
    (b.excerpt || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container mx-auto px-4 py-10 max-w-4xl">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display mb-1">Blog & Resources</h1>
          <p className="text-muted-foreground">Tips, guides, and news for tenants and landlords</p>
        </div>
        {user?.role === "admin" && (
          <Link href="/admin?tab=blogs">
            <Button className="rounded-xl font-semibold">Manage Blogs</Button>
          </Link>
        )}
      </div>

      <div className="relative mb-8">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search articles..."
          className="pl-11 rounded-xl h-12"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="grid gap-6">
          {[1,2,3].map(i => (
            <div key={i} className="h-40 rounded-2xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-border rounded-3xl">
          <BookOpen className="w-10 h-10 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">No articles found.</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {filtered.map((blog, i) => (
            <motion.div
              key={blog.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Link href={`/blogs/${blog.id}`}>
                <Card className="rounded-2xl shadow-sm border-border/50 cursor-pointer hover:shadow-md hover:border-primary/30 transition-all group">
                  <CardContent className="p-6 flex gap-6 items-start">
                    {blog.coverImage ? (
                      <img
                        src={blog.coverImage}
                        alt={blog.title}
                        className="w-24 h-24 rounded-xl object-cover shrink-0 hidden sm:block"
                      />
                    ) : (
                      <div className="w-24 h-24 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 hidden sm:block">
                        <BookOpen className="w-8 h-8 text-primary" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h2 className="text-xl font-bold font-display mb-2 group-hover:text-primary transition-colors line-clamp-2">
                        {blog.title}
                      </h2>
                      {blog.excerpt && (
                        <p className="text-muted-foreground text-sm mb-4 line-clamp-2">{blog.excerpt}</p>
                      )}
                      <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                        {blog.authorName && (
                          <span className="flex items-center gap-1">
                            <User className="w-3 h-3" /> {blog.authorName}
                          </span>
                        )}
                        {blog.createdAt && (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {format(new Date(blog.createdAt), "MMM d, yyyy")}
                          </span>
                        )}
                        {user?.role === "admin" && blog.status === "draft" && (
                          <Badge variant="secondary" className="text-xs">Draft</Badge>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0 group-hover:text-primary transition-colors self-center" />
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
