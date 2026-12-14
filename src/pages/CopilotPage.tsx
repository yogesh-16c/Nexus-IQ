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

          <div className="space-y-1 max-h-[460px] overflow-y-auto">
            {filteredConversations.length === 0 ? (
              <p className="text-xs text-[#9299A5] py-4 text-center">No matching conversations.</p>
            ) : (
              filteredConversations.map((conv) => {
                const selected = conv.id === activeConversation?.id;
                return (
                  <div
                    key={conv.id}
                    className={cn(
                      'group rounded-lg p-2.5 text-xs transition-colors border',
                      selected
                        ? 'bg-[#FFF3E9] dark:bg-[#312015] border-[#FAD7BC] dark:border-[#4F321E]'
                        : 'border-transparent hover:bg-[#F5F6F8] dark:hover:bg-[#1C222D]'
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
                          className="flex-1 px-2 py-1 text-xs rounded border border-[#E87524] bg-white dark:bg-[#161B24]"
                        />
                        <button
                          type="button"
                          onClick={() => handleRenameSubmit(conv.id)}
                          className="p-1 text-[#159B68] cursor-pointer"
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
                          <div className="font-medium text-[#252A34] dark:text-[#F1F4F9] truncate">
                            {conv.title}
                          </div>
                          <div className="text-xs text-[#9299A5] mt-0.5">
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
                            className="p-1 rounded hover:bg-white dark:hover:bg-[#161B24] cursor-pointer"
                          >
                            <Edit2 className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            aria-label="Delete conversation"
                            onClick={() => handleDelete(conv.id)}
                            className="p-1 rounded hover:text-[#D9534F] hover:bg-white dark:hover:bg-[#161B24] cursor-pointer"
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
        <Card padding="none" className="lg:col-span-8 xl:col-span-9 flex flex-col min-h-[600px]">
          {/* Context Filter Bar */}
          <div className="p-4 border-b border-[#E5E8ED] dark:border-[#262E3D] bg-[#F9FAFB] dark:bg-[#1C222D] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-medium text-[#697386] dark:text-[#A6B0C2]">
                Workspace: <strong className="text-[#252A34] dark:text-[#F1F4F9]">{activeWorkspace.name}</strong>
              </span>
              <Select
                aria-label="Copilot project context"
                value={projectFilter}
                onChange={(e) => setProjectFilter(e.target.value)}
                options={[
                  { value: 'all', label: 'All Projects' },
                  ...projects.map((p) => ({ value: p.id, label: p.name })),
                ]}
              />
              <Select
                aria-label="Copilot date context"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                options={DATE_RANGE_OPTIONS.map((d) => ({ value: d.value, label: d.label }))}
              />
              <Select
                aria-label="Copilot integration context"
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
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
          <div className="flex-1 p-5 space-y-5 overflow-y-auto max-h-[500px]">
            {!activeConversation || activeConversation.messages.length === 0 ? (
              <div className="py-10 max-w-xl mx-auto text-center space-y-5">
                <div className="w-14 h-11 rounded-xl bg-gradient-to-b from-[#F3EFFF] to-[#E6DFFF] dark:from-[#2C2250] dark:to-[#1F173B] border border-[#C6B6FA] dark:border-[#554096] text-[#6D38E8] dark:text-[#A78BFA] flex items-center justify-center mx-auto shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_2px_6px_rgba(109,56,232,0.12)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_2px_8px_rgba(0,0,0,0.28)]">
                  <Bot className="w-6 h-6 stroke-[2.15]" />
                </div>
                <div className="space-y-1.5">
                  <h2 className="font-display text-lg font-semibold">
                    Simulated Engineering Copilot
                  </h2>
                  <p className="text-xs text-[#697386] dark:text-[#9299A5] leading-relaxed">
                    No external LLM backend is connected. Select a prompt or ask a question to query correlated demonstration metrics across GitHub, Jira, SonarQube, and Jenkins.
                  </p>
                </div>

                <div className="flex flex-wrap justify-center gap-2">
                  {SUGGESTED_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="px-3 py-2 rounded-lg border border-[#E5E8ED] dark:border-[#262E3D] bg-[#F9FAFB] dark:bg-[#1C222D] hover:border-[#E87524] text-xs text-left transition-colors cursor-pointer"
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
                      'max-w-3xl rounded-xl p-4 text-[13px] leading-relaxed',
                      msg.role === 'user'
                        ? 'bg-[#20242D] text-white'
                        : 'bg-[#F9FAFB] dark:bg-[#1C222D] border border-[#E5E8ED] dark:border-[#262E3D] text-[#252A34] dark:text-[#F1F4F9] w-full'
                    )}
                  >
                    {msg.role === 'assistant' && (
                      <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[#E5E8ED] dark:border-[#262E3D] text-xs text-[#697386]">
                        <span className="font-semibold text-[#E87524]">
                          NexusIQ Copilot · Simulated Demo Response
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(msg)}
                          className="inline-flex items-center gap-1 hover:text-[#252A34] dark:hover:text-white cursor-pointer"
                        >
                          {copiedId === msg.id ? <Check className="w-3 h-3 text-[#159B68]" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                    )}

                    <p>{msg.content}</p>

                    {msg.metrics && msg.metrics.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-3">
                        {msg.metrics.map((m) => (
                          <div key={m.label} className="p-2.5 rounded-lg bg-white dark:bg-[#161B24] border border-[#E5E8ED] dark:border-[#262E3D]">
                            <div className="text-xs text-[#9299A5]">{m.label}</div>
                            <div className="font-bold text-sm tabular-nums mt-0.5">{m.value}</div>
                            {m.trend && <div className="text-xs text-[#697386]">{m.trend}</div>}
                          </div>
                        ))}
                      </div>
                    )}

                    {msg.evidence && msg.evidence.length > 0 && (
                      <div className="mt-3 space-y-1.5">
                        <div className="text-xs font-semibold uppercase tracking-wider text-[#9299A5]">
                          Evidence References
                        </div>
                        <div className="grid sm:grid-cols-2 gap-2">
                          {msg.evidence.map((ev, i) => (
                            <div key={i} className="p-2.5 rounded-lg bg-white dark:bg-[#161B24] border border-[#E5E8ED] dark:border-[#262E3D] text-xs">
                              <div className="text-xs text-[#E87524] font-medium">{ev.source} · {ev.label}</div>
                              <div className="font-medium mt-0.5">{ev.value}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {msg.recommendations && msg.recommendations.length > 0 && (
                      <div className="mt-3 space-y-1">
                        <div className="text-xs font-semibold uppercase tracking-wider text-[#9299A5]">
                          Recommended Actions
                        </div>
                        <ul className="list-disc pl-4 space-y-1 text-xs text-[#697386] dark:text-[#A6B0C2]">
                          {msg.recommendations.map((rec, i) => (
                            <li key={i}>{rec}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {(msg.affectedProject || msg.targetLink) && (
                      <div className="mt-3 pt-2.5 border-t border-[#E5E8ED] dark:border-[#262E3D] flex flex-wrap items-center justify-between gap-2 text-xs">
                        {msg.affectedProject && (
                          <span className="text-[#697386]">
                            Primary focus:{' '}
                            <Link to={`/projects/${msg.affectedProject.id}`} className="font-medium text-[#252A34] dark:text-white hover:underline">
                              {msg.affectedProject.name}
                            </Link>
                          </span>
                        )}
                        {msg.targetLink && (
                          <Link
                            to={msg.targetLink.to}
                            className="font-medium text-[#E87524] hover:underline inline-flex items-center gap-1"
                          >
                            <span>{msg.targetLink.label}</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                        )}
                      </div>
                    )}
                  </div>
                  <span className="text-xs text-[#9299A5] px-1">
                    {formatDateTime(msg.timestamp)}
                  </span>
                </div>
              ))
            )}

            {loading && (
              <div className="p-3.5 rounded-xl bg-[#F9FAFB] dark:bg-[#1C222D] border border-[#E5E8ED] dark:border-[#262E3D] text-xs text-[#697386] inline-flex items-center gap-2">
                <span className="w-3.5 h-3.5 border-2 border-[#E87524] border-t-transparent rounded-full animate-spin" />
                <span>Analyzing correlated engineering demo dataset...</span>
              </div>
            )}
          </div>

          {/* Prompt Suggestions Strip + Input Box */}
          <div className="p-4 border-t border-[#E5E8ED] dark:border-[#262E3D] space-y-3">
            {activeConversation && activeConversation.messages.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTED_PROMPTS.slice(0, 3).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => sendMessage(p)}
                    className="px-2.5 py-1 rounded-md border border-[#E5E8ED] dark:border-[#262E3D] text-xs text-[#697386] hover:border-[#E87524] hover:text-[#252A34] dark:hover:text-white cursor-pointer"
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-end gap-2.5">
              <textarea
                rows={2}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask NexusIQ Copilot about engineering health, delivery risks, PR delays, or CI/CD builds... (Enter to send)"
                className="flex-1 px-3 py-2 text-[13px] rounded-lg border border-[#E5E8ED] dark:border-[#262E3D] bg-white dark:bg-[#161B24] text-[#252A34] dark:text-[#F1F4F9] placeholder:text-[#9299A5] focus:outline-none focus:ring-2 focus:ring-[#E87524]/30 focus:border-[#E87524] resize-none"
              />
              <Button onClick={() => sendMessage(input)} disabled={!input.trim() || loading}>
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
