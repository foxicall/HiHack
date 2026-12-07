import { Terminal } from 'lucide-react';

interface TerminalSimProps {
  title?: string;
  prompt?: string;
  lines: readonly string[];
}

export default function TerminalSim({
  title = '模擬終端機',
  prompt,
  lines,
}: TerminalSimProps) {
  const output = prompt ? [prompt, ...lines] : lines;

  return (
    <section className="terminal" aria-label={title}>
      <div className="terminal-header">
        <Terminal size={15} aria-hidden="true" />
        <span>{title}</span>
      </div>
      <pre tabIndex={0} aria-label="模擬輸出"><code>{output.join('\n')}</code></pre>
    </section>
  );
}
