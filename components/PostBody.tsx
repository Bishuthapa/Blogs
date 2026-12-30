import Markdown from "react-markdown";
import remarkBreaks from "remark-breaks";
import remarkGfm from "remark-gfm";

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
        components={{ h1: "h2" }}
      >
        {content}
      </Markdown>
    </div>
  );
}
