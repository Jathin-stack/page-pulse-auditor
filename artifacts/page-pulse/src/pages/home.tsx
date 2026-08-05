import React, { useState, useEffect } from 'react';
import { useAuditPage, useHealthCheck } from '@workspace/api-client-react';
import { toast } from 'sonner';
import {
  Activity,
  Search,
  Zap,
  Loader2,
  AlertTriangle,
  Terminal,
  Copy,
  Download,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Link2,
  Sun,
  Moon,
} from 'lucide-react';
import { useTheme } from '../App';

const getStatusHttp = (status: number) => {
  if (status >= 200 && status < 300) return 'good';
  if (status >= 300 && status < 400) return 'warning';
  return 'error';
};

const getStatusResponseTime = (timeStr: string) => {
  const ms = parseInt(timeStr.match(/(\d+)/)?.[1] || '0');
  if (ms < 500) return 'good';
  if (ms < 1000) return 'warning';
  return 'error';
};

const getStatusTitle = (title: string | null) => {
  if (!title) return 'error';
  const len = title.length;
  if (len >= 10 && len <= 60) return 'good';
  return 'warning';
};

const getStatusDesc = (desc: string | null) => {
  if (!desc) return 'error';
  const len = desc.length;
  if (len >= 50 && len <= 160) return 'good';
  return 'warning';
};

const getStatusH1 = (count: number) => {
  if (count === 1) return 'good';
  return 'warning';
};

const getStatusAlt = (count: number) => {
  if (count === 0) return 'good';
  return 'warning';
};

const getStatusWordCount = (count: number) => {
  if (count >= 300) return 'good';
  return 'warning';
};

function StatusBadge({ status }: { status: 'good' | 'warning' | 'error' }) {
  if (status === 'good') {
    return (
      <span className="bg-primary/10 text-primary border border-primary/20 text-[10px] uppercase font-bold px-1.5 py-0.5 rounded-sm flex items-center gap-1 font-mono">
        <CheckCircle2 className="w-3 h-3" /> PASS
      </span>
    );
  }
  if (status === 'warning') {
    return (
      <span className="bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 text-[10px] uppercase font-bold px-1.5 py-0.5 rounded-sm flex items-center gap-1 font-mono">
        <AlertCircle className="w-3 h-3" /> WARN
      </span>
    );
  }
  return (
    <span className="bg-destructive/10 text-destructive border border-destructive/20 text-[10px] uppercase font-bold px-1.5 py-0.5 rounded-sm flex items-center gap-1 font-mono">
      <XCircle className="w-3 h-3" /> FAIL
    </span>
  );
}

function MetricCard({
  title,
  value,
  status,
  description,
  className = '',
}: {
  title: string;
  value: React.ReactNode;
  status: 'good' | 'warning' | 'error';
  description?: string;
  className?: string;
}) {
  return (
    <div
      className={`bg-card border border-card-border rounded-lg p-5 flex flex-col gap-2 relative overflow-hidden group hover:border-border transition-colors ${className}`}
    >
      <div className="flex justify-between items-start">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider font-mono">
          {title}
        </h3>
        <StatusBadge status={status} />
      </div>
      <div className="text-2xl font-mono text-foreground font-semibold mt-2 break-words leading-tight">
        {value}
      </div>
      {description && (
        <p className="text-xs text-muted-foreground mt-auto pt-4 font-mono">
          {description}
        </p>
      )}
      <div className="absolute bottom-0 left-0 h-[2px] bg-primary w-0 group-hover:w-full transition-all duration-500 ease-out opacity-50"></div>
    </div>
  );
}

export default function Home() {
  const { theme, toggleTheme } = useTheme();
  const [url, setUrl] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  
  const healthQuery = useHealthCheck({ query: { retry: false, queryKey: ['healthCheck'] } });
  const auditMutation = useAuditPage();

  useEffect(() => {
    const saved = localStorage.getItem('pulse_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch {}
    }
  }, []);

  const addToHistory = (newUrl: string) => {
    setHistory((prev) => {
      const filtered = prev.filter((u) => u !== newUrl);
      const updated = [newUrl, ...filtered].slice(0, 5);
      localStorage.setItem('pulse_history', JSON.stringify(updated));
      return updated;
    });
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!url) return;

    let targetUrl = url.trim();
    if (!/^https?:\/\//i.test(targetUrl)) {
      targetUrl = 'https://' + targetUrl;
      setUrl(targetUrl);
    }

    addToHistory(targetUrl);
    auditMutation.mutate({ data: { url: targetUrl } });
  };

  const handleChipClick = (historyUrl: string) => {
    setUrl(historyUrl);
    addToHistory(historyUrl);
    auditMutation.mutate({ data: { url: historyUrl } });
  };

  const handleCopyJson = () => {
    if (auditMutation.data) {
      navigator.clipboard.writeText(JSON.stringify(auditMutation.data, null, 2));
      toast.success('Report copied to clipboard', {
        icon: <Copy className="w-4 h-4" />,
      });
    }
  };

  const handleDownloadJson = () => {
    if (auditMutation.data) {
      const blob = new Blob([JSON.stringify(auditMutation.data, null, 2)], {
        type: 'application/json',
      });
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `audit-report-${new Date().getTime()}.json`;
      a.click();
      URL.revokeObjectURL(blobUrl);
      toast.success('Report downloaded', {
        icon: <Download className="w-4 h-4" />,
      });
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background font-sans text-foreground selection:bg-primary/30 selection:text-primary">
      <nav className="w-full border-b border-border bg-background/95 backdrop-blur z-50">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-primary">
            <Activity className="w-6 h-6" />
            <span className="font-mono font-bold text-lg tracking-tight text-foreground">
              PAGE<span className="text-primary">PULSE</span>
            </span>
          </div>
          <button
            onClick={toggleTheme}
            data-testid="button-toggle-theme"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="p-2 rounded-md border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </nav>

      <main className="flex-1 flex flex-col">
        <div className="max-w-3xl w-full mx-auto pt-24 pb-12 px-4 text-center">
          <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium mb-8 uppercase tracking-widest ${
            healthQuery.isSuccess 
              ? 'bg-primary/10 border border-primary/20 text-primary' 
              : healthQuery.isError 
              ? 'bg-destructive/10 border border-destructive/20 text-destructive'
              : 'bg-muted border border-border text-muted-foreground'
          }`}>
            {healthQuery.isSuccess ? (
              <><Zap className="w-3 h-3" /> Systems Online</>
            ) : healthQuery.isError ? (
              <><AlertTriangle className="w-3 h-3" /> API Offline</>
            ) : (
              <><Loader2 className="w-3 h-3 animate-spin" /> Connecting...</>
            )}
          </div>
          
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 text-foreground font-mono">
            Website SEO &amp; Page Auditor
          </h1>
          <p className="text-lg text-muted-foreground mb-12">
            Instantly inspect any webpage. Fast, direct, no clutter.
          </p>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col sm:flex-row gap-3 relative max-w-2xl mx-auto"
          >
            <div className="relative flex-1 group">
              <div className="absolute -inset-0.5 bg-primary/20 rounded-lg blur opacity-0 group-focus-within:opacity-100 transition duration-500"></div>
              <div className="relative h-12 bg-card border border-input rounded-md flex items-center transition-colors group-focus-within:border-primary overflow-hidden">
                <Search className="absolute left-3 w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full h-full bg-transparent pl-10 pr-4 text-foreground focus:outline-none font-mono placeholder:text-muted-foreground/50 transition-all"
                  disabled={auditMutation.isPending}
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={auditMutation.isPending || !url.trim()}
              className="relative h-12 px-8 bg-primary text-primary-foreground font-semibold rounded-md hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-mono uppercase tracking-wider overflow-hidden group"
            >
              {auditMutation.isPending ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Zap className="w-5 h-5" />
              )}
              {auditMutation.isPending ? 'Scanning' : 'Audit'}
            </button>
          </form>

          {history.length > 0 && (
            <div className="mt-8 flex flex-wrap items-center justify-center gap-2 animate-in fade-in duration-500">
              <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono font-semibold mr-2 flex items-center gap-1">
                <Link2 className="w-3 h-3" /> Recent:
              </span>
              {history.map((h, i) => (
                <button
                  key={i}
                  onClick={() => handleChipClick(h)}
                  disabled={auditMutation.isPending}
                  className="text-xs px-3 py-1.5 bg-muted text-muted-foreground rounded-md hover:bg-card hover:text-foreground transition-colors font-mono max-w-[200px] truncate border border-border/50 hover:border-primary/50"
                  title={h}
                >
                  {h.replace(/^https?:\/\//, '')}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex-1 w-full max-w-5xl mx-auto px-4 pb-24">
          {auditMutation.isError && auditMutation.error?.data && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-5 flex items-start gap-4">
                <div className="bg-destructive/20 p-2 rounded-md shrink-0">
                  <AlertTriangle className="w-6 h-6 text-destructive" />
                </div>
                <div>
                  <h4 className="text-base font-semibold text-destructive mb-1 font-mono uppercase tracking-wider">
                    Audit Failed
                  </h4>
                  <p className="text-sm text-destructive/80 font-mono">
                    {auditMutation.error?.data?.error}
                  </p>
                </div>
              </div>
            </div>
          )}

          {auditMutation.data && (
            <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 pb-4 border-b border-border/50 gap-4">
                <h2 className="text-lg font-bold font-mono text-foreground flex items-center gap-2 truncate w-full">
                  <Terminal className="w-5 h-5 text-primary shrink-0" />
                  <span className="text-muted-foreground font-normal">
                    Target:
                  </span>
                  <span className="truncate">{auditMutation.data.url}</span>
                </h2>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={handleCopyJson}
                    className="flex items-center gap-2 px-3 py-1.5 bg-card border border-border rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors text-xs font-mono uppercase tracking-wider"
                    title="Copy as JSON"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy
                  </button>
                  <button
                    onClick={handleDownloadJson}
                    className="flex items-center gap-2 px-3 py-1.5 bg-card border border-border rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors text-xs font-mono uppercase tracking-wider"
                    title="Download JSON"
                  >
                    <Download className="w-3.5 h-3.5" /> Download
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <MetricCard
                  title="HTTP Status"
                  value={
                    <span
                      className={
                        auditMutation.data.status >= 400
                          ? 'text-destructive'
                          : auditMutation.data.status >= 300
                          ? 'text-yellow-500'
                          : 'text-primary'
                      }
                    >
                      {auditMutation.data.status}
                    </span>
                  }
                  status={getStatusHttp(auditMutation.data.status)}
                  description={
                    auditMutation.data.status === 200
                      ? 'OK'
                      : 'Check for redirects or errors'
                  }
                />
                <MetricCard
                  title="Response Time"
                  value={auditMutation.data.responseTime}
                  status={getStatusResponseTime(
                    auditMutation.data.responseTime
                  )}
                  description="Time to first byte (TTFB)"
                />
                <MetricCard
                  title="H1 Count"
                  value={auditMutation.data.h1Count}
                  status={getStatusH1(auditMutation.data.h1Count)}
                  description={
                    auditMutation.data.h1Count === 1
                      ? 'Perfect structure'
                      : 'Exactly one H1 is recommended'
                  }
                />
                <MetricCard
                  title="Page Title"
                  value={
                    <span className="text-lg line-clamp-2 leading-snug">
                      {auditMutation.data.title || 'Missing Title'}
                    </span>
                  }
                  status={getStatusTitle(auditMutation.data.title)}
                  description={
                    auditMutation.data.title
                      ? `Length: ${auditMutation.data.title.length} characters (10-60 optimal)`
                      : 'Title tag is missing entirely'
                  }
                  className="md:col-span-2 lg:col-span-2"
                />
                <MetricCard
                  title="Meta Description"
                  value={
                    <span className="text-sm leading-relaxed line-clamp-3 text-muted-foreground">
                      {auditMutation.data.metaDescription ||
                        'Missing Description'}
                    </span>
                  }
                  status={getStatusDesc(auditMutation.data.metaDescription)}
                  description={
                    auditMutation.data.metaDescription
                      ? `Length: ${auditMutation.data.metaDescription.length} characters (50-160 optimal)`
                      : 'Meta description is missing entirely'
                  }
                  className="md:col-span-2 lg:col-span-2"
                />
                <MetricCard
                  title="Images Missing ALT"
                  value={auditMutation.data.imagesMissingAlt}
                  status={getStatusAlt(auditMutation.data.imagesMissingAlt)}
                  description="Accessibility & SEO issue"
                />
                <MetricCard
                  title="Word Count"
                  value={auditMutation.data.approximateWordCount.toLocaleString()}
                  status={getStatusWordCount(
                    auditMutation.data.approximateWordCount
                  )}
                  description="Approximate content depth"
                />
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="w-full border-t border-border mt-auto py-8 bg-background/50">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <p className="text-muted-foreground text-xs font-mono uppercase tracking-widest">
            Built for{' '}
            <a
              href="https://digitalheroesco.com"
              className="text-primary hover:underline transition-all hover:text-primary/80"
              target="_blank"
              rel="noopener noreferrer"
            >
              Digital Heroes
            </a>{' '}
            Training Task
          </p>
        </div>
      </footer>
    </div>
  );
}