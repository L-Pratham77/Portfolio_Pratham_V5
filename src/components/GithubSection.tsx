import React, { useEffect, useState } from 'react';
import { ExternalLink, GitFork, Github, Star, Terminal } from 'lucide-react';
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

const FALLBACK_REPOS: GitHubRepo[] = [
  {
    id: 1,
    name: '3-DOF-Delta-Parallel-Robot',
    description:
      'STM32F411CEU6 bare-metal kinematics, MATLAB Simscape validation & Python UDP teleoperation dashboard.',
    html_url: PROFILE.github,
    language: 'C++ / Python',
    stargazers_count: 0,
    forks_count: 0,
  },
  {
    id: 2,
    name: 'XAI-Autonomous-Agri-Rover',
    description:
      'Multi-node ROS2 rover with YOLOv8n detection, SE-ResNet18 crop diagnosis & LIME explainability.',
    html_url: PROFILE.github,
    language: 'Python / ROS2',
    stargazers_count: 0,
    forks_count: 0,
  },
  {
    id: 3,
    name: 'Quantum-ML-Qiskit-Suite',
    description:
      'Quantum SVM (ZZFeatureMap), SWAP-test Quantum KNN, and Variational Quantum Classifiers on IBM Qiskit.',
    html_url: PROFILE.github,
    language: 'Python / Qiskit',
    stargazers_count: 0,
    forks_count: 0,
  },
];

export const GithubSection: React.FC = () => {
  const [profile, setProfile] = useState<GitHubProfile | null>(null);
  const [repos, setRepos] = useState<GitHubRepo[]>(FALLBACK_REPOS);
  const [status, setStatus] = useState<'loading' | 'live' | 'fallback'>('loading');

  useEffect(() => {
    const controller = new AbortController();
    let mounted = true;

    async function loadGitHub() {
      try {
        const [userRes, reposRes] = await Promise.all([
          fetch(`https://api.github.com/users/${PROFILE.githubUsername}`, {
            signal: controller.signal,
          }),
          fetch(
            `https://api.github.com/users/${PROFILE.githubUsername}/repos?sort=updated&per_page=6`,
            { signal: controller.signal }
          ),
        ]);

        if (!userRes.ok || !reposRes.ok) {
          throw new Error('GitHub API unavailable');
        }

        const userData = (await userRes.json()) as GitHubProfile;
        const reposData = (await reposRes.json()) as GitHubRepo[];

        if (!mounted) return;
        setProfile(userData);
        if (Array.isArray(reposData) && reposData.length > 0) {
          setRepos(reposData.slice(0, 6));
        }
        setStatus('live');
      } catch {
        if (!mounted) return;
        setStatus('fallback');
      }
    }

    loadGitHub();
    return () => {
      mounted = false;
      controller.abort();
    };
  }, []);

  return (
    <section id="github" className="section">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">SECTOR 07 // OPEN-SOURCE ARCHIVE</span>
          <h2 className="section-title">GitHub Telemetry</h2>
          <p className="section-subtitle">
            Live synchronization with <strong>@{PROFILE.githubUsername}</strong> repositories, robotics stacks, and experiments.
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
                    : 'CACHED ARCHIVE'}
              </span>
            </div>
            <p className="gh-bio">
              {profile?.bio ||
                'Electronics Instrumentation & Control (Minor CSE) | Robotics, STM32, ROS2, AI/ML & Quantum Computing'}
            </p>
          </div>

          <div className="gh-stats-row">
            <div className="gh-stat">
              <strong>{profile ? profile.public_repos : '—'}</strong>
              <span>Repos</span>
            </div>
            <div className="gh-stat">
              <strong>{profile ? profile.followers : '—'}</strong>
              <span>Followers</span>
            </div>
            <div className="gh-stat">
              <strong>{profile ? profile.following : '—'}</strong>
              <span>Following</span>
            </div>
          </div>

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
                {repo.description || 'Engineering repository on GitHub.'}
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
