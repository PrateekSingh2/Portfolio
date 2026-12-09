import * as React from "react";

const BIO_TOKEN_REGEX = /(\*\*([^*]+)\*\*|`([^`]+)`)/g;

/**
 * Parses Admin-editable inline highlight markup:
 * - `**text**` -> primary-tinted impact pill
 * - `` `text` `` -> bold foreground keyword emphasis
 */
export function renderHighlightedBioText(text: string): React.ReactNode {
  if (!text) return null;

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  BIO_TOKEN_REGEX.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = BIO_TOKEN_REGEX.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    if (match[2] !== undefined) {
      nodes.push(
        <span
          key={`pill-${match.index}`}
          className="font-semibold text-primary bg-primary/[0.08] dark:bg-primary/[0.14] px-1 py-0.5 rounded"
        >
          {match[2]}
        </span>,
      );
    } else if (match[3] !== undefined) {
      nodes.push(
        <span
          key={`kw-${match.index}`}
          className="font-semibold text-foreground"
        >
          {match[3]}
        </span>,
      );
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes.length > 0 ? nodes : text;
}
