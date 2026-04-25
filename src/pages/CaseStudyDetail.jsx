import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

// ─── video embed helper ───────────────────────────────────────────────────────

function getVideoEmbed(url) {
  if (!url) return null
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/)
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`
  const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`
  return null
}

// ─── block renderer (public) ──────────────────────────────────────────────────

function BlockNode({ block }) {
  switch (block.type) {
    case 'heading_large':
      return (
        <div className="pt-4">
          <div className="flex items-baseline gap-4 mb-4">
            <h2 className="font-display text-3xl md:text-4xl text-ink tracking-tight">
              {block.content}
            </h2>
            <div className="flex-1 h-px bg-ink/15" />
          </div>
        </div>
      )

    case 'heading_medium':
      return (
        <h3 className="font-serif text-xl md:text-2xl font-bold text-ink mt-2">
          {block.content}
        </h3>
      )

    case 'body':
      return (
        <p className="font-sans text-ink/80 leading-relaxed text-base md:text-lg whitespace-pre-wrap">
          {block.content}
        </p>
      )

    case 'image':
      return block.content ? (
        <img
          src={block.content}
          alt=""
          className="w-full rounded-xl shadow-sm object-cover"
        />
      ) : null

    case 'video': {
      const embedUrl = getVideoEmbed(block.content)
      return embedUrl ? (
        <div className="w-full aspect-video rounded-xl overflow-hidden shadow-lg bg-ink">
          <iframe
            src={embedUrl}
            title="Prototype video"
            className="w-full h-full"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : null
    }

    case 'columns':
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
          {block.children?.map(child => (
            <div key={child.id}>
              <BlockNode block={child} />
            </div>
          ))}
        </div>
      )

    default:
      return null
  }
}

function BlockRenderer({ blocks }) {
  return (
    <div className="space-y-8">
      {blocks.map(block => (
        <BlockNode key={block.id} block={block} />
      ))}
    </div>
  )
}

// ─── fallback: old section-based rendering ────────────────────────────────────

function OldSection({ title, children }) {
  if (!children) return null
  return (
    <div className="mb-14">
      <div className="flex items-baseline gap-4 mb-5">
        <h2 className="font-display text-3xl md:text-4xl text-ink tracking-tight">{title}</h2>
        <div className="flex-1 h-px bg-ink/15" />
      </div>
      <div className="font-sans text-ink/80 leading-relaxed text-base md:text-lg whitespace-pre-wrap">
        {children}
      </div>
    </div>
  )
}

function OldFormatRenderer({ cs }) {
  const embedUrl = getVideoEmbed(cs.prototype_video_url)
  return (
    <>
      <OldSection title="Overview">{cs.overview}</OldSection>
      <OldSection title="Problem">{cs.problem}</OldSection>
      <OldSection title="Research">{cs.research}</OldSection>
      <OldSection title="Design Decisions">{cs.design_decisions}</OldSection>
      <div className="mb-14">
        <div className="flex items-baseline gap-4 mb-5">
          <h2 className="font-display text-3xl md:text-4xl text-ink tracking-tight">Final Product</h2>
          <div className="flex-1 h-px bg-ink/15" />
        </div>
        {cs.final_product && (
          <div className="font-sans text-ink/80 leading-relaxed text-base md:text-lg whitespace-pre-wrap mb-8">
            {cs.final_product}
          </div>
        )}
        {embedUrl && (
          <div className="w-full aspect-video rounded-xl overflow-hidden shadow-lg bg-ink">
            <iframe
              src={embedUrl}
              title="Prototype video"
              className="w-full h-full"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        )}
      </div>
      <OldSection title="Reflection">{cs.reflection}</OldSection>
    </>
  )
}

// ─── page ─────────────────────────────────────────────────────────────────────

export default function CaseStudyDetail() {
  const { slug } = useParams()
  const [cs, setCs] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    async function fetchCs() {
      const { data, error } = await supabase
        .from('case_studies')
        .select('*')
        .eq('slug', slug)
        .single()
      if (error || !data) setNotFound(true)
      else setCs(data)
      setLoading(false)
    }
    fetchCs()
  }, [slug])

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-ink border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (notFound) {
    return (
      <div className="min-h-screen bg-cream flex flex-col items-center justify-center gap-4">
        <h1 className="font-display text-6xl text-ink">404</h1>
        <p className="font-serif italic text-ink/60">Case study not found.</p>
        <Link to="/" className="text-sm tracking-widest uppercase text-rust hover:opacity-70 transition-opacity">
          ← Back Home
        </Link>
      </div>
    )
  }

  const tags = cs.tags
    ? (Array.isArray(cs.tags) ? cs.tags : JSON.parse(cs.tags))
    : []

  const blocks = cs.content_blocks
    ? (Array.isArray(cs.content_blocks) ? cs.content_blocks : JSON.parse(cs.content_blocks))
    : []

  const useBlocks = blocks.length > 0

  return (
    <div className="bg-cream min-h-screen pt-20">
      {/* Hero image */}
      {cs.cover_image_url && (
        <div className="w-full h-[50vh] md:h-[65vh] overflow-hidden">
          <img
            src={cs.cover_image_url}
            alt={cs.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="max-w-3xl mx-auto px-6 py-16">
        {/* Back */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs tracking-widest uppercase text-ink/40 hover:text-ink transition-colors mb-10"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M10 7H4M6 4L3 7l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          All Work
        </Link>

        {/* Title block */}
        <div className="mb-14">
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {tags.map(tag => (
                <span key={tag} className="text-xs px-3 py-1 bg-sand rounded-full font-sans text-ink/60 tracking-wide">
                  {tag}
                </span>
              ))}
            </div>
          )}
          <h1 className="font-serif text-3xl md:text-5xl font-bold text-ink leading-tight mb-3">
            {cs.title}
          </h1>
          {cs.subtitle && (
            <p className="font-serif italic text-xl text-ink/60">{cs.subtitle}</p>
          )}

          {cs.meta_info && (
            <div className="mt-6 pt-6 border-t border-ink/10 grid grid-cols-2 md:grid-cols-4 gap-4">
              {['type', 'role', 'team', 'timeline'].map(key =>
                cs.meta_info[key] ? (
                  <div key={key}>
                    <p className="text-xs tracking-widest uppercase text-ink/40 mb-1 capitalize">{key}</p>
                    <p className="text-sm font-sans text-ink">{cs.meta_info[key]}</p>
                  </div>
                ) : null
              )}
            </div>
          )}
        </div>

        {/* Content: blocks or old format */}
        {useBlocks
          ? <BlockRenderer blocks={blocks} />
          : <OldFormatRenderer cs={cs} />
        }

        {/* Footer nav */}
        <div className="pt-12 border-t border-ink/10 mt-12">
          <Link to="/" className="text-sm tracking-widest uppercase text-rust hover:opacity-70 transition-opacity">
            ← All Work
          </Link>
        </div>
      </div>
    </div>
  )
}
