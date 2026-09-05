import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Loader2, ArrowLeft, Calendar, User } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import BlogCarousel from "@/components/BlogCarousel";
import Breadcrumbs from "@/components/Breadcrumbs";
import { useMetaTags } from "@/hooks/useMetaTags";
import { blogPostingSchema, breadcrumbSchema } from "@/lib/seoData";
import { renderRich } from "@/lib/contentRegistry";

function youtubeId(url) {
  const m = String(url || "").match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  return m ? m[1] : null;
}

export default function BlogPostDetail() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const p = await base44.entities.BlogPost.get(id);
        setPost(p);
      } catch (e) {}
      setLoading(false);
    })();
  }, [id]);

  const canonical = post ? window.location.origin + "/blog/" + post.id : undefined;
  useMetaTags({
    title: post ? `${post.title} | DEGCA Blog` : "DEGCA Blog — Stories from Ghana",
    description: post
      ? (post.excerpt || String(post.body || "").slice(0, 160))
      : "Read stories of hope, sponsorship, and impact from the David E. Gregory Christian Academy in Ghana.",
    image: post?.image_url,
    canonical,
    jsonLd: post
      ? [
          blogPostingSchema(post, canonical),
          breadcrumbSchema([
            { name: "Home", url: window.location.origin + "/" },
            { name: "Blog", url: window.location.origin + "/blog" },
            { name: post.title, url: canonical },
          ]),
        ]
      : undefined,
  });

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-background pt-24">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen grid place-items-center bg-background pt-24 text-center px-6">
        <div>
          <h1 className="font-heading text-3xl mb-3">Post not found</h1>
          <p className="text-muted-foreground mb-6">This story may have been removed.</p>
          <Link to="/blog" className="btn-warm">Back to blog</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background min-h-screen">
      <article className="pt-28 pb-32">
        <div className="max-w-3xl mx-auto px-5 sm:px-8">
          <Breadcrumbs items={[{ name: "Home", to: "/" }, { name: "Blog", to: "/blog" }, { name: post.title, to: `/blog/${post.id}` }]} />
          <Link to="/blog" className="inline-flex items-center gap-2 text-muted-foreground hover:text-accent transition-colors mb-8 text-sm font-600 mt-3 inline-flex">
            <ArrowLeft className="w-4 h-4" /> Back to blog
          </Link>

          {post.category && <span className="inline-block text-xs font-700 uppercase tracking-wider text-accent mb-3">{post.category}</span>}
          <h1 className="font-heading text-3xl sm:text-5xl font-400 leading-tight mb-5 text-balance">{post.title}</h1>

          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-8">
            {post.author && <span className="inline-flex items-center gap-1.5"><User className="w-4 h-4" /> {post.author}</span>}
            {post.posted_date && <span className="inline-flex items-center gap-1.5"><Calendar className="w-4 h-4" /> {new Date(post.posted_date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</span>}
          </div>

          {post.video_url ? (
            <div className="rounded-[1.5rem] overflow-hidden mb-10 aspect-[16/9] bg-secondary">
              {youtubeId(post.video_url) ? (
                <iframe
                  src={`https://www.youtube.com/embed/${youtubeId(post.video_url)}`}
                  title={post.title}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video src={post.video_url} poster={post.image_url || undefined} controls className="w-full h-full object-cover" />
              )}
            </div>
          ) : post.gallery_images?.length ? (
            <BlogCarousel images={post.gallery_images} alt={post.title} />
          ) : post.image_url ? (
            <div className="rounded-[1.5rem] overflow-hidden mb-10 aspect-[16/9] bg-secondary">
              <Image src={post.image_url} alt={post.title} fittingType="fill" className="w-full h-full object-cover" />
            </div>
          ) : null}

          <div className="prose prose-lg max-w-none text-foreground/85 text-lg leading-relaxed space-y-5">
            {String(post.body).split("\n\n").map((para, i) => (
              <p key={i}>{renderRich(para)}</p>
            ))}
          </div>
        </div>
      </article>
    </div>
  );
}