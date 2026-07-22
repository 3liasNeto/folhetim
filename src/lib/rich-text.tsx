import { Fragment, type ReactNode } from "react";

const RICH_TEXT_PATTERN = /\*\*(.+?)\*\*|\{red\}(.+?)\{\/red\}/g;

export function renderRichText(text: string): ReactNode {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  RICH_TEXT_PATTERN.lastIndex = 0;
  while ((match = RICH_TEXT_PATTERN.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(<Fragment key={key++}>{text.slice(lastIndex, match.index)}</Fragment>);
    }
    if (match[1] !== undefined) {
      nodes.push(<strong key={key++}>{match[1]}</strong>);
    } else if (match[2] !== undefined) {
      nodes.push(
        <span key={key++} className="font-medium text-red-600 dark:text-red-500">
          {match[2]}
        </span>,
      );
    }
    lastIndex = RICH_TEXT_PATTERN.lastIndex;
  }
  if (lastIndex < text.length) {
    nodes.push(<Fragment key={key++}>{text.slice(lastIndex)}</Fragment>);
  }
  return nodes;
}
