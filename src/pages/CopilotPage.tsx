import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  Check,
  Copy,
  Edit2,
  MessageSquarePlus,
  Send,
  Trash2,
  Eraser,
} from 'lucide-react';
import { PageHeader } from '@/src/components/ui/PageHeader';
import { Button } from '@/src/components/ui/Button';
import { SearchInput, Select } from '@/src/components/ui/Input';
import { Card } from '@/src/components/ui/Card';
import { useWorkspace } from '@/src/context/WorkspaceContext';
import { useNotifications } from '@/src/context/NotificationContext';
import { copilotService } from '@/src/services/copilotService';
import { DATE_RANGE_OPTIONS } from '@/src/lib/constants';
import { CopilotConversation, CopilotMessage } from '@/src/types/report';
import { cn, formatDateTime } from '@/src/lib/utils';

const SUGGESTED_PROMPTS = [
  'Summarize the engineering health of our organization.',
  'Which projects have the highest delivery risks?',
  'What is causing our PR review delays?',
  'Explain the current CI/CD health.',
  'Compare delivery performance across projects.',
];

export function CopilotPage() {
  const { activeWorkspace, projects } = useWorkspace();
  const { pushToast } = useNotifications();

  const [conversations, setConversations] = useState<CopilotConversation[]>(() =>
    copilotService.getConversations()
  );
  const [selectedId, setSelectedId] = useState<string>(() => conversations[0]?.id || '');
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  const [projectFilter, setProjectFilter] = useState('all');
  const [dateRange, setDateRange] = useState('30d');
  const [sourceFilter, setSourceFilter] = useState('All Sources');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === selectedId) || conversations[0],
    [conversations, selectedId]
  );

  const filteredConversations = useMemo(() => {
    const q = sidebarSearch.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((c) => c.title.toLowerCase().includes(q));
  }, [conversations, sidebarSearch]);

  const handleNewConversation = () => {
    const created = copilotService.createConversation('New Engineering Inquiry');
    const updated = copilotService.getConversations();
    setConversations(updated);
    setSelectedId(created.id);
  };

  const handleRenameSubmit = (id: string) => {
    const updated = copilotService.renameConversation(id, editingTitle);
    setConversations(updated);
    setEditingId(null);
  };

  const handleDelete = (id: string) => {
    const updated = copilotService.deleteConversation(id);
    setConversations(updated);
    if (selectedId === id) {
      setSelectedId(updated[0]?.id || '');
    }
    pushToast({ title: 'Conversation deleted', variant: 'info' });
  };

  const handleClearMessages = () => {
    if (!activeConversation) return;
    const updated = copilotService.clearConversationMessages(activeConversation.id);
    setConversations(updated);
    pushToast({ title: 'Conversation cleared', variant: 'info' });
  };

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    let targetConv = activeConversation;
    let currentList = conversations;
    if (!targetConv) {
      targetConv = copilotService.createConversation(trimmed.slice(0, 42));
      currentList = copilotService.getConversations();
      setSelectedId(targetConv.id);
    }

    const userMsg: CopilotMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    const withUser = currentList.map((c) => {
      if (c.id !== targetConv!.id) return c;
      const shouldRename = c.messages.length === 0 && c.title === 'New Engineering Inquiry';
      return {
        ...c,
        title: shouldRename ? trimmed.slice(0, 42) : c.title,
        messages: [...c.messages, userMsg],
        updatedAt: new Date().toISOString(),
      };
    });

    setConversations(copilotService.saveConversations(withUser));
    setInput('');
    setLoading(true);

    window.setTimeout(() => {
      const assistantMsg = copilotService.generateSimulatedResponse(trimmed, {
        projectId: projectFilter,
        dateRange,
        source: sourceFilter,
      });
      const latestList = copilotService.getConversations().map((c) =>
        c.id === targetConv!.id
          ? { ...c, messages: [...c.messages, assistantMsg], updatedAt: new Date().toISOString() }
          : c
      );
      setConversations(copilotService.saveConversations(latestList));
      setLoading(false);
    }, 450);
  };

  const handleCopy = (msg: CopilotMessage) => {
    navigator.clipboard?.writeText(msg.content);
    setCopiedId(msg.id);
    window.setTimeout(() => setCopiedId(null), 1500);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Nexus Engineering Copilot"
        description="Ask questions about delivery health, PR bottlenecks, code quality, and CI/CD telemetry using correlated demo data."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Conversation History Sidebar */}
        <Card padding="sm" className="lg:col-span-4 xl:col-span-3 space-y-3">
          <Button className="w-full" size="sm" onClick={handleNewConversation}>
            <MessageSquarePlus className="w-3.5 h-3.5" />
            <span>New Conversation</span>
          </Button>

          <SearchInput
            value={sidebarSearch}
            onChange={setSidebarSearch}
            placeholder="Search conversations..."
          />

          <div className="space-y-1 max-h-[300px] lg:max-h-[460px] overflow-y-auto">
            {filteredConversations.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] py-4 text-center">No matching conversations.</p>
            ) : (
              filteredConversations.map((conv) => {
                const selected = conv.id === activeConversation?.id;
                return (
                  <div
                    key={conv.id}
                    className={cn(
                      'group rounded-xl p-2.5 text-xs transition-colors border',
                      selected
                        ? 'bg-gradient-to-r from-[#F5EFFE] to-[#FFF1EB] dark:from-[#261B3D] dark:to-[#2D1A18] border-[#DFD0FA] dark:border-[#A855F7]/30'
                        : 'border-transparent hover:bg-[var(--bg-surface-subtle)] dark:hover:bg-[#1B1B25]'
                    )}
                  >
                    {editingId === conv.id ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleRenameSubmit(conv.id);
                          }}
                          autoFocus
                          className="flex-1 px-2 py-1 text-xs rounded-lg border border-[#7C3AED] bg-[var(--bg-surface)] dark:bg-[#13131A]"
                        />
                        <button
                          type="button"
                          onClick={() => handleRenameSubmit(conv.id)}
                          className="p-1 text-emerald-600 dark:text-[#34D399] cursor-pointer"
                          aria-label="Save conversation name"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedId(conv.id)}
                          className="flex-1 text-left min-w-0 cursor-pointer"
                        >
                          <div className="font-medium text-[var(--text-primary)] dark:text-[#F4F3F8] truncate">
                            {conv.title}
                          </div>
                          <div className="text-xs text-[var(--text-muted)] mt-0.5">
                            {conv.messages.length} messages
                          </div>
                        </button>
                        <div className="flex items-center gap-1 shrink-0 opacity-70 group-hover:opacity-100">
                          <button
                            type="button"
                            aria-label="Rename conversation"
                            onClick={() => {
                              setEditingId(conv.id);
                              setEditingTitle(conv.title);
                            }}
                            className="p-1.5 rounded-lg hover:bg-[var(--bg-surface)] dark:hover:bg-[#13131A] cursor-pointer"
                          >
                            <Edit2 className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            aria-label="Delete conversation"
                            onClick={() => handleDelete(conv.id)}
                            className="p-1.5 rounded-lg hover:text-rose-600 dark:hover:text-[#F87171] hover:bg-[var(--bg-surface)] dark:hover:bg-[#13131A] cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </Card>

        {/* Main Chat Interface */}
        <Card padding="none" className="lg:col-span-8 xl:col-span-9 flex flex-col min-h-[520px] sm:min-h-[600px] overflow-hidden">
          {/* Context Filter Bar */}
          <div className="p-3.5 sm:p-4 border-b border-[var(--border-subtle)] dark:border-white/10 bg-[var(--bg-surface-subtle)] dark:bg-[#1B1B25] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs w-full sm:w-auto">
              <span className="font-medium text-[var(--text-secondary)] dark:text-[#A4A1B5] w-full sm:w-auto">
                Workspace: <strong className="text-[var(--text-primary)] dark:text-[#F4F3F8]">{activeWorkspace.name}</strong>
              </span>
              <Select
                aria-label="Copilot project context"
                value={projectFilter}
                onChange={(e) => setProjectFilter(e.target.value)}
                className="w-full sm:w-auto"
                options={[
                  { value: 'all', label: 'All Projects' },
                  ...projects.map((p) => ({ value: p.id, label: p.name })),
                ]}
              />
              <Select
                aria-label="Copilot date context"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="w-[calc(50%-0.25rem)] sm:w-auto"
                options={DATE_RANGE_OPTIONS.map((d) => ({ value: d.value, label: d.label }))}
              />
              <Select
                aria-label="Copilot integration context"
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                className="w-[calc(50%-0.25rem)] sm:w-auto"
                options={[
                  { value: 'All Sources', label: 'All Sources' },
                  { value: 'GitHub', label: 'GitHub' },
                  { value: 'Jira', label: 'Jira' },
                  { value: 'SonarQube', label: 'SonarQube' },
                  { value: 'Jenkins', label: 'Jenkins' },
                ]}
              />
            </div>

            {activeConversation && activeConversation.messages.length > 0 && (
              <Button variant="ghost" size="sm" onClick={handleClearMessages}>
                <Eraser className="w-3.5 h-3.5" />
                <span>Clear</span>
              </Button>
            )}
          </div>

          {/* Messages Viewport */}
          <div className="flex-1 p-4 sm:p-5 space-y-5 overflow-y-auto max-h-[500px]">
            {!activeConversation || activeConversation.messages.length === 0 ? (
              <div className="py-8 sm:py-10 max-w-xl mx-auto text-center space-y-5">
                <div className="w-14 h-11 rounded-2xl bg-gradient-to-br from-[#F5EFFE] to-[#FFF1EB] dark:from-[#261B3D] dark:to-[#2D1A18] border border-[#DFD0FA] dark:border-[#A855F7]/30 text-[#7C3AED] dark:text-[#EE7444] flex items-center justify-center mx-auto shadow-xs">
                  <Bot className="w-6 h-6 stroke-[2.15]" />
                </div>
                <div className="space-y-1.5">
                  <h2 className="font-display text-lg font-semibold">
                    Simulated Engineering Copilot
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)] dark:text-[#A4A1B5] leading-relaxed">
                    No external LLM backend is connected. Select a prompt or ask a question to query correlated demonstration metrics across GitHub, Jira, SonarQube, and Jenkins.
                  </p>
                </div>

                <div className="flex flex-wrap justify-center gap-2">
                  {SUGGESTED_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] dark:border-white/10 bg-[var(--bg-surface-subtle)] dark:bg-[#1B1B25] hover:border-[var(--accent-primary)] dark:hover:border-[#A855F7] text-xs text-left transition-colors cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              activeConversation.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn('flex flex-col gap-1.5', msg.role === 'user' ? 'items-end' : 'items-start')}
                >
                  <div
                    className={cn(
                      'max-w-full sm:max-w-3xl rounded-2xl p-4 text-[13px] leading-relaxed break-words',
                      msg.role === 'user'
                        ? 'nx-landing-btn-gradient text-white'
                        : 'bg-[var(--bg-surface-subtle)] dark:bg-[#1B1B25] border border-[var(--border-subtle)] dark:border-white/10 text-[var(--text-primary)] dark:text-[#F4F3F8] w-full'
                    )}
                  >
                    {msg.role === 'assistant' && (
                      <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[var(--border-subtle)] dark:border-white/10 text-xs text-[var(--text-secondary)]">
                        <span className="font-semibold nx-landing-gradient-text">
                          NexusIQ Copilot · Simulated Demo Response
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(msg)}
                          className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] dark:hover:text-white cursor-pointer"
                        >
                          {copiedId === msg.id ? <Check className="w-3 h-3 text-emerald-600 dark:text-[#34D399]" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                    )}

                    <p>{msg.content}</p>

                    {msg.metrics && msg.metrics.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-3">
                        {msg.metrics.map((m) => (
                          <div key={m.label} className="p-2.5 rounded-xl bg-[var(--bg-surface)] dark:bg-[#13131A] border border-[var(--border-subtle)] dark:border-white/10">
                            <div className="text-xs text-[var(--text-muted)]">{m.label}</div>
                            <div className="font-bold text-sm tabular-nums mt-0.5">{m.value}</div>
                            {m.trend && <div className="text-xs text-[var(--text-secondary)]">{m.trend}</div>}
                          </div>
                        ))}
                      </div>
                    )}

                    {msg.evidence && msg.evidence.length > 0 && (
                      <div className="mt-3 space-y-1.5">
                        <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                          Evidence References
                        </div>
                        <div className="grid sm:grid-cols-2 gap-2">
                          {msg.evidence.map((ev, i) => (
                            <div key={i} className="p-2.5 rounded-xl bg-[var(--bg-surface)] dark:bg-[#13131A] border border-[var(--border-subtle)] dark:border-white/10 text-xs">
                              <div className="text-xs text-[var(--accent-primary)] dark:text-[#EE7444] font-medium">{ev.source} · {ev.label}</div>
                              <div className="font-medium mt-0.5">{ev.value}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {msg.recommendations && msg.recommendations.length > 0 && (
                      <div className="mt-3 space-y-1">
                        <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                          Recommended Actions
                        </div>
                        <ul className="list-disc pl-4 space-y-1 text-xs text-[var(--text-secondary)] dark:text-[#A4A1B5]">
                          {msg.recommendations.map((rec, i) => (
                            <li key={i}>{rec}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {(msg.affectedProject || msg.targetLink) && (
                      <div className="mt-3 pt-2.5 border-t border-[var(--border-subtle)] dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                        {msg.affectedProject && (
                          <span className="text-[var(--text-secondary)]">
                            Primary focus:{' '}
                            <Link to={`/projects/${msg.affectedProject.id}`} className="font-medium text-[var(--text-primary)] dark:text-white hover:underline">
                              {msg.affectedProject.name}
                            </Link>
                          </span>
                        )}
                        {msg.targetLink && (
                          <Link
                            to={msg.targetLink.to}
                            className="font-medium text-[var(--accent-primary)] dark:text-[#EE7444] hover:underline inline-flex items-center gap-1"
                          >
                            <span>{msg.targetLink.label}</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                        )}
                      </div>
                    )}
                  </div>
                  <span className="text-xs text-[var(--text-muted)] px-1">
                    {formatDateTime(msg.timestamp)}
                  </span>
                </div>
              ))
            )}

            {loading && (
              <div className="p-3.5 rounded-xl bg-[var(--bg-surface-subtle)] dark:bg-[#1B1B25] border border-[var(--border-subtle)] dark:border-white/10 text-xs text-[var(--text-secondary)] inline-flex items-center gap-2">
                <span className="w-3.5 h-3.5 border-2 border-[#7C3AED] dark:border-[#EE7444] border-t-transparent rounded-full animate-spin" />
                <span>Analyzing correlated engineering demo dataset...</span>
              </div>
            )}
          </div>

          {/* Prompt Suggestions Strip + Input Box */}
          <div className="p-3.5 sm:p-4 border-t border-[var(--border-subtle)] dark:border-white/10 space-y-3">
            {activeConversation && activeConversation.messages.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTED_PROMPTS.slice(0, 3).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => sendMessage(p)}
                    className="px-2.5 py-1.5 rounded-xl border border-[var(--border-subtle)] dark:border-white/10 text-xs text-left text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)] dark:hover:text-white cursor-pointer transition-colors"
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-end gap-2.5">
              <textarea
                rows={2}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask NexusIQ Copilot about engineering health, delivery risks, PR delays, or CI/CD builds... (Enter to send)"
                className="flex-1 px-3 py-2 text-[13px] rounded-xl border border-[var(--border-subtle)] dark:border-white/15 bg-[var(--bg-surface)] dark:bg-[#13131A] text-[var(--text-primary)] dark:text-[#F4F3F8] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/25 dark:focus:ring-[#A855F7]/30 focus:border-[var(--accent-primary)] dark:focus:border-[#A855F7] resize-none"
              />
              <Button onClick={() => sendMessage(input)} disabled={!input.trim() || loading} className="w-full sm:w-auto">
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
