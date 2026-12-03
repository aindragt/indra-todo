"use client";

import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

interface MarkdownNotesProps {
  content: string;
}

const markdownComponents: Components = {
  p: ({ children }) => (
    <p className="my-1.5 whitespace-pre-line leading-relaxed first:mt-0 last:mb-0">
      {children}
    </p>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-slate-900 dark:text-slate-100">
      {children}
    </strong>
  ),
  em: ({ children }) => <em className="italic">{children}</em>,
  del: ({ children }) => (
    <del className="text-slate-400 line-through dark:text-slate-500">
      {children}
    </del>
  ),
  ul: ({ children, className }) => (
    <ul
      className={
        className?.includes("contains-task-list")
          ? "my-1.5 list-none space-y-1 pl-0.5 first:mt-0 last:mb-0"
          : "my-1.5 list-disc space-y-1 pl-5 first:mt-0 last:mb-0"
      }
    >
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="my-1.5 list-decimal space-y-1 pl-5 first:mt-0 last:mb-0">
      {children}
    </ol>
  ),
  li: ({ children }) => (
    <li className="leading-relaxed marker:text-slate-400 dark:marker:text-slate-500">
      {children}
    </li>
  ),
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      className="break-all font-medium text-indigo-600 underline decoration-indigo-400/70 underline-offset-2 transition-colors hover:text-indigo-700 hover:decoration-indigo-600 dark:text-indigo-400 dark:decoration-indigo-400/60 dark:hover:text-indigo-300"
    >
      {children}
    </a>
  ),
  pre: ({ children }) => (
    <pre className="my-2 overflow-x-auto rounded-lg border border-slate-200/80 bg-slate-100/90 p-2.5 font-mono text-xs leading-relaxed text-slate-800 first:mt-0 last:mb-0 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 [&_code]:border-0 [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-inherit">
      {children}
    </pre>
  ),
  code: ({ children }) => (
    <code className="rounded-md border border-slate-200/80 bg-slate-100 px-1.5 py-0.5 font-mono text-[0.85em] text-indigo-700 dark:border-slate-700/80 dark:bg-slate-800 dark:text-indigo-300">
      {children}
    </code>
  ),
  blockquote: ({ children }) => (
    <blockquote className="my-2 rounded-r-lg border-l-2 border-indigo-400/75 bg-slate-50/90 py-1 pr-2.5 pl-3 text-slate-600 italic first:mt-0 last:mb-0 dark:border-indigo-500/60 dark:bg-slate-900/70 dark:text-slate-400">
      {children}
    </blockquote>
  ),
  h1: ({ children }) => (
    <h3 className="mt-2.5 mb-1 text-sm font-bold text-slate-900 first:mt-0 dark:text-slate-100">
      {children}
    </h3>
  ),
  h2: ({ children }) => (
    <h4 className="mt-2.5 mb-1 text-sm font-semibold text-slate-900 first:mt-0 dark:text-slate-100">
      {children}
    </h4>
  ),
  h3: ({ children }) => (
    <h5 className="mt-2 mb-1 text-xs font-semibold tracking-wide text-slate-800 uppercase first:mt-0 dark:text-slate-200">
      {children}
    </h5>
  ),
  hr: () => <hr className="my-2.5 border-slate-200 dark:border-slate-800" />,
  input: ({ type, checked }) => {
    if (type === "checkbox") {
      return (
        <input
          type="checkbox"
          checked={Boolean(checked)}
          readOnly
          tabIndex={-1}
          aria-hidden="true"
          className="mr-1.5 h-3.5 w-3.5 translate-y-[1px] rounded accent-indigo-600 dark:accent-indigo-400"
        />
      );
    }
    return null;
  },
};

export function MarkdownNotes({ content }: MarkdownNotesProps) {
  return (
    <div className="break-words text-sm text-slate-700 dark:text-slate-300">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={markdownComponents}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

