'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import styles from './console.module.css'

type AuthMode = 'signin' | 'signup'

type ConsoleUser = {
  id: number
  email: string
  name?: string | null
  role: string
  lastLogin: string | null
  createdAt: string
  updatedAt: string
}

type SessionPayload = {
  user: ConsoleUser
  sessionToken: string
}

type DashboardUser = ConsoleUser & {
  _count: {
    posts: number
  }
}

const tabs: Array<{ id: 'overview' | 'activity' | 'integrations'; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'activity', label: 'Activity' },
  { id: 'integrations', label: 'Integrations' },
]

const overviewStats = [
  { label: 'Active workspaces', value: '32', detail: '+6 this week' },
  { label: 'Live API consumers', value: '418', detail: '99.9% uptime' },
  { label: 'Latency (p95)', value: '132ms', detail: 'Edge cached' },
]

const activityFeed = [
  { title: 'New deployment promoted to production', meta: '09:48 UTC · rail-app', tag: 'deploy' },
  { title: 'API key rotated · console', meta: '09:22 UTC · security', tag: 'policy' },
  { title: 'Segment sync completed · people', meta: '08:57 UTC · data', tag: 'sync' },
]

const integrationTiles = [
  { title: 'Prisma Data Proxy', status: 'Connected' },
  { title: 'Edge Functions', status: 'Live' },
  { title: 'Realtime Feeds', status: 'Ready' },
  { title: 'Audit Trails', status: 'Enabled' },
]

const missionInsights = [
  { label: 'Team members', value: '∞', detail: 'Invite unlimited collaborators' },
  { label: 'Deploy cadence', value: '8 / wk', detail: 'Last deploy 2h ago' },
  { label: 'API uptime', value: '99.98%', detail: 'Across 14 regions' },
  { label: 'Launch runway', value: 'Day 21', detail: 'Alpha adoption sprint' },
]

const missionTimeline = [
  {
    title: 'Edge deployment promoted',
    meta: '10:42 UTC · rail-app',
    tag: 'Deploy',
  },
  {
    title: 'Policy sync completed',
    meta: '09:56 UTC · compliance',
    tag: 'Security',
  },
  {
    title: 'Segment push delivered',
    meta: '09:10 UTC · telemetry',
    tag: 'Data',
  },
]

const runwayTasks = [
  {
    title: 'Enable audit trails for console traffic',
    status: 'In progress',
  },
  {
    title: 'Invite design partners to workspace',
    status: 'Queued',
  },
  {
    title: 'Rotate API keys for automation bot',
    status: 'Ready',
  },
]

const initialFormState = { name: '', email: '', password: '' }

export default function LaunchConsole() {
  const [mode, setMode] = useState<AuthMode>('signin')
  const [form, setForm] = useState(initialFormState)
  const [session, setSession] = useState<SessionPayload | null>(null)
  const [activeTab, setActiveTab] = useState<typeof tabs[number]['id']>('overview')
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  )
  const [loading, setLoading] = useState(false)
  const [team, setTeam] = useState<DashboardUser[]>([])
  const [usersLoading, setUsersLoading] = useState(false)
  const [usersError, setUsersError] = useState<string | null>(null)

  const isAuthenticated = Boolean(session)
  const totalPosts = team.reduce((sum, member) => sum + (member._count?.posts ?? 0), 0)
  const liveInsights = [
    { label: 'Team members', value: team.length.toString().padStart(2, '0'), detail: 'Live identities' },
    { label: 'Posts shipped', value: totalPosts.toString().padStart(2, '0'), detail: 'API + marketing' },
    { label: 'Latency (p95)', value: '132ms', detail: 'Edge cached' },
    { label: 'Regions online', value: '14', detail: 'Global mesh' },
  ]
  const taskProgress = Math.min(92, 48 + team.length * 6)

  useEffect(() => {
    const stored = window.localStorage.getItem('projectOneSession')
    if (stored) {
      setSession(JSON.parse(stored))
    }
  }, [])

  useEffect(() => {
    if (!session || session.user.role !== 'admin') {
      setTeam([])
      setUsersError(null)
      return
    }

    const controller = new AbortController()
    const fetchUsers = async () => {
      try {
        setUsersLoading(true)
        setUsersError(null)
        const response = await fetch('/api/users', { signal: controller.signal })
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data?.error || 'Could not load users')
        }

        setTeam(data)
      } catch (error) {
        if ((error as Error).name === 'AbortError') return
        setUsersError(
          error instanceof Error ? error.message : 'Unable to load users right now.'
        )
      } finally {
        setUsersLoading(false)
      }
    }

    fetchUsers()

    return () => controller.abort()
  }, [session])

  const updateForm = (field: keyof typeof form, value: string) => {
    setForm((state) => ({ ...state, [field]: value }))
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLoading(true)
    setMessage(null)

    try {
      const endpoint = mode === 'signup' ? '/api/auth/signup' : '/api/auth/signin'
      const payload =
        mode === 'signup'
          ? { email: form.email, password: form.password, name: form.name }
          : { email: form.email, password: form.password }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data?.error || 'Something went wrong. Try again.')
      }

      const sessionPayload: SessionPayload = {
        user: data.user,
        sessionToken: data.sessionToken,
      }

      setSession(sessionPayload)
      window.localStorage.setItem('projectOneSession', JSON.stringify(sessionPayload))
      setMessage({
        type: 'success',
        text:
          mode === 'signup'
            ? 'Workspace created — your console is ready.'
            : 'Welcome back — everything is synced.',
      })
      setForm(initialFormState)
    } catch (error) {
      const text = error instanceof Error ? error.message : 'Unable to complete the request.'
      setMessage({ type: 'error', text })
    } finally {
      setLoading(false)
    }
  }

  const handleSignOut = () => {
    setSession(null)
    window.localStorage.removeItem('projectOneSession')
    setMessage({ type: 'success', text: 'Signed out. See you soon.' })
  }

  const renderTabPanel = () => {
    if (activeTab === 'activity') {
      return (
        <ul className={styles.activityList}>
          {activityFeed.map((item) => (
            <li key={item.title} className={styles.activityItem}>
              <div className={styles.activityMeta}>
                <strong>{item.title}</strong>
                <span>{item.meta}</span>
              </div>
              <span className={styles.tag}>{item.tag}</span>
            </li>
          ))}
        </ul>
      )
    }

    if (activeTab === 'integrations') {
      return (
        <div className={styles.integrationGrid}>
          {integrationTiles.map((integration) => (
            <article key={integration.title} className={styles.integrationCard}>
              <strong>{integration.title}</strong>
              <span>{integration.status}</span>
            </article>
          ))}
        </div>
      )
    }

    return (
      <div className={styles.statGrid}>
        {overviewStats.map((stat) => (
          <article key={stat.label} className={styles.statCard}>
            <span className={styles.statLabel}>{stat.label}</span>
            <div className={styles.statValue}>{stat.value}</div>
            <span className={styles.activityLabel}>{stat.detail}</span>
          </article>
        ))}
      </div>
    )
  }

  return (
    <main className={styles.console}>
      <div className={styles.halo} aria-hidden="true" />
      <section className={styles.shell}>
        <header className={styles.header}>
          <Link href="/" className={styles.logoLink} aria-label="Back to marketing site">
            Project One
          </Link>
          <div className={styles.headerActions}>
            <Link href="/#features" className={styles.outlineButton}>
              Product tour
            </Link>
            <Link href="mailto:hey@project.one" className={styles.linkButton}>
              Talk with us
            </Link>
            {isAuthenticated && session && (
              <div className={styles.userPill}>
                <div>
                  <span>Signed in</span>
                  <strong>{session.user.name ?? session.user.email}</strong>
                </div>
                <button className={styles.signOutChip} onClick={handleSignOut}>
                  Sign out
                </button>
              </div>
            )}
          </div>
        </header>

        {!isAuthenticated ? (
          <div className={styles.grid}>
            <div className={styles.playbook}>
              <div className={styles.badgeRow}>
                <span className={styles.badge}>Control tower</span>
                <span className={styles.badge}>Realtime</span>
              </div>
              <h1>Launch Console</h1>
              <p>
                Manage data models, API credentials, and live deployments from a single glassy
                cockpit. Everything you configure here stays perfectly aligned with your Next.js
                front-end.
              </p>

              <div className={styles.tabList}>
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    className={`${styles.tabButton} ${
                      activeTab === tab.id ? styles.tabButtonActive : ''
                    }`}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {renderTabPanel()}
            </div>

            <div className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <p className={styles.activityLabel}>Identity</p>
                  <h3>{mode === 'signup' ? 'Create your workspace' : 'Sign into console'}</h3>
                </div>
                <div className={styles.modeSwitch}>
                  <button
                    type="button"
                    className={`${styles.modeButton} ${
                      mode === 'signin' ? styles.modeButtonActive : ''
                    }`}
                    onClick={() => setMode('signin')}
                  >
                    Sign in
                  </button>
                  <button
                    type="button"
                    className={`${styles.modeButton} ${
                      mode === 'signup' ? styles.modeButtonActive : ''
                    }`}
                    onClick={() => setMode('signup')}
                  >
                    Create
                  </button>
                </div>
              </div>

              <form className={styles.form} onSubmit={handleSubmit}>
                {mode === 'signup' && (
                  <div className={styles.field}>
                    <label htmlFor="name">Name</label>
                    <input
                      id="name"
                      className={styles.input}
                      placeholder="Sloan Harper"
                      value={form.name}
                      onChange={(event) => updateForm('name', event.target.value)}
                      autoComplete="name"
                    />
                  </div>
                )}

                <div className={styles.field}>
                  <label htmlFor="email">Email</label>
                  <input
                    id="email"
                    type="email"
                    className={styles.input}
                    placeholder="you@studio.com"
                    value={form.email}
                    onChange={(event) => updateForm('email', event.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="password">Password</label>
                  <input
                    id="password"
                    type="password"
                    className={styles.input}
                    placeholder="8+ characters, keep it secure"
                    value={form.password}
                    onChange={(event) => updateForm('password', event.target.value)}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    required
                  />
                  {mode === 'signup' && (
                    <span className={styles.formHint}>
                      We hash everything with bcrypt before touching the database.
                    </span>
                  )}
                </div>

                <button type="submit" className={styles.submit} disabled={loading}>
                  {loading ? 'Syncing…' : mode === 'signup' ? 'Create workspace' : 'Enter console'}
                </button>
              </form>

              {message && (
                <div
                  className={`${styles.message} ${
                    message.type === 'success' ? styles.messageSuccess : styles.messageError
                  }`}
                  role="status"
                  aria-live="polite"
                >
                  {message.text}
                </div>
              )}

              <div className={styles.immerse}>
                Need to invite collaborators? Spin up a workspace then share the{' '}
                <Link href="/api/users" className={styles.inlineLink}>
                  /api/users
                </Link>{' '}
                endpoint for quick provisioning.
              </div>
            </div>
          </div>
        ) : (
          <div className={styles.dashboardSurface}>
            {message && (
              <div
                className={`${styles.message} ${
                  message.type === 'success' ? styles.messageSuccess : styles.messageError
                }`}
                role="status"
                aria-live="polite"
              >
                {message.text}
              </div>
            )}

            <section className={styles.dashboardHero}>
              <div className={styles.heroCopy}>
                <p className={styles.badge}>Console live</p>
                <h1>Welcome back, {session?.user.name ?? session?.user.email}</h1>
                <p>
                  Your workspace is streaming telemetry from every region. Track deploys, invite
                  collaborators, and orchestrate launches from this cockpit.
                </p>
                <div className={styles.heroMeta}>
                  <div>
                    <span>Role</span>
                    <strong>{session?.user.role}</strong>
                  </div>
                  <div>
                    <span>Last login</span>
                    <strong>
                      {session?.user.lastLogin
                        ? new Date(session.user.lastLogin).toLocaleTimeString(undefined, {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : 'Just now'}
                    </strong>
                  </div>
                  <div>
                    <span>Session</span>
                    <strong>{session?.sessionToken.slice(0, 12)}···</strong>
                  </div>
                </div>
              </div>
              <div className={styles.heroPanel}>
                {missionInsights.map((insight) => (
                  <article key={insight.label} className={styles.missionCard}>
                    <span>{insight.label}</span>
                    <strong>{insight.value}</strong>
                    <p>{insight.detail}</p>
                  </article>
                ))}
              </div>
            </section>

            <section className={styles.insightsGrid}>
              {liveInsights.map((insight) => (
                <article key={insight.label} className={styles.insightCard}>
                  <span className={styles.insightLabel}>{insight.label}</span>
                  <div className={styles.insightValue}>{insight.value}</div>
                  <p>{insight.detail}</p>
                </article>
              ))}
            </section>

            <section className={styles.dashboardPanels}>
              <article className={styles.timelineCard}>
                <div className={styles.dashboardHeader}>
                  <div>
                    <p className={styles.activityLabel}>Live timeline</p>
                    <h4>Latest operations</h4>
                  </div>
                </div>
                <ul className={styles.timelineList}>
                  {missionTimeline.map((event) => (
                    <li key={event.title} className={styles.timelineItem}>
                      <div>
                        <strong>{event.title}</strong>
                        <span>{event.meta}</span>
                      </div>
                      <span className={styles.timelineTag}>{event.tag}</span>
                    </li>
                  ))}
                </ul>
              </article>

              <article className={styles.tasksCard}>
                <div className={styles.dashboardHeader}>
                  <div>
                    <p className={styles.activityLabel}>Runway</p>
                    <h4>Launch checklist</h4>
                  </div>
                  <div className={styles.progressBadge}>
                    {taskProgress}% ready
                    <div className={styles.progressTrack}>
                      <div
                        className={styles.progressBar}
                        style={{ width: `${taskProgress}%` }}
                      />
                    </div>
                  </div>
                </div>
                <ul className={styles.taskList}>
                  {runwayTasks.map((task) => (
                    <li key={task.title} className={styles.taskItem}>
                      <div>
                        <strong>{task.title}</strong>
                        <span>{task.status}</span>
                      </div>
                      <span className={styles.taskStatus}>{task.status}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </section>

            {session?.user.role === 'admin' && (
              <section className={styles.teamBoard}>
                <div className={styles.dashboardHeader}>
                  <div>
                    <p className={styles.activityLabel}>Team directory</p>
                    <h4>All console identities</h4>
                  </div>
                  <span>
                    {team.length} member{team.length === 1 ? '' : 's'}
                  </span>
                </div>

                {usersLoading ? (
                  <div className={styles.teamBoardState}>Loading crew roster…</div>
                ) : usersError ? (
                  <div className={`${styles.teamBoardState} ${styles.messageError}`}>
                    {usersError}
                  </div>
                ) : team.length === 0 ? (
                  <div className={styles.teamBoardState}>
                    No users yet. Share the console link to invite collaborators.
                  </div>
                ) : (
                  <div className={styles.userTable}>
                    <div className={`${styles.userRow} ${styles.userHead}`}>
                      <span>Identity</span>
                      <span>Role</span>
                      <span>Posts</span>
                      <span>Joined</span>
                      <span>Last login</span>
                    </div>
                    {team.map((user) => (
                      <div key={user.id} className={styles.userRow}>
                        <div className={styles.identityCell}>
                          <div className={styles.avatar}>
                            {(user.name ?? user.email).slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <strong>{user.name ?? '—'}</strong>
                            <p>{user.email}</p>
                          </div>
                        </div>
                        <span className={styles.roleBadge}>{user.role}</span>
                        <span>{user._count?.posts ?? 0}</span>
                        <span>
                          {new Date(user.createdAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                        <span>
                          {user.lastLogin
                            ? new Date(user.lastLogin).toLocaleString(undefined, {
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : '—'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>
        )}
      </section>
    </main>
  )
}


