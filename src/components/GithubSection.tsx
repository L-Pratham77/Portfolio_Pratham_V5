import React, { useCallback, useEffect, useState } from 'react';
import { ExternalLink, GitFork, Github, RefreshCw, Star, Terminal } from 'lucide-react';
import { PROFILE } from '../data/resumeData';

interface GitHubProfile {
  public_repos: number;
  followers: number;
  following: number;
  bio: string | null;
  avatar_url: string;
}

interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
}

interface CachedGitHubPayload {
  timestamp: number;
  profile: GitHubProfile | null;
  repos: GitHubRepo[];
}

const CACHE_KEY = 'ps-github-cache-v1';
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes to avoid GitHub 60 req/hr IP rate limit

const FALLBACK_PUBLIC_REPOS = 60;

const FALLBACK_REPOS: GitHubRepo[] = [
  {
    id: 101,
    name: 'Portfolio_Pratham_V5',
    description:
      'Interactive engineering portfolio and CV with custom 64-polygon 3D scroll assembly engine built in React & TypeScript.',
    html_url: 'https://github.com/L-Pratham77/Portfolio_Pratham_V5',
    language: 'TypeScript',
    stargazers_count: 0,
    forks_count: 0,
  },
  {
    id: 102,
    name: 'StockLedgerV1',
    description:
      'Pinned inventory tracking and stock ledger management web application.',
    html_url: 'https://github.com/L-Pratham77/StockLedgerV1',
    language: 'JavaScript',
    stargazers_count: 1,
    forks_count: 1,
  },
  {
    id: 103,
    name: 'ADB1',
    description:
      'Pinned Python automation, device bridging, and systems utility project.',
    html_url: 'https://github.com/L-Pratham77/ADB1',
    language: 'Python',
    stargazers_count: 1,
    forks_count: 0,
  },
  {
    id: 104,
    name: 'EMR-Integration1',
    description:
      'Electronic Medical Records (EMR) data integration and backend pipeline in Python.',
    html_url: 'https://github.com/L-Pratham77/EMR-Integration1',
    language: 'Python',
    stargazers_count: 0,
    forks_count: 0,
  },
  {
    id: 105,
    name: 'portfolio_project_git',
    description:
      'Projects extractor from GitHub repositories built for automated portfolio showcases.',
    html_url: 'https://github.com/L-Pratham77/portfolio_project_git',
    language: 'JavaScript',
    stargazers_count: 0,
    forks_count: 0,
  },
  {
    id: 106,
    name: 'Algorithms_1',
    description:
      'Pinned collection of core data structures and algorithm implementations.',
    html_url: 'https://github.com/L-Pratham77/Algorithms_1',
    language: 'C++ / Python',
    stargazers_count: 0,
    forks_count: 0,
  },
];

function readCache(): CachedGitHubPayload | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedGitHubPayload;
    if (
      typeof parsed?.timestamp === 'number' &&
      Date.now() - parsed.timestamp < CACHE_TTL_MS &&
      Array.isArray(parsed.repos) &&
      parsed.repos.length > 0
    ) {
      return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function writeCache(payload: CachedGitHubPayload): void {
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

export const GithubSection: React.FC = () => {
  const [profile, setProfile] = useState<GitHubProfile | null>(null);
  const [repos, setRepos] = useState<GitHubRepo[]>(FALLBACK_REPOS);
  const [status, setStatus] = useState<'loading' | 'live' | 'snapshot'>('loading');
  const [showChart, setShowChart] = useState(true);

  const loadGitHub = useCallback(async (forceRefresh = false, signal?: AbortSignal) => {
    if (!forceRefresh) {
      const cached = readCache();
      if (cached) {
        setProfile(cached.profile);
        setRepos(cached.repos);
        setStatus('live');
        return;
      }
    }

    setStatus('loading');

    const [userResult, reposResult] = await Promise.allSettled([
      fetch(`https://api.github.com/users/${PROFILE.githubUsername}`, {
        headers: { Accept: 'application/vnd.github+json' },
        signal,
      }),
      fetch(
        `https://api.github.com/users/${PROFILE.githubUsername}/repos?sort=updated&per_page=10`,
        {
          headers: { Accept: 'application/vnd.github+json' },
          signal,
        }
      ),
    ]);

    if (signal?.aborted) return;

    let liveProfile: GitHubProfile | null = null;
    let liveRepos: GitHubRepo[] | null = null;

    if (userResult.status === 'fulfilled' && userResult.value.ok) {
      const data = (await userResult.value.json()) as GitHubProfile;
      if (typeof data?.public_repos === 'number') {
        liveProfile = data;
      }
    }

    if (reposResult.status === 'fulfilled' && reposResult.value.ok) {
      const data = (await reposResult.value.json()) as GitHubRepo[];
      if (Array.isArray(data) && data.length > 0) {
        liveRepos = data.slice(0, 6);
      }
    }

    if (signal?.aborted) return;

    if (liveProfile || liveRepos) {
      const nextRepos = liveRepos ?? FALLBACK_REPOS;
      if (liveProfile) setProfile(liveProfile);
      setRepos(nextRepos);
      setStatus('live');
      writeCache({
        timestamp: Date.now(),
        profile: liveProfile,
        repos: nextRepos,
      });
    } else {
      setStatus('snapshot');
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadGitHub(false, controller.signal);
    return () => {
      controller.abort();
    };
  }, [loadGitHub]);

  const totalReposCount = profile ? profile.public_repos : FALLBACK_PUBLIC_REPOS;

  return (
    <section id="github" className="section">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">07 // GITHUB</span>
          <h2 className="section-title">GitHub Activity</h2>
          <p className="section-subtitle">
            Public repositories and code activity from <strong>@{PROFILE.githubUsername}</strong>.
          </p>
        </div>

        <div className="holo-panel github-profile-card">
          <img
            src={profile?.avatar_url ?? PROFILE.githubAvatar}
            alt="Pratham Sharma GitHub Avatar"
            className="gh-avatar"
            width={76}
            height={76}
          />
          <div className="gh-info">
            <div className="gh-handle-row">
              <h3>{PROFILE.githubUsername}</h3>
              <span className={`gh-sync-badge ${status}`}>
                <Terminal size={11} />
                {status === 'live'
                  ? 'LIVE SYNC'
                  : status === 'loading'
                    ? 'SYNCING...'
                    : 'VERIFIED SNAPSHOT'}
              </span>
            </div>
            <p className="gh-bio">
              {profile?.bio ||
                'Electronics Instrumentation & Control (Minor CSE) | Robotics, STM32, ROS2, AI/ML & Quantum Computing'}
            </p>
          </div>

          <div className="gh-stats-row">
            <div className="gh-stat">
              <strong>{totalReposCount}</strong>
              <span>Public Repos</span>
            </div>
            {profile ? (
              <>
                <div className="gh-stat">
                  <strong>{profile.followers}</strong>
                  <span>Followers</span>
                </div>
                <div className="gh-stat">
                  <strong>{profile.following}</strong>
                  <span>Following</span>
                </div>
              </>
            ) : (
              <div className="gh-stat">
                <strong>{repos.length}</strong>
                <span>Featured</span>
              </div>
            )}
          </div>

          <div className="gh-actions">
            <button
              type="button"
              className="control-btn"
              onClick={() => void loadGitHub(true)}
              aria-label="Refresh GitHub data"
              title="Refresh live GitHub stats"
              disabled={status === 'loading'}
            >
              <RefreshCw size={15} className={status === 'loading' ? 'spin-icon' : ''} />
            </button>
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              <Github size={16} />
              <span>Open GitHub</span>
              <ExternalLink size={13} />
            </a>
          </div>
        </div>

        {showChart && (
          <div className="holo-panel gh-contrib-card">
            <div className="panel-header">
              <span className="panel-code">ACTIVITY // CONTRIBUTION GRAPH</span>
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-inline accent"
              >
                <span>@{PROFILE.githubUsername}</span>
                <ExternalLink size={12} />
              </a>
            </div>
            <div className="gh-contrib-wrap">
              <img
                src={`https://ghchart.rshah.org/0284c7/${PROFILE.githubUsername}`}
                alt={`GitHub contribution chart for ${PROFILE.githubUsername}`}
                className="gh-contrib-img"
                loading="lazy"
                onError={() => setShowChart(false)}
              />
            </div>
          </div>
        )}

        <div className="repos-grid">
          {repos.map((repo) => (
            <a
              key={repo.id}
              href={repo.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="holo-panel repo-card"
            >
              <div className="repo-top">
                <h4 className="repo-name">{repo.name}</h4>
                <ExternalLink size={14} className="accent-icon" />
              </div>
              <p className="repo-desc">
                {repo.description || `Open-source repository by @${PROFILE.githubUsername}.`}
              </p>
              <div className="repo-meta">
                {repo.language && (
                  <span className="repo-lang">
                    <span className="lang-dot" />
                    {repo.language}
                  </span>
                )}
                <span className="repo-stat">
                  <Star size={12} /> {repo.stargazers_count}
                </span>
                <span className="repo-stat">
                  <GitFork size={12} /> {repo.forks_count}
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
