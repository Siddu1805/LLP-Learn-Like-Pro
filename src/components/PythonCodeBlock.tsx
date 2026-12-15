import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface PythonCodeBlockProps {
  code: string;
  title?: string;
  onCopy?: () => void;
}

const PY_KEYWORDS = new Set([
  'False',
  'None',
  'True',
  'and',
  'as',
  'assert',
  'async',
  'await',
  'break',
  'class',
  'continue',
  'def',
  'del',
  'elif',
  'else',
  'except',
  'finally',
  'for',
  'from',
  'global',
  'if',
  'import',
  'in',
  'is',
  'lambda',
  'nonlocal',
  'not',
  'or',
  'pass',
  'raise',
  'return',
  'try',
  'while',
  'with',
  'yield',
]);

const PY_BUILTINS = new Set([
  'abs',
  'all',
  'any',
  'bool',
  'dict',
  'enumerate',
  'float',
  'int',
  'len',
  'list',
  'map',
  'max',
  'min',
  'print',
  'range',
  'reversed',
  'set',
  'sorted',
  'str',
  'sum',
  'tuple',
  'zip',
]);

type TokenKind = 'comment' | 'string' | 'keyword' | 'builtin' | 'number' | 'plain';

function tokenizePythonLine(line: string): { kind: TokenKind; text: string }[] {
  const tokens: { kind: TokenKind; text: string }[] = [];
  let i = 0;

  while (i < line.length) {
    const ch = line[i];

    // Comments (# ...)
    if (ch === '#') {
      tokens.push({ kind: 'comment', text: line.slice(i) });
      break;
    }

    // String literals ('...' or "...")
    if (ch === '"' || ch === "'") {
      const quote = ch;
      let j = i + 1;
      while (j < line.length) {
        if (line[j] === '\\') {
          j += 2;
          continue;
        }
        if (line[j] === quote) {
          j += 1;
          break;
        }
        j += 1;
      }
      tokens.push({ kind: 'string', text: line.slice(i, j) });
      i = j;
      continue;
    }

    // Identifiers / keywords
    if (/[A-Za-z_]/.test(ch)) {
      let j = i + 1;
      while (j < line.length && /[A-Za-z0-9_]/.test(line[j])) j += 1;
      const word = line.slice(i, j);
      if (PY_KEYWORDS.has(word)) {
        tokens.push({ kind: 'keyword', text: word });
      } else if (PY_BUILTINS.has(word)) {
        tokens.push({ kind: 'builtin', text: word });
      } else {
        tokens.push({ kind: 'plain', text: word });
      }
      i = j;
      continue;
    }

    // Numbers
    if (/[0-9]/.test(ch)) {
      let j = i + 1;
      while (j < line.length && /[0-9._]/.test(line[j])) j += 1;
      tokens.push({ kind: 'number', text: line.slice(i, j) });
      i = j;
      continue;
    }

    // Everything else (operators, spaces, punctuation)
    let j = i + 1;
    while (j < line.length && !/[#"'\w]/.test(line[j])) {
      j += 1;
    }
    tokens.push({ kind: 'plain', text: line.slice(i, j) });
    i = j;
  }

  return tokens;
}

const TOKEN_CLASSES: Record<TokenKind, string> = {
  comment: 'text-[#A5B49A] italic',
  string: 'text-[#E7B089]',
  keyword: 'text-[#89CDB8] font-semibold',
  builtin: 'text-[#DFCC8E]',
  number: 'text-[#E69A7B]',
  plain: 'text-[#F5F2E9]',
};

export const PythonCodeBlock: React.FC<PythonCodeBlockProps> = ({
  code,
  title = 'solution.py',
  onCopy,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      onCopy?.();
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = code;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      onCopy?.();
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const lines = code.replace(/\r\n/g, '\n').split('\n');

  return (
    <div className="border border-[#203C32] bg-[#182E26] text-[#F5F2E9]">
      <div className="px-4 py-2.5 bg-[#12241D] border-b border-[#A5B49A]/20 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 font-mono-tabular text-xs">
          <span className="px-2 py-0.5 bg-[#BC7356] text-[#F5F2E9] text-[10px] font-semibold uppercase tracking-wider">
            Python 3
          </span>
          <span className="text-[#E7E1D5]/80">{title}</span>
        </div>

        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#203C32] hover:bg-[#2B4E41] border border-[#A5B49A]/35 text-[11px] font-semibold uppercase tracking-wider text-[#F5F2E9] transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#A5B49A]" />
              Copied
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              Copy Code
            </>
          )}
        </button>
      </div>

      <div className="overflow-x-auto p-4 font-mono-tabular text-xs sm:text-[13px] leading-6">
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, idx) => (
              <tr key={idx}>
                <td className="select-none pr-4 text-right text-[#A5B49A]/45 align-top w-8">
                  {idx + 1}
                </td>
                <td className="whitespace-pre">
                  {line.length === 0 ? (
                    ' '
                  ) : (
                    tokenizePythonLine(line).map((tok, tIdx) => (
                      <span key={tIdx} className={TOKEN_CLASSES[tok.kind]}>
                        {tok.text}
                      </span>
                    ))
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
