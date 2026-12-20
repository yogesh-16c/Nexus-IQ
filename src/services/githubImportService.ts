import { STORAGE_KEYS } from '@/src/lib/constants';
import { safeJsonParse } from '@/src/lib/utils';
import { GitNamespace, GitRepoSummary, ImportedSourceFile } from '@/src/types/project';

export interface ImportedRepoPreview {
  name: string;
  repository: string;
  description: string;
  sourceType: 'github' | 'local';
  importedUrl?: string;
  defaultBranch: string;
  primaryLanguage: string;
  totalFiles: number;
  sourceFiles: ImportedSourceFile[];
  languageBreakdown: Array<{ label: string; count: number; pct: number }>;
}

const EXTENSION_LANGUAGE_MAP: Record<string, string> = {
  ts: 'TypeScript',
  tsx: 'TypeScript',
  js: 'JavaScript',
  jsx: 'JavaScript',
  mjs: 'JavaScript',
  cjs: 'JavaScript',
  py: 'Python',
  java: 'Java',
  kt: 'Kotlin',
  go: 'Go',
  rs: 'Rust',
  rb: 'Ruby',
  php: 'PHP',
  cs: 'C#',
  cpp: 'C++',
  c: 'C',
  h: 'C/C++',
  css: 'CSS',
  scss: 'SCSS',
  html: 'HTML',
  vue: 'Vue',
  svelte: 'Svelte',
  json: 'JSON',
  yaml: 'YAML',
  yml: 'YAML',
  md: 'Markdown',
  sql: 'SQL',
  sh: 'Shell',
  swift: 'Swift',
  dart: 'Dart',
};

const TEXT_EXTENSIONS = new Set([
  'ts',
  'tsx',
  'js',
  'jsx',
  'mjs',
  'cjs',
  'py',
  'java',
  'kt',
  'go',
  'rs',
  'rb',
  'php',
  'cs',
  'cpp',
  'c',
  'h',
  'css',
  'scss',
  'html',
  'vue',
  'svelte',
  'json',
  'yaml',
  'yml',
  'md',
  'txt',
  'sql',
  'sh',
  'env',
  'toml',
  'xml',
]);

function getExtension(filePath: string): string {
  const parts = filePath.split('/').pop()?.split('.') || [];
  if (parts.length < 2) return '';
  return (parts.pop() || '').toLowerCase();
}

export function computeLanguageBreakdown(
  files: ImportedSourceFile[]
): Array<{ label: string; count: number; pct: number }> {
  const counts = new Map<string, number>();
  let total = 0;
  for (const f of files) {
    if (f.type !== 'file') continue;
    const ext = f.extension || getExtension(f.path);
    const lang = EXTENSION_LANGUAGE_MAP[ext];
    if (!lang) continue;
    counts.set(lang, (counts.get(lang) || 0) + 1);
    total += 1;
  }
  if (total === 0) return [];
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([label, count]) => ({
      label,
      count,
      pct: Math.max(1, Math.round((count / total) * 100)),
    }));
}

export function parseGitHubRepoUrl(raw: string): { owner: string; repo: string } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // SSH format: git@github.com:owner/repo.git
  const sshMatch = trimmed.match(/^git@github\.com:([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?\/?$/i);
  if (sshMatch) {
    return { owner: sshMatch[1], repo: sshMatch[2] };
  }

  // Shorthand format: owner/repo
  const shortMatch = trimmed.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?\/?$/);
  if (shortMatch && !trimmed.includes('://')) {
    return { owner: shortMatch[1], repo: shortMatch[2] };
  }

  // HTTPS / HTTP URL
  try {
    const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const url = new URL(withProto);
    if (url.hostname.toLowerCase() !== 'github.com' && url.hostname.toLowerCase() !== 'www.github.com') {
      return null;
    }
    const segs = url.pathname.split('/').filter(Boolean);
    if (segs.length < 2) return null;
    const owner = segs[0];
    const repo = segs[1].replace(/\.git$/i, '');
    if (!/^[A-Za-z0-9_.-]+$/.test(owner) || !/^[A-Za-z0-9_.-]+$/.test(repo)) {
      return null;
    }
    return { owner, repo };
  } catch {
    return null;
  }
}

export const githubImportService = {
  getSavedNamespaces(): GitNamespace[] {
    return safeJsonParse<GitNamespace[]>(localStorage.getItem(STORAGE_KEYS.GIT_NAMESPACES), []);
  },

  saveNamespaces(list: GitNamespace[]): GitNamespace[] {
    localStorage.setItem(STORAGE_KEYS.GIT_NAMESPACES, JSON.stringify(list));
    return list;
  },

  async connectNamespace(rawLogin: string): Promise<GitNamespace> {
    const login = rawLogin.trim().replace(/^@/, '').replace(/^https?:\/\/github\.com\//i, '').split('/')[0];
    if (!login || !/^[A-Za-z0-9_.-]+$/.test(login)) {
      throw new Error('Enter a valid GitHub username or organization name.');
    }

    const profileRes = await fetch(`https://api.github.com/users/${encodeURIComponent(login)}`, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (profileRes.status === 404) {
      throw new Error(`No GitHub account found for "${login}". Check the spelling and try again.`);
    }
    if (profileRes.status === 403) {
      throw new Error('GitHub public API rate limit reached. Please wait a moment and try again.');
    }
    if (!profileRes.ok) {
      throw new Error(`Could not load GitHub account "${login}".`);
    }
    const profile = (await profileRes.json()) as {
      id: number;
      login: string;
      type: string;
      avatar_url?: string;
    };

    const reposEndpoint =
      profile.type === 'Organization'
        ? `https://api.github.com/orgs/${encodeURIComponent(profile.login)}/repos?sort=updated&per_page=30`
        : `https://api.github.com/users/${encodeURIComponent(profile.login)}/repos?sort=updated&per_page=30`;

    const reposRes = await fetch(reposEndpoint, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!reposRes.ok) {
      throw new Error(`Found "${profile.login}", but could not fetch repositories.`);
    }
    const rawRepos = (await reposRes.json()) as Array<{
      id: number;
      name: string;
      full_name: string;
      owner: { login: string };
      description: string | null;
      html_url: string;
      default_branch: string;
      language: string | null;
      stargazers_count: number;
      private: boolean;
      updated_at: string;
    }>;

    const repos: GitRepoSummary[] = rawRepos.map((r) => ({
      id: r.id,
      name: r.name,
      fullName: r.full_name,
      owner: r.owner.login,
      description: r.description || 'GitHub repository',
      htmlUrl: r.html_url,
      defaultBranch: r.default_branch || 'main',
      language: r.language || 'Mixed',
      stargazersCount: r.stargazers_count || 0,
      private: Boolean(r.private),
      updatedAt: r.updated_at,
    }));

    const ns: GitNamespace = {
      id: `ns-${profile.login.toLowerCase()}`,
      login: profile.login,
      type: profile.type === 'Organization' ? 'org' : 'user',
      avatarUrl: profile.avatar_url,
      repos,
      connectedAt: new Date().toISOString(),
    };

    const existing = githubImportService.getSavedNamespaces().filter((n) => n.id !== ns.id);
    githubImportService.saveNamespaces([ns, ...existing]);
    return ns;
  },

  async fetchRepoPreview(owner: string, repo: string): Promise<ImportedRepoPreview> {
    const repoRes = await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`, {
      headers: { Accept: 'application/vnd.github+json' },
    });

    if (repoRes.status === 404) {
      throw new Error(`Repository "${owner}/${repo}" was not found or is private.`);
    }
    if (repoRes.status === 403) {
      throw new Error('GitHub public API rate limit reached. Try again shortly or upload your project folder.');
    }
    if (!repoRes.ok) {
      throw new Error(`Failed to fetch repository "${owner}/${repo}".`);
    }

    const meta = (await repoRes.json()) as {
      name: string;
      full_name: string;
      description: string | null;
      html_url: string;
      default_branch: string;
      language: string | null;
    };

    const branch = meta.default_branch || 'main';
    let sourceFiles: ImportedSourceFile[] = [];
    let totalFiles = 0;

    try {
      const treeRes = await fetch(
        `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
        { headers: { Accept: 'application/vnd.github+json' } }
      );
      if (treeRes.ok) {
        const treeData = (await treeRes.json()) as {
          tree?: Array<{ path: string; type: 'blob' | 'tree'; size?: number }>;
        };
        const entries = treeData.tree || [];
        const fileEntries = entries.filter(
          (e) =>
            e.type === 'blob' &&
            !e.path.startsWith('node_modules/') &&
            !e.path.includes('/node_modules/') &&
            !e.path.startsWith('.git/')
        );
        totalFiles = fileEntries.length;
        sourceFiles = fileEntries.slice(0, 200).map((e) => ({
          path: e.path,
          type: 'file',
          size: e.size,
          extension: getExtension(e.path),
        }));
      }
    } catch {
      // Non-fatal: still import repo metadata even if tree lookup fails
    }

    const breakdown = computeLanguageBreakdown(sourceFiles);
    return {
      name: meta.name,
      repository: meta.full_name,
      description: meta.description || `Imported from GitHub (${meta.full_name}).`,
      sourceType: 'github',
      importedUrl: meta.html_url,
      defaultBranch: branch,
      primaryLanguage: meta.language || breakdown[0]?.label || 'Mixed',
      totalFiles: totalFiles || sourceFiles.length,
      sourceFiles,
      languageBreakdown: breakdown,
    };
  },

  async fetchGitHubFileContent(repository: string, branch: string, filePath: string): Promise<string> {
    const [owner, repo] = repository.split('/');
    if (!owner || !repo) throw new Error('Invalid repository reference.');
    const encodedPath = filePath.split('/').map(encodeURIComponent).join('/');
    const res = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodedPath}?ref=${encodeURIComponent(branch)}`,
      { headers: { Accept: 'application/vnd.github+json' } }
    );
    if (!res.ok) {
      throw new Error('Could not load file contents from GitHub.');
    }
    const data = (await res.json()) as { content?: string; encoding?: string; size?: number };
    if (data.encoding === 'base64' && data.content) {
      const cleaned = data.content.replace(/\n/g, '');
      const binary = atob(cleaned);
      const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
      return new TextDecoder('utf-8').decode(bytes);
    }
    return 'Preview unavailable for this file type (binary or too large).';
  },

  async buildPreviewFromFileList(files: File[], fallbackName = 'imported-project'): Promise<ImportedRepoPreview> {
    const valid = files.filter((f) => {
      const rel = (f as File & { webkitRelativePath?: string }).webkitRelativePath || f.name;
      return !rel.includes('node_modules/') && !rel.startsWith('.git/') && !rel.includes('/.git/');
    });
    const list = valid.length > 0 ? valid : files;
    const firstRel = (list[0] as File & { webkitRelativePath?: string } | undefined)?.webkitRelativePath || '';
    const inferredRoot = firstRel.includes('/') ? firstRel.split('/')[0] : fallbackName;

    const sourceFiles: ImportedSourceFile[] = [];
    let previewsStored = 0;

    for (const file of list.slice(0, 200)) {
      const rel = (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name;
      const cleanPath = firstRel.includes('/') && rel.startsWith(`${inferredRoot}/`) ? rel.slice(inferredRoot.length + 1) : rel;
      const ext = getExtension(cleanPath);
      let preview: string | undefined;
      if (previewsStored < 15 && TEXT_EXTENSIONS.has(ext) && file.size > 0 && file.size <= 16000) {
        try {
          preview = (await file.text()).slice(0, 4000);
          previewsStored += 1;
        } catch {
          preview = undefined;
        }
      }
      sourceFiles.push({
        path: cleanPath,
        type: 'file',
        size: file.size,
        extension: ext,
        preview,
      });
    }

    const breakdown = computeLanguageBreakdown(sourceFiles);
    return {
      name: inferredRoot || 'imported-project',
      repository: `local/${(inferredRoot || 'imported-project').toLowerCase().replace(/[^a-z0-9-]+/g, '-')}`,
      description: `Imported ${list.length} local source ${list.length === 1 ? 'file' : 'files'} into NexusIQ.`,
      sourceType: 'local',
      defaultBranch: 'local',
      primaryLanguage: breakdown[0]?.label || 'Mixed',
      totalFiles: list.length,
      sourceFiles,
      languageBreakdown: breakdown,
    };
  },

  async collectDroppedFiles(dataTransfer: DataTransfer): Promise<File[]> {
    const items = dataTransfer.items;
    if (!items || items.length === 0) {
      return Array.from(dataTransfer.files || []);
    }

    const collected: File[] = [];

    const readEntry = (entry: FileSystemEntry, prefix = ''): Promise<void> => {
      return new Promise((resolve) => {
        if (entry.isFile) {
          (entry as FileSystemFileEntry).file(
            (file) => {
              const path = prefix ? `${prefix}/${file.name}` : file.name;
              Object.defineProperty(file, 'webkitRelativePath', {
                value: path,
                configurable: true,
              });
              collected.push(file);
              resolve();
            },
            () => resolve()
          );
        } else if (entry.isDirectory) {
          if (entry.name === 'node_modules' || entry.name === '.git') {
            resolve();
            return;
          }
          const reader = (entry as FileSystemDirectoryEntry).createReader();
          const readBatch = () => {
            reader.readEntries(
              async (entries) => {
                if (!entries || entries.length === 0) {
                  resolve();
                  return;
                }
                const nextPrefix = prefix ? `${prefix}/${entry.name}` : entry.name;
                for (const child of entries) {
                  if (collected.length >= 250) break;
                  await readEntry(child, nextPrefix);
                }
                if (collected.length < 250) {
                  readBatch();
                } else {
                  resolve();
                }
              },
              () => resolve()
            );
          };
          readBatch();
        } else {
          resolve();
        }
      });
    };

    const entries: FileSystemEntry[] = [];
    for (let i = 0; i < items.length; i++) {
      const entry = items[i].webkitGetAsEntry?.();
      if (entry) entries.push(entry);
    }

    if (entries.length === 0) {
      return Array.from(dataTransfer.files || []);
    }

    for (const entry of entries) {
      await readEntry(entry, '');
    }
    return collected;
  },
};
