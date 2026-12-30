import type { ClassAttributes, HTMLAttributes } from 'react';
import type { Components, ExtraProps } from 'react-markdown';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import copy from 'copy-to-clipboard';
import { Button } from '@fluentui/react-components';
import { CopyRegular, CheckmarkRegular } from '@fluentui/react-icons';
import { memo, useState, useMemo } from 'react';
import { CitationMarker } from '../chat/CitationMarker';
import { parseContentWithCitations } from '../../utils/citationParser';
import type { IAnnotation } from '../../types/chat';
import styles from './Markdown.module.css';
import { InteractiveReport } from '../chat/InteractiveReport';
import type { InteractiveReportData } from '../chat/InteractiveReport';

interface MarkdownProps {
  content: string;
  /** Annotations for inline citation rendering */
  annotations?: IAnnotation[];
  /** Callback when a citation marker is clicked */
  onCitationClick?: (index: number, annotation?: IAnnotation) => void;
  /** Callback to download a file by ID (for sandbox: links) */
  onDownloadFile?: (fileId: string, fileName: string, containerId?: string) => void;
}

interface CodeBlockProps
  extends ClassAttributes<HTMLElement>,
    HTMLAttributes<HTMLElement>,
    ExtraProps {
  inline?: boolean;
}

// Custom paragraph component - render inline for chat messages
const Paragraph: Components['p'] = ({ children }) => {
  return <span className={styles.paragraph}>{children} </span>;
};

// Enhanced code block with syntax highlighting and copy button
const CodeBlock = memo<CodeBlockProps>(
  ({ inline, className, children, ...props }) => {
    const match = /language-(\w+)/.exec(className ?? '');
    const [copied, setCopied] = useState(false);

    if (inline || !match) {
      return (
        <code {...props} className={styles.inlineCode}>
          {children}
        </code>
      );
    }

    const language = match[1];
    const content = String(children)
      .replace(/\n$/, '')
      .replaceAll('&nbsp;', '');

    const handleCopy = () => {
      copy(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    };

    return (
      <div className={styles.codeBlock}>
        <div className={styles.codeHeader}>
          <span className={styles.codeLanguage}>{language}</span>
          <Button
            appearance="subtle"
            icon={copied ? <CheckmarkRegular /> : <CopyRegular />}
            size="small"
            onClick={handleCopy}
            className={`${styles.copyButton} ${copied ? styles.copyButtonCopied : ''}`}
            aria-label={copied ? 'Copied' : 'Copy code'}
          >
            {copied ? 'Copied!' : 'Copy'}
          </Button>
        </div>
        <SyntaxHighlighter
          language={language}
          style={vscDarkPlus}
          showLineNumbers={true}
          wrapLines={true}
          wrapLongLines={true}
          customStyle={{
            margin: 0,
            borderBottomLeftRadius: '6px',
            borderBottomRightRadius: '6px',
            fontSize: '0.9em',
            maxWidth: '100%',
            overflowX: 'auto',
          }}
          codeTagProps={{
            style: {
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              overflowWrap: 'break-word',
            }
          }}
          PreTag="div"
        >
          {content}
        </SyntaxHighlighter>
      </div>
    );
  }
);

CodeBlock.displayName = 'CodeBlock';

// Default link component (no download capability)
const Link: Components['a'] = ({ href, children }) => {
  if (!href || href.startsWith('sandbox:')) {
    return <span className={styles.link}>{children}</span>;
  }
  return (
    <a href={href} className={styles.link} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
};

// Default image component
const Image: Components['img'] = ({ src, alt }) => {
  if (!src || src.startsWith('sandbox:')) {
    return null;
  }
  return <img src={src} alt={alt ?? ''} className={styles.image} />;
};

/** Find an annotation whose label matches the filename in a sandbox: URL */
function findAnnotationByFilename(sandboxUrl: string, annotationMap: Map<string, IAnnotation>): IAnnotation | undefined {
  const filename = sandboxUrl.split('/').pop()?.toLowerCase();
  return filename ? annotationMap.get(filename) : undefined;
}

/** Create Link/Image components that trigger file downloads for sandbox: URLs */
function createDownloadableComponents(
  annotations?: IAnnotation[],
  onDownloadFile?: (fileId: string, fileName: string, containerId?: string) => void,
) {
  // Pre-compute filename → annotation map for O(1) lookups
  const annotationMap = new Map<string, IAnnotation>();
  if (annotations) {
    for (const a of annotations) {
      if ((a.type === 'container_file_citation' || a.type === 'file_path') && a.fileId && a.label) {
        annotationMap.set(a.label.toLowerCase(), a);
      }
    }
  }

  const DownloadLink: Components['a'] = ({ href, children }) => {
    if (!href || href.startsWith('sandbox:')) {
      const match = href ? findAnnotationByFilename(href, annotationMap) : undefined;
      if (match?.fileId && onDownloadFile) {
        return (
          <a
            href="#"
            className={styles.link}
            aria-label={`Download ${match.label}`}
            onClick={(e) => { e.preventDefault(); onDownloadFile(match.fileId!, match.label, match.containerId); }}
          >
            {children}
          </a>
        );
      }
      return <span className={styles.link}>{children}</span>;
    }
    return (
      <a href={href} className={styles.link} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  };

  const DownloadImage: Components['img'] = ({ src, alt }) => {
    if (!src || src.startsWith('sandbox:')) {
      return null;
    }
    return <img src={src} alt={alt ?? ''} className={styles.image} />;
  };

  return { a: DownloadLink, img: DownloadImage };
}

// Custom list components
const UnorderedList: Components['ul'] = ({ children }) => {
  return <ul className={styles.list}>{children}</ul>;
};

const OrderedList: Components['ol'] = ({ children }) => {
  return <ol className={styles.list}>{children}</ol>;
};

const ListItem: Components['li'] = ({ children }) => {
  return <li className={styles.listItem}>{children}</li>;
};

// Custom heading components
const Heading: Components['h1'] = ({ children, ...props }) => {
  return <h1 className={styles.heading1} {...props}>{children}</h1>;
};

const Heading2: Components['h2'] = ({ children, ...props }) => {
  return <h2 className={styles.heading2} {...props}>{children}</h2>;
};

const Heading3: Components['h3'] = ({ children, ...props }) => {
  return <h3 className={styles.heading3} {...props}>{children}</h3>;
};

const Heading4: Components['h4'] = ({ children, ...props }) => {
  return <h4 className={styles.heading4} {...props}>{children}</h4>;
};

const Heading5: Components['h5'] = ({ children, ...props }) => {
  return <h5 className={styles.heading5} {...props}>{children}</h5>;
};

const Heading6: Components['h6'] = ({ children, ...props }) => {
  return <h6 className={styles.heading6} {...props}>{children}</h6>;
};

// Shared rehype sanitize config
const rehypeSanitizeConfig = [
  rehypeSanitize,
  {
    ...defaultSchema,
    tagNames: [...(defaultSchema.tagNames ?? []), 'sub', 'sup'],
    attributes: {
      ...defaultSchema.attributes,
      code: [['className', /^language-./]],
    },
  },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
] as [typeof rehypeSanitize, any];

// Validate model-generated data before rendering a report.
function parseInteractiveReport(raw: string): InteractiveReportData | null {
  if (raw.length > 100000) return null;
  const isRecord = (v: unknown): v is Record<string, unknown> =>
    typeof v === 'object' && v !== null && !Array.isArray(v);
  const isText = (v: unknown): v is string =>
    typeof v === 'string' && v.length <= 2000;
  const isPercent = (v: unknown): v is number =>
    typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 100;
  try {
    const value: unknown = JSON.parse(raw);
    if (!isRecord(value) || !isText(value.title) || !value.title.trim()) return null;
    const result: InteractiveReportData = { title: value.title };
    for (const key of ['division', 'date', 'source'] as const) {
      const field = value[key];
      if (field !== undefined) {
        if (!isText(field)) return null;
        result[key] = field;
      }
    }
    if (value.metrics !== undefined) {
      if (!Array.isArray(value.metrics) || value.metrics.length > 30) return null;
      result.metrics = [];
      for (const item of value.metrics) {
        if (!isRecord(item) || !isText(item.label)) return null;
        const metricValue = item.value;
        if (!(isText(metricValue) || (typeof metricValue === 'number' && Number.isFinite(metricValue)))) return null;
        const unit = item.unit;
        if (unit !== undefined && !isText(unit)) return null;
        result.metrics.push({ label: item.label, value: metricValue, ...(typeof unit === 'string' ? { unit } : {}) });
      }
    }
    if (value.activities !== undefined) {
      if (!Array.isArray(value.activities) || value.activities.length > 100) return null;
      result.activities = [];
      for (const item of value.activities) {
        if (!isRecord(item) || !isText(item.name) || !isPercent(item.planned) || !isPercent(item.actual)) return null;
        result.activities.push({ name: item.name, planned: item.planned, actual: item.actual });
      }
    }
    return result.metrics?.length || result.activities?.length ? result : null;
  } catch {
    return null;
  }
}

// Intercept only the dedicated fenced report format; preserve ordinary code.
const ReportPre: Components['pre'] = ({ node, children, ...props }) => {
  const code = node?.children[0];
  if (code?.type === 'element' && code.tagName === 'code') {
    const classes = code.properties.className;
    if (Array.isArray(classes) && classes.includes('language-pdc_report')) {
      const raw = code.children.map(child => child.type === 'text' ? child.value : '').join('');
      const report = parseInteractiveReport(raw);
      if (report) return <InteractiveReport data={report} />;
      return <div role="status">بيانات التقرير غير مكتملة أو غير صالحة للعرض.</div>;
    }
  }
  return <pre {...props}>{children}</pre>;
};

// Shared base components (without paragraph - that varies)
const baseComponents = {
  code: CodeBlock,
  pre: ReportPre,
  a: Link,
  img: Image,
  ul: UnorderedList,
  ol: OrderedList,
  li: ListItem,
  h1: Heading,
  h2: Heading2,
  h3: Heading3,
  h4: Heading4,
  h5: Heading5,
  h6: Heading6,
};

/**
 * Renders content with inline citation markers.
 * Parses [N] markers and replaces them with CitationMarker components.
 */
function ContentWithCitations({ 
  content, 
  annotations,
  onCitationClick,
  onDownloadFile,
}: { 
  content: string; 
  annotations?: IAnnotation[];
  onCitationClick?: (index: number, annotation?: IAnnotation) => void;
  onDownloadFile?: (fileId: string, fileName: string, containerId?: string) => void;
}) {
  const parsed = useMemo(
    () => parseContentWithCitations(content, annotations),
    [content, annotations]
  );

  // Build components with download support for sandbox: URLs
  const components = useMemo(() => {
    if (onDownloadFile && annotations?.length) {
      const downloadable = createDownloadableComponents(annotations, onDownloadFile);
      return { ...baseComponents, ...downloadable };
    }
    return baseComponents;
  }, [annotations, onDownloadFile]);

  // If no citations, render plain markdown
  if (parsed.citations.length === 0) {
    return (
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkBreaks]}
        rehypePlugins={[rehypeSanitizeConfig]}
        components={{ p: Paragraph, ...components }}
      >
        {content}
      </ReactMarkdown>
    );
  }

  // Build citation index map for quick lookup
  const citationMap = new Map(
    parsed.citations.map(c => [c.index, c.annotation])
  );

  // Custom text renderer that handles [N] markers
  const TextWithCitations: Components['p'] = ({ children }) => {
    // children can be a string or array of React nodes
    const processNode = (node: React.ReactNode): React.ReactNode => {
      if (typeof node !== 'string') {
        return node;
      }

      // Split text on citation markers [N]
      const parts = node.split(/(\[\d+\])/g);
      
      return parts.map((part, i) => {
        const match = part.match(/^\[(\d+)\]$/);
        if (match) {
          const idx = parseInt(match[1], 10);
          const annotation = citationMap.get(idx);
          return onCitationClick ? (
            <CitationMarker
              key={`citation-${idx}-${i}`}
              index={idx}
              annotation={annotation}
              onClick={onCitationClick}
            />
          ) : (
            <sup key={`citation-${idx}-${i}`}>[{idx}]</sup>
          );
        }
        return part;
      });
    };

    const processed = Array.isArray(children)
      ? children.map(processNode)
      : processNode(children);

    return <span className={styles.paragraph}>{processed} </span>;
  };

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm, remarkBreaks]}
      rehypePlugins={[rehypeSanitizeConfig]}
      components={{ p: TextWithCitations, ...components }}
    >
      {parsed.processedText}
    </ReactMarkdown>
  );
}

export function Markdown({ content, annotations, onCitationClick, onDownloadFile }: MarkdownProps) {
  return (
    <div className={styles.markdown}>
      <ContentWithCitations 
        content={content} 
        annotations={annotations}
        onCitationClick={onCitationClick}
        onDownloadFile={onDownloadFile}
      />
    </div>
  );
}
