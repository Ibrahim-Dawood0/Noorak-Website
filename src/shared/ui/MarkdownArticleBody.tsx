import Link from "next/link";
import { Fragment } from "react";
import { RubElHizbMark } from "./GeometricMotifs";

export interface MarkdownHeading {
  id: string;
  level: 2 | 3;
  text: string;
}

export function extractMarkdownHeadings(markdown: string): MarkdownHeading[] {
  const headings: MarkdownHeading[] = [];
  const lines = markdown.split(/\r?\n/);
  let count = 0;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (trimmed.startsWith("### ")) {
      count += 1;
      headings.push({
        id: `sec-${count}`,
        level: 3,
        text: trimmed.slice(4).trim(),
      });
    } else if (trimmed.startsWith("## ")) {
      count += 1;
      headings.push({
        id: `sec-${count}`,
        level: 2,
        text: trimmed.slice(3).trim(),
      });
    }
  }
  return headings;
}

function isSafeLinkHref(raw: string): boolean {
  return (
    raw.startsWith("/") ||
    raw.startsWith("#") ||
    raw.startsWith("https://")
  );
}

/**
 * Safely renders inline Markdown tokens (**bold**, `code`, [label](href)) without HTML injection.
 */
function renderInlineTokens(text: string): React.ReactNode[] {
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  const parts = text.split(pattern);

  return parts.map((part, idx) => {
    if (!part) return null;

    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-[#FBF7EE]">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={idx}
          dir="ltr"
          className="font-latin mx-0.5 rounded-sm border border-[#D8B467]/25 bg-[#07100D] px-1.5 py-0.5 text-[0.85em] font-semibold text-[#E5C67E]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (linkMatch) {
      const label = linkMatch[1];
      const href = linkMatch[2].trim();
      if (!isSafeLinkHref(href)) {
        return <Fragment key={idx}>{label}</Fragment>;
      }
      if (href.startsWith("/") || href.startsWith("#")) {
        return (
          <Link
            key={idx}
            href={href}
            className="font-semibold text-[#6EE7B7] underline decoration-[#2A8772]/60 underline-offset-4 transition-colors hover:text-[#F5DFA4] hover:decoration-[#D8B467]"
          >
            {label}
          </Link>
        );
      }
      return (
        <a
          key={idx}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[#6EE7B7] underline decoration-[#2A8772]/60 underline-offset-4 transition-colors hover:text-[#F5DFA4]"
        >
          {label}
        </a>
      );
    }

    return <Fragment key={idx}>{part}</Fragment>;
  });
}

type Block =
  | { type: "heading"; id: string; level: 2 | 3; text: string }
  | { type: "paragraph"; text: string }
  | { type: "quote"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] };

function parseMarkdownBlocks(markdown: string): Block[] {
  const lines = markdown.split(/\r?\n/);
  const blocks: Block[] = [];
  let headingCount = 0;
  let i = 0;

  while (i < lines.length) {
    const trimmed = lines[i].trim();
    if (!trimmed) {
      i += 1;
      continue;
    }

    if (trimmed.startsWith("### ")) {
      headingCount += 1;
      blocks.push({
        type: "heading",
        id: `sec-${headingCount}`,
        level: 3,
        text: trimmed.slice(4).trim(),
      });
      i += 1;
      continue;
    }

    if (trimmed.startsWith("## ")) {
      headingCount += 1;
      blocks.push({
        type: "heading",
        id: `sec-${headingCount}`,
        level: 2,
        text: trimmed.slice(3).trim(),
      });
      i += 1;
      continue;
    }

    if (trimmed.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        quoteLines.push(lines[i].trim().slice(2).trim());
        i += 1;
      }
      blocks.push({ type: "quote", text: quoteLines.join(" ") });
      continue;
    }

    if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      const items: string[] = [];
      while (
        i < lines.length &&
        (lines[i].trim().startsWith("- ") || lines[i].trim().startsWith("* "))
      ) {
        items.push(lines[i].trim().slice(2).trim());
        i += 1;
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, "").trim());
        i += 1;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].trim().startsWith("## ") &&
      !lines[i].trim().startsWith("### ") &&
      !lines[i].trim().startsWith("> ") &&
      !lines[i].trim().startsWith("- ") &&
      !lines[i].trim().startsWith("* ") &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: "paragraph", text: paraLines.join(" ") });
    }
  }

  return blocks;
}

export function MarkdownArticleBody({ markdown }: { markdown: string }) {
  const blocks = parseMarkdownBlocks(markdown);

  return (
    <div className="space-y-6">
      {blocks.map((block, idx) => {
        if (block.type === "heading") {
          if (block.level === 2) {
            return (
              <h2
                key={idx}
                id={block.id}
                className="font-sacred scroll-mt-28 border-b border-[#D8B467]/18 pt-4 pb-2.5 text-2xl font-bold leading-snug text-[#F7F1E3] sm:text-3xl"
              >
                {renderInlineTokens(block.text)}
              </h2>
            );
          }
          return (
            <h3
              key={idx}
              id={block.id}
              className="font-sacred scroll-mt-28 pt-2 text-xl font-bold text-[#F5DFA4]"
            >
              {renderInlineTokens(block.text)}
            </h3>
          );
        }

        if (block.type === "quote") {
          return (
            <blockquote
              key={idx}
              className="rounded-xl border border-[#D8B467]/30 border-s-4 border-s-[#D8B467] bg-[#0B1713] px-5 py-4 text-sm leading-relaxed text-[#E5ECE8]"
            >
              {renderInlineTokens(block.text)}
            </blockquote>
          );
        }

        if (block.type === "ul") {
          return (
            <ul key={idx} className="space-y-3">
              {block.items.map((item, itemIdx) => (
                <li
                  key={itemIdx}
                  className="flex items-start gap-3 text-sm leading-relaxed text-[#C7D3CD] sm:text-base"
                >
                  <RubElHizbMark className="mt-2 h-2.5 w-2.5 shrink-0 text-[#D8B467]" />
                  <span>{renderInlineTokens(item)}</span>
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === "ol") {
          return (
            <ol key={idx} className="space-y-3">
              {block.items.map((item, itemIdx) => (
                <li
                  key={itemIdx}
                  className="flex items-start gap-3 text-sm leading-relaxed text-[#C7D3CD] sm:text-base"
                >
                  <span className="font-latin mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-sm border border-[#D8B467]/35 bg-[#08120F] text-xs font-extrabold text-[#F5DFA4]">
                    {itemIdx + 1}
                  </span>
                  <span>{renderInlineTokens(item)}</span>
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p
            key={idx}
            className="text-sm leading-[1.9] text-[#C7D3CD] sm:text-base"
          >
            {renderInlineTokens(block.text)}
          </p>
        );
      })}
    </div>
  );
}
