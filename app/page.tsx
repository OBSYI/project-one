'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import styles from './page.module.css'
import { ThemeToggle } from './components/ThemeToggle'

interface Post {
  id: number
  title: string
  content: string | null
  published: boolean
}

const stats = [
  { label: 'API latency', value: '58 ms' },
  { label: 'Deployments / mo', value: '120+' },
  { label: 'Regions live', value: '14' },
]

const features = [
  {
    icon: '🧬',
    title: 'Data-first design',
    description:
      'Model data with Prisma and watch your API surface stay perfectly in sync.',
  },
  {
    icon: '⚡️',
    title: 'Streaming API',
    description:
      'App Router handlers deliver millisecond responses with built-in caching.',
  },
  {
    icon: '🛡️',
    title: 'Secure by default',
    description:
      'Hardened endpoints, typed contracts, and granular access policies.',
  },
  {
    icon: '🎨',
    title: 'Composed experiences',
    description:
      'Craft cinematic landing pages with utility-first styling primitives.',
  },
]

const workflow = [
  {
    title: 'Model your data',
    description:
      'Define schema.prisma once; migrations, types, and clients auto-generate.',
  },
  {
    title: 'Ship API routes',
    description:
      'Create REST handlers in /api with built-in validation and caching.',
  },
  {
    title: 'Design the surface',
    description:
      'Compose immersive sections, gradients, and interactions with CSS modules.',
  },
]

const testimonials = [
  {
    quote:
      'Project One cut our feature lead time in half. The built-in API and data layer mean our designers iterate without blockers.',
    author: 'Dana Rivers',
    role: 'Head of Platform, Pulse',
  },
  {
    quote:
      'From schema to production in a single afternoon. The developer experience feels honestly futuristic.',
    author: 'Micah Chen',
    role: 'CTO, Linear North',
  },
]

export default function Home() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPosts()
  }, [])

  const fetchPosts = async () => {
    try {
      const response = await fetch('/api/posts')
      const data = await response.json()
      setPosts(data)
    } catch (error) {
      console.error('Error fetching posts:', error)
    } finally {
      setLoading(false)
    }
  }

  const highlightPosts = posts.slice(0, 3)
  const examplePost =
    highlightPosts[0] ?? {
      title: 'Launch update',
      content: 'Composable APIs and database orchestration in one stack.',
      published: true,
    }

  const apiPreview = useMemo(
    () =>
      JSON.stringify(
        {
          title: examplePost.title,
          content: examplePost.content,
          published: examplePost.published,
        },
        null,
        2
      ),
    [examplePost]
  )

  return (
    <main className={styles.main}>
      <div className={styles.backdrop} aria-hidden="true" />
      <section className={`${styles.sectionBase} ${styles.nav}`}>
        <Link href="/" className={styles.logo}>
          Project One
        </Link>
        <div className={styles.navActions}>
          <Link href="#features" className={styles.ghostButton}>
            Product
          </Link>
          <Link href="#posts" className={styles.ghostButton}>
            API
          </Link>
          <ThemeToggle />
          <Link href="/console" className={styles.primaryButton}>
            Launch Console
          </Link>
        </div>
      </section>

      <section className={`${styles.sectionBase} ${styles.hero}`}>
        <div className={styles.heroContent}>
          <p className={styles.badge}>Built with Next.js · Powered by Prisma</p>
          <h1>
            Ship bold experiences with an API, database, and landing page that
            evolve together.
          </h1>
          <p>
            Project One is the opinionated starter for AI-age products. Design
            data once, auto-generate endpoints, and compose immersive marketing
            surfaces without leaving your editor.
          </p>
          <div className={styles.heroActions}>
            <Link href="/console" className={styles.primaryButton}>
              Launch console
            </Link>
            <Link href="#features" className={styles.secondaryButton}>
              Browse features
            </Link>
          </div>
        </div>
        <div className={styles.heroPanel}>
          <div className={styles.metrics}>
            {stats.map((stat) => (
              <div key={stat.label} className={styles.metricCard}>
                <span>{stat.label}</span>
                <strong>{stat.value}</strong>
              </div>
            ))}
          </div>
          <div className={styles.codeBlock}>
            GET /api/posts
            {'\n'}200 OK{'\n\n'}
            {apiPreview}
          </div>
        </div>
      </section>

      <section id="features" className={`${styles.sectionBase} ${styles.features}`}>
        <div className={styles.sectionHeader}>
          <p>Full-stack velocity</p>
          <h2>Everything you need to amaze users in week one.</h2>
        </div>
        <div className={styles.featureGrid}>
          {features.map((feature) => (
            <article key={feature.title} className={styles.featureCard}>
              <span className={styles.featureIcon}>{feature.icon}</span>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="posts" className={`${styles.sectionBase} ${styles.posts}`}>
        <div className={styles.sectionHeader}>
          <p>Live content</p>
          <h2>Latest entries flowing from your API.</h2>
        </div>
        {loading ? (
          <div className={styles.loading}>Syncing content...</div>
        ) : highlightPosts.length > 0 ? (
          <div className={styles.postStream}>
            {highlightPosts.map((post) => (
              <article key={post.id} className={styles.postCard}>
                <div className={styles.postMeta}>
                  <span>{post.published ? 'Published' : 'Draft'}</span>
                  <span>API · Posts</span>
                </div>
                <h3>{post.title}</h3>
                {post.content && <p>{post.content}</p>}
              </article>
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            No posts found. Create one via `POST /api/posts`.
          </div>
        )}
      </section>

      <section className={`${styles.sectionBase} ${styles.workflow}`}>
        <div className={styles.sectionHeader}>
          <p>Flow</p>
          <h2>Opinionated steps for high-performing teams.</h2>
        </div>
        <div className={styles.workflowGrid}>
          {workflow.map((stage, index) => (
            <article key={stage.title} className={styles.workflowCard}>
              <span className={styles.stepNumber}>0{index + 1}</span>
              <h3>{stage.title}</h3>
              <p>{stage.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={`${styles.sectionBase} ${styles.testimonials}`}>
        <div className={styles.sectionHeader}>
          <p>People are building faster</p>
          <h2>Designers, founders, and platform teams love Project One.</h2>
        </div>
        <div className={styles.testimonialGrid}>
          {testimonials.map((testimonial) => (
            <article key={testimonial.author} className={styles.quoteCard}>
              <p>“{testimonial.quote}”</p>
              <footer>
                {testimonial.author} · {testimonial.role}
              </footer>
            </article>
          ))}
        </div>
      </section>

      <section className={`${styles.sectionBase} ${styles.cta}`}>
        <div>
          <p>Ready when you are</p>
          <h2>Deploy the stack, connect your data, invite your team.</h2>
        </div>
        <div className={styles.ctaActions}>
          <Link href="/console" className={styles.primaryButton}>
            Create workspace
          </Link>
          <Link href="mailto:hey@project.one" className={styles.secondaryButton}>
            Talk with us
          </Link>
        </div>
      </section>

      <footer className={`${styles.sectionBase} ${styles.footer}`}>
        © {new Date().getFullYear()} Project One
      </footer>
    </main>
  )
}

