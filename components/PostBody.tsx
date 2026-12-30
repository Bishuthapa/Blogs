import Markdown from "react-markdown";
import remarkBreaks from "remark-breaks";
import remarkGfm from "remark-gfm";

/**
 * Pictures load straight from the address the author wrote. Only https is allowed: other
 * addresses would show security warnings or reach into the visitor's own network.
 */
function Picture({ src, alt = "", title }: React.ComponentProps<"img">) {
  if (typeof src !== "string" || !/^https:\/\//i.test(src)) return <>{alt}</>;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- sizes are unknown and uploads are already small
    <img src={src} alt={alt} title={title} loading="lazy" decoding="async" referrerPolicy="no-referrer" />
  );
}

/**
 * Renders post content. Raw HTML in posts is shown as text, never executed.
 * remark-breaks keeps single line breaks, which older plain-text posts rely on.
 */
export default function PostBody({ content }: { content: string }) {
  return (
    <div className="post-body">
      <Markdown
        remarkPlugins={[remarkGfm, remarkBreaks]}
        // The post title is the page's only h1.
        components={{ h1: "h2", img: Picture }}
      >
        {content}
      </Markdown>
    </div>
  );
}
