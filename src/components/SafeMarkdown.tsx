import React from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import type { ComponentProps } from 'react';
import { parseYouTubeEmbedUrl } from '../utils/youtube';

type ReactMarkdownProps = ComponentProps<typeof ReactMarkdown>;

const SAFE_MARKDOWN_SCHEMA = {
  ...defaultSchema,
  tagNames: [...(defaultSchema.tagNames || []), 'mark', 'u', 's', 'figure', 'figcaption'],
  attributes: {
    ...(defaultSchema.attributes || {}),
    '*': [...((defaultSchema.attributes || {})['*'] || []), 'className'],
  },
};

export function SafeMarkdown(props: ReactMarkdownProps) {
  const incomingPlugins = Array.isArray(props.rehypePlugins) ? props.rehypePlugins : [];
  const safeRehypePlugins = [...incomingPlugins, [rehypeSanitize, SAFE_MARKDOWN_SCHEMA]] as any;

  return (
    <ReactMarkdown
      {...props}
      rehypePlugins={safeRehypePlugins}
      components={{
        p: ({ node, children, ...rest }) => {
          return <div {...rest}>{children}</div>;
        },
        a: ({ href, children, ...rest }) => {
          const isYouTube = href && (href.includes('youtube.com/watch') || href.includes('youtu.be/') || href.includes('youtube.com/shorts') || href.includes('youtube.com/embed/'));
          if (isYouTube) {
            const embed = parseYouTubeEmbedUrl(href);
            if (embed) {
              return (
                <div className="my-3 block">
                  <div className="relative aspect-video w-full min-h-[230px] sm:min-h-[320px] rounded-2xl overflow-hidden border border-slate-200 bg-black shadow-md">
                    <iframe
                      src={`${embed}${embed.includes('?') ? '&' : '?'}controls=1&fs=1&rel=0&playsinline=1&modestbranding=0&iv_load_policy=3`}
                      title="Embedded YouTube Video"
                      className="absolute top-0 left-0 w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                    />
                  </div>
                  <a href={href} target="_blank" rel="noopener noreferrer" className="text-xs text-red-600 hover:underline font-bold mt-1 inline-flex items-center gap-1">
                    ▶ {children || href}
                  </a>
                </div>
              );
            }
          }
          return <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>{children}</a>;
        },
        ...props.components,
      }}
    />
  );
}
