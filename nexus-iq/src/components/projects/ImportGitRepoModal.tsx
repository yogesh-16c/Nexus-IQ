import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  FileCode2,
  FolderGit2,
  GitBranch,
  Loader2,
  Plus,
  Search,
  Star,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  githubImportService,
  ImportedRepoPreview,
  parseGitHubRepoUrl,
} from '@/src/services/githubImportService';
import { projectService } from '@/src/services/projectService';
import { useWorkspace } from '@/src/context/WorkspaceContext';
import { useAuth } from '@/src/context/AuthContext';
import { useNotifications } from '@/src/context/NotificationContext';
import { GitNamespace, Project } from '@/src/types/project';
import { cn, formatRelativeTime } from '@/src/lib/utils';

interface ImportGitRepoModalProps {
  open: boolean;
  onClose: () => void;
  onImported?: (project: Project) => void;
}

function GitHubMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

const LANG_COLORS = ['#3B82F6', '#8B5CF6', '#EE7444', '#10B981', '#F59E0B', '#EC4899'];

export function ImportGitRepoModal({ open, onClose, onImported }: ImportGitRepoModalProps) {
  const { setProjects } = useWorkspace();
  const { session } = useAuth();
  const { pushToast } = useNotifications();

  const [repoUrl, setRepoUrl] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [namespaces, setNamespaces] = useState<GitNamespace[]>(() =>
    githubImportService.getSavedNamespaces()
  );
  const [selectedNsId, setSelectedNsId] = useState<string>('');
  const [nsDropdownOpen, setNsDropdownOpen] = useState(false);

  const [showConnectForm, setShowConnectForm] = useState(false);
  const [connectInput, setConnectInput] = useState('');
  const [connecting, setConnecting] = useState(false);

  const [loadingRepo, setLoadingRepo] = useState(false);
  const [importingFinal, setImportingFinal] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [preview, setPreview] = useState<ImportedRepoPreview | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const saved = githubImportService.getSavedNamespaces();
    setNamespaces(saved);
    if (saved.length > 0 && !selectedNsId) {
      setSelectedNsId(saved[0].id);
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, selectedNsId]);

  useEffect(() => {
    if (!nsDropdownOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setNsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [nsDropdownOpen]);

  const activeNamespace = useMemo(
    () => namespaces.find((n) => n.id === selectedNsId) || null,
    [namespaces, selectedNsId]
  );

  const filteredRepos = useMemo(() => {
    if (!activeNamespace) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeNamespace.repos;
    return activeNamespace.repos.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.fullName.toLowerCase().includes(q) ||
        r.language.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
    );
  }, [activeNamespace, searchQuery]);

  if (!open) return null;

  const handleClose = () => {
    setErrorMsg(null);
    setPreview(null);
    setShowConnectForm(false);
    setNsDropdownOpen(false);
    setIsDragging(false);
    onClose();
  };

  const handleLoadFromUrl = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const parsed = parseGitHubRepoUrl(repoUrl);
    if (!parsed) {
      setErrorMsg('Enter a valid GitHub repository URL (for example: https://github.com/vercel/next.js or owner/repo).');
      return;
    }
    setErrorMsg(null);
    setLoadingRepo(true);
    try {
      const data = await githubImportService.fetchRepoPreview(parsed.owner, parsed.repo);
      setPreview(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load repository from GitHub.');
    } finally {
      setLoadingRepo(false);
    }
  };

  const handleConnectNamespace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!connectInput.trim()) return;
    setErrorMsg(null);
    setConnecting(true);
    try {
      const ns = await githubImportService.connectNamespace(connectInput);
      const updated = githubImportService.getSavedNamespaces();
      setNamespaces(updated);
      setSelectedNsId(ns.id);
      setShowConnectForm(false);
      setConnectInput('');
      pushToast({
        title: `Connected @${ns.login}`,
        description: `Loaded ${ns.repos.length} public GitHub repositories.`,
        variant: 'success',
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not connect GitHub account.');
    } finally {
      setConnecting(false);
    }
  };

  const handleSelectRepo = async (owner: string, repo: string) => {
    setErrorMsg(null);
    setLoadingRepo(true);
    try {
      const data = await githubImportService.fetchRepoPreview(owner, repo);
      setPreview(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not fetch repository files.');
    } finally {
      setLoadingRepo(false);
    }
  };

  const handleFilesSelected = async (fileList: FileList | null, label: string) => {
    if (!fileList || fileList.length === 0) return;
    setErrorMsg(null);
    setLoadingRepo(true);
    try {
      const data = await githubImportService.buildPreviewFromFileList(Array.from(fileList), label);
      setPreview(data);
    } catch {
      setErrorMsg('Could not read selected files. Please try again.');
    } finally {
      setLoadingRepo(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (folderInputRef.current) folderInputRef.current.value = '';
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    setErrorMsg(null);
    setLoadingRepo(true);
    try {
      const files = await githubImportService.collectDroppedFiles(e.dataTransfer);
      if (files.length === 0) {
        setErrorMsg('No source files detected in what you dropped.');
        return;
      }
      const data = await githubImportService.buildPreviewFromFileList(files, 'dropped-project');
      setPreview(data);
    } catch {
      setErrorMsg('Could not read dropped project files.');
    } finally {
      setLoadingRepo(false);
    }
  };

  const handleConfirmImport = () => {
    if (!preview) return;
    setImportingFinal(true);
    try {
      const { projects: updated, created } = projectService.importProject({
        name: preview.name,
        description: preview.description,
        repository: preview.repository,
        owner: session?.user.name || 'Elena Vance',
        teamId: 'team-platform',
        sourceType: preview.sourceType,
        importedUrl: preview.importedUrl,
        defaultBranch: preview.defaultBranch,
        primaryLanguage: preview.primaryLanguage,
        sourceFileCount: preview.totalFiles,
        sourceFiles: preview.sourceFiles,
      });
      setProjects(updated);
      pushToast({
        title: `Imported ${created.name}`,
        description: `Saved ${preview.totalFiles} source ${preview.totalFiles === 1 ? 'file' : 'files'} to your workspace.`,
        variant: 'success',
      });
      onImported?.(created);
      handleClose();
    } finally {
      setImportingFinal(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-git-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-[3px]"
      onClick={handleClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          if (e.currentTarget === e.target) setIsDragging(false);
        }}
        onDrop={handleDrop}
        className={cn(
          'relative w-full max-w-[820px] rounded-2xl bg-[#0A0A0A] border border-[#262626] text-[#FAFAFA] shadow-2xl p-5 sm:p-7 max-h-[92vh] overflow-y-auto transition-colors',
          isDragging && 'border-[#3B82F6] ring-2 ring-[#3B82F6]/30'
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2 id="import-git-title" className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            Import Git Repository
          </h2>
          <button
            type="button"
            aria-label="Close import modal"
            onClick={handleClose}
            className="p-1.5 rounded-lg text-[#888888] hover:text-white hover:bg-[#1A1A1A] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Repository URL Input (Deploy button intentionally omitted) */}
        <form onSubmit={handleLoadFromUrl} className="mb-3.5">
          <div className="relative flex items-center">
            <Plus className="w-4 h-4 text-[#737373] absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              value={repoUrl}
              onChange={(e) => {
                setRepoUrl(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="Enter a git repository URL..."
              aria-label="Enter a git repository URL"
              className="w-full h-11 pl-10 pr-24 rounded-lg bg-[#0D0D0D] border border-[#2A2A2A] text-sm text-white placeholder:text-[#737373] focus:outline-none focus:border-[#525252] transition-colors"
            />
            {repoUrl.trim().length > 0 && (
              <button
                type="submit"
                disabled={loadingRepo}
                className="absolute right-1.5 h-8 px-3 rounded-md bg-[#262626] hover:bg-[#333333] text-xs font-medium text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
              >
                {loadingRepo ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <>
                    <span>Import</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            )}
          </div>
        </form>

        {/* Namespace Selector + Search Row */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 mb-4">
          <div ref={dropdownRef} className="relative sm:col-span-4">
            <button
              type="button"
              onClick={() => setNsDropdownOpen((o) => !o)}
              className="w-full h-10 px-3 rounded-lg bg-[#0D0D0D] border border-[#2A2A2A] hover:border-[#404040] flex items-center justify-between gap-2 text-sm text-[#A3A3A3] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2 min-w-0">
                <Search className="w-4 h-4 text-[#737373] shrink-0" />
                <span className={cn('truncate', activeNamespace ? 'text-white' : 'text-[#888888]')}>
                  {activeNamespace ? activeNamespace.login : 'Select a Git Namespace'}
                </span>
              </span>
              <ChevronDown className="w-4 h-4 text-[#737373] shrink-0" />
            </button>

            {nsDropdownOpen && (
              <div className="absolute left-0 right-0 mt-1.5 z-20 rounded-lg bg-[#141414] border border-[#2E2E2E] shadow-xl py-1 overflow-hidden">
                {namespaces.length > 0 ? (
                  namespaces.map((ns) => (
                    <button
                      key={ns.id}
                      type="button"
                      onClick={() => {
                        setSelectedNsId(ns.id);
                        setPreview(null);
                        setShowConnectForm(false);
                        setNsDropdownOpen(false);
                      }}
                      className={cn(
                        'w-full px-3 py-2 text-left text-sm flex items-center justify-between gap-2 hover:bg-[#222222] transition-colors cursor-pointer',
                        selectedNsId === ns.id ? 'text-white bg-[#1E1E1E]' : 'text-[#D4D4D4]'
                      )}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <GitHubMark className="w-3.5 h-3.5 text-[#A3A3A3] shrink-0" />
                        <span className="truncate">{ns.login}</span>
                      </span>
                      <span className="text-[11px] text-[#737373] shrink-0">{ns.repos.length} repos</span>
                    </button>
                  ))
                ) : (
                  <div className="px-3 py-2 text-xs text-[#737373]">No GitHub account connected yet</div>
                )}
                <div className="border-t border-[#262626] mt-1 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setNsDropdownOpen(false);
                      setPreview(null);
                      setShowConnectForm(true);
                    }}
                    className="w-full px-3 py-2 text-left text-xs font-medium text-[#60A5FA] hover:bg-[#222222] flex items-center gap-2 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Connect GitHub Account</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="relative sm:col-span-8">
            <Search className="w-4 h-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search"
              aria-label="Search repositories"
              className="w-full h-10 pl-10 pr-3 rounded-lg bg-[#0D0D0D] border border-[#2A2A2A] text-sm text-white placeholder:text-[#737373] focus:outline-none focus:border-[#525252] transition-colors"
            />
          </div>
        </div>

        {/* Inline Error Message */}
        {errorMsg && (
          <div className="mb-3 px-3.5 py-2.5 rounded-lg bg-[#2A1215] border border-[#5C2026] text-xs text-[#FCA5A5] flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#F87171]" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Main Panel Box */}
        <div
          className={cn(
            'rounded-xl border border-[#262626] bg-[#0B0B0B] min-h-[265px] flex flex-col overflow-hidden transition-colors',
            isDragging && 'border-[#3B82F6] bg-[#0F172A]/60'
          )}
        >
          {isDragging ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-3">
              <UploadCloud className="w-10 h-10 text-[#60A5FA]" />
              <p className="text-sm font-medium text-white">Drop your project files or folder here to import</p>
              <p className="text-xs text-[#888888]">Source files will be scanned locally in your browser.</p>
            </div>
          ) : loadingRepo ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-3">
              <Loader2 className="w-7 h-7 text-[#60A5FA] animate-spin" />
              <p className="text-sm font-medium text-white">Reading source files...</p>
              <p className="text-xs text-[#888888]">Fetching repository details and file tree.</p>
            </div>
          ) : preview ? (
            <div className="p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#222222]">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPreview(null)}
                      className="p-1 rounded-md text-[#888888] hover:text-white hover:bg-[#1E1E1E] cursor-pointer"
                      aria-label="Back to repository list"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <FolderGit2 className="w-4 h-4 text-[#60A5FA] shrink-0" />
                    <h3 className="text-sm sm:text-base font-semibold text-white truncate">{preview.repository}</h3>
                  </div>
                  <p className="text-xs text-[#A3A3A3] pl-7 line-clamp-2">{preview.description}</p>
                </div>
                <div className="flex items-center gap-2 text-xs text-[#A3A3A3] pl-7 sm:pl-0">
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#171717] border border-[#2A2A2A]">
                    <GitBranch className="w-3 h-3" />
                    {preview.defaultBranch}
                  </span>
                  <span className="px-2 py-1 rounded-md bg-[#171717] border border-[#2A2A2A] tabular-nums">
                    {preview.totalFiles} files
                  </span>
                </div>
              </div>

              {preview.languageBreakdown.length > 0 && (
                <div className="space-y-2">
                  <div className="h-2 w-full rounded-full overflow-hidden flex bg-[#1A1A1A]">
                    {preview.languageBreakdown.map((lang, idx) => (
                      <div
                        key={lang.label}
                        style={{
                          width: `${lang.pct}%`,
                          backgroundColor: LANG_COLORS[idx % LANG_COLORS.length],
                        }}
                        title={`${lang.label}: ${lang.pct}%`}
                      />
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-3 text-[11px] text-[#A3A3A3]">
                    {preview.languageBreakdown.map((lang, idx) => (
                      <span key={lang.label} className="inline-flex items-center gap-1.5">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: LANG_COLORS[idx % LANG_COLORS.length] }}
                        />
                        {lang.label} ({lang.pct}%)
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
                  Source Files Preview ({Math.min(preview.sourceFiles.length, 200)} of {preview.totalFiles})
                </div>
                <div className="max-h-[155px] overflow-y-auto rounded-lg border border-[#222222] bg-[#080808] divide-y divide-[#1A1A1A]">
                  {preview.sourceFiles.length === 0 ? (
                    <div className="p-4 text-xs text-[#737373] text-center">
                      Repository details loaded (file tree unavailable). You can still import this project.
                    </div>
                  ) : (
                    preview.sourceFiles.slice(0, 60).map((file) => (
                      <div key={file.path} className="px-3 py-1.5 flex items-center justify-between gap-2 text-xs">
                        <span className="flex items-center gap-2 min-w-0 text-[#D4D4D4] font-mono">
                          <FileCode2 className="w-3.5 h-3.5 text-[#737373] shrink-0" />
                          <span className="truncate">{file.path}</span>
                        </span>
                        {file.size !== undefined && (
                          <span className="text-[11px] text-[#737373] shrink-0 tabular-nums">
                            {file.size < 1024 ? `${file.size} B` : `${(file.size / 1024).toFixed(1)} KB`}
                          </span>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setPreview(null)}
                  className="h-9 px-3.5 rounded-lg border border-[#2E2E2E] text-xs font-medium text-[#D4D4D4] hover:bg-[#1A1A1A] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={importingFinal}
                  onClick={handleConfirmImport}
                  className="h-9 px-4 rounded-lg bg-white hover:bg-[#E5E5E5] text-black text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Import Project into NexusIQ</span>
                </button>
              </div>
            </div>
          ) : showConnectForm ? (
            <form
              onSubmit={handleConnectNamespace}
              className="flex-1 flex flex-col items-center justify-center p-6 sm:p-8 text-center max-w-md mx-auto gap-4"
            >
              <GitHubMark className="w-8 h-8 text-white" />
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-white">Connect a GitHub Account or Organization</h3>
                <p className="text-xs text-[#888888]">
                  Enter a public GitHub username or org name to browse and import its repositories.
                </p>
              </div>
              <input
                type="text"
                autoFocus
                value={connectInput}
                onChange={(e) => setConnectInput(e.target.value)}
                placeholder="e.g. vercel, facebook, or your username"
                className="w-full h-10 px-3.5 rounded-lg bg-[#111111] border border-[#333333] text-sm text-white placeholder:text-[#737373] focus:outline-none focus:border-[#60A5FA]"
              />
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowConnectForm(false);
                    setErrorMsg(null);
                  }}
                  className="h-9 px-3.5 rounded-lg border border-[#2E2E2E] text-xs font-medium text-[#D4D4D4] hover:bg-[#1A1A1A] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={connecting || !connectInput.trim()}
                  className="h-9 px-4 rounded-lg bg-[#2B3137] hover:bg-[#3A4149] border border-[#444C56] text-xs font-semibold text-white inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {connecting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <GitHubMark className="w-3.5 h-3.5" />}
                  <span>Connect Account</span>
                </button>
              </div>
            </form>
          ) : activeNamespace ? (
            <div className="divide-y divide-[#1E1E1E] max-h-[300px] overflow-y-auto">
              {filteredRepos.length === 0 ? (
                <div className="p-10 text-center text-xs text-[#888888]">
                  No repositories in <span className="text-white font-medium">{activeNamespace.login}</span> match &ldquo;{searchQuery}&rdquo;.
                </div>
              ) : (
                filteredRepos.map((repo) => (
                  <div
                    key={repo.id}
                    className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#141414] transition-colors"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2 text-sm">
                        <GitHubMark className="w-3.5 h-3.5 text-[#A3A3A3] shrink-0" />
                        <span className="font-medium text-white truncate">{repo.name}</span>
                        <span className="text-[11px] px-1.5 py-0.5 rounded bg-[#1C1C1C] border border-[#2E2E2E] text-[#A3A3A3]">
                          {repo.language}
                        </span>
                        <span className="text-[11px] text-[#737373] inline-flex items-center gap-1 tabular-nums">
                          <Star className="w-3 h-3" />
                          {repo.stargazersCount}
                        </span>
                        <span className="text-[11px] text-[#666666] hidden sm:inline">
                          · {formatRelativeTime(repo.updatedAt)}
                        </span>
                      </div>
                      <p className="text-xs text-[#888888] truncate pl-5">{repo.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectRepo(repo.owner, repo.name)}
                      className="h-8 px-3.5 rounded-md bg-white hover:bg-[#E5E5E5] text-black text-xs font-semibold shrink-0 self-start sm:self-center cursor-pointer transition-colors"
                    >
                      Import
                    </button>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center gap-6">
              <p className="text-sm sm:text-[15px] font-semibold text-white max-w-md leading-relaxed">
                Install the GitHub application for the accounts you wish to Import from to continue
              </p>
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setShowConnectForm(true);
                }}
                className="h-10 px-5 rounded-lg bg-[#2B3137] hover:bg-[#3A4149] border border-[#444C56] text-sm font-semibold text-white inline-flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <GitHubMark className="w-4 h-4 text-white" />
                <span>Install</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer Drag & Drop / File or Folder Chooser */}
        <p className="mt-4 text-center text-xs text-[#888888]">
          You can also drag and drop your project, or choose a{' '}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="text-[#3B82F6] hover:text-[#60A5FA] hover:underline font-medium cursor-pointer"
          >
            file
          </button>{' '}
          or a{' '}
          <button
            type="button"
            onClick={() => folderInputRef.current?.click()}
            className="text-[#3B82F6] hover:text-[#60A5FA] hover:underline font-medium cursor-pointer"
          >
            folder
          </button>
          .
        </p>

        {/* Hidden Inputs */}
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => handleFilesSelected(e.target.files, 'uploaded-files')}
        />
        <input
          ref={folderInputRef}
          type="file"
          multiple
          className="hidden"
          {...({ webkitdirectory: '', directory: '' } as React.InputHTMLAttributes<HTMLInputElement>)}
          onChange={(e) => handleFilesSelected(e.target.files, 'uploaded-folder')}
        />
      </div>
    </div>
  );
}
