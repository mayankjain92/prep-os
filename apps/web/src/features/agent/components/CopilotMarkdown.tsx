"use client";

import React, { useState } from "react";
import { Components } from "react-markdown";
import { Copy, Check, Code2 } from "lucide-react";

export function extractCodeText(node: React.ReactNode): string {
  if (typeof node === "string") return node;
  if (typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractCodeText).join("");
  if (React.isValidElement(node)) {
    const props = node.props as { children?: React.ReactNode };
    return extractCodeText(props.children);
  }
  return "";
}

export function formatMarkdownMath(text: string): string {
  if (!text) return "";
  const parts = text.split(/(```[\s\S]*?```|`[^`\n]*`)/g);
  return parts
    .map((part) => {
      if (part.startsWith("`")) return part;
      return part
        .replace(/\$\$([\s\S]+?)\$\$/g, (_, math) => " `" + math.trim() + "` ")
        .replace(/\$(?!\s)([^\$\n]+?)(?<!\s)\$/g, (_, math) => "`" + math.trim() + "`");
    })
    .join("");
}

export function CodeBlock({ children }: { children?: React.ReactNode }) {
  const [copied, setCopied] = useState(false);

  let language = "code";
  let rawCode = "";

  if (React.isValidElement(children)) {
    const childProps = children.props as {
      className?: string;
      children?: React.ReactNode;
    };
    const match = /language-(\w+)/.exec(childProps.className || "");
    if (match) {
      language = match[1];
    }
    rawCode = extractCodeText(childProps.children || "");
  } else {
    rawCode = extractCodeText(children);
  }

  const cleanedCode = rawCode.replace(/\n$/, "");

  const handleCopy = async () => {
    if (!cleanedCode) return;
    try {
      await navigator.clipboard.writeText(cleanedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard write may fail in restricted contexts
    }
  };

  return (
    <div className="my-2.5 rounded-xl border border-slate-700/60 dark:border-white/10 bg-[#0d1117] dark:bg-[#0c0c0e] shadow-xs overflow-hidden text-left min-w-0 max-w-full">
      <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900/90 dark:bg-white/[0.04] border-b border-slate-800 dark:border-white/[0.08] text-[11px] select-none">
        <div className="flex items-center gap-1.5 font-mono font-medium text-slate-300">
          <Code2 className="w-3.5 h-3.5 text-sky-400" />
          <span className="uppercase tracking-wider text-[10px] font-semibold text-slate-300">
            {language}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-white px-2 py-0.5 rounded-md hover:bg-white/10 transition-colors cursor-pointer"
          title="Copy code"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" />
              <span className="text-emerald-400 text-[10px] font-medium">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span className="text-[10px]">Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="overflow-x-auto p-3 font-mono text-[11.5px] leading-relaxed text-slate-100 dark:text-slate-200">
        <pre className="m-0 p-0 font-mono whitespace-pre selection:bg-sky-500/30">
          <code>{cleanedCode}</code>
        </pre>
      </div>
    </div>
  );
}

export const copilotMarkdownComponents: Components = {
  pre: CodeBlock,
  code: ({ className, children, ...props }) => {
    const isBlock =
      Boolean(className?.includes("language-")) ||
      (typeof children === "string" && children.includes("\n"));
    if (isBlock) {
      return (
        <code
          className="font-mono text-[11.5px] leading-relaxed text-slate-100 dark:text-slate-200"
          {...props}
        >
          {children}
        </code>
      );
    }
    return (
      <code
        className="bg-secondary border border-border px-1.5 py-0.5 rounded font-mono text-[11px] text-sky-600 dark:text-sky-400 font-medium"
        {...props}
      >
        {children}
      </code>
    );
  },
  h1: ({ children }) => (
    <h1 className="font-bold text-sm text-foreground my-1.5 border-b border-border pb-1">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="font-bold text-xs text-sky-500 dark:text-sky-400 mt-2 mb-1">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="font-semibold text-xs text-foreground mt-1.5 mb-0.5">
      {children}
    </h3>
  ),
  p: ({ children }) => (
    <p className="leading-relaxed mb-1.5 last:mb-0 text-foreground/90">
      {children}
    </p>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-foreground">
      {children}
    </strong>
  ),
  ul: ({ children }) => (
    <ul className="list-disc pl-4 space-y-1 my-1.5 text-foreground/90">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal pl-4 space-y-1 my-1.5 text-foreground/90">
      {children}
    </ol>
  ),
  li: ({ children }) => (
    <li className="leading-relaxed pl-0.5">{children}</li>
  ),
  hr: () => <hr className="my-2.5 border-border" />,
};
