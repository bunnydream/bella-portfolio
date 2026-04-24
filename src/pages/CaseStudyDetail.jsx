import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

function getVideoEmbed(url) {
  if (!url) return null

  const youtubeMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  )
  if (youtubeMatch) {
    return `https://www.youtube.com/embed/${youtubeMatch[1]}`
  }

  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (vimeoMatch) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}`
  }

  return null
}

function Section({ title, children }) {
  if (!children) return null
  return (
    <div className="mb-16">
      <div className="flex items-baseline gap-4 mb-6">
        <h2 className="font-display text-3xl md:text-4xl text-ink tracking-tight">{title}</h2>
        <div className="flex-1 h-px bg-ink/20" />
      </div>
      <div className="font-sans text-ink/80 leading-relaxed text-base md:text-lg whitespace-pre-wrap">
        {children}
      </div>
    </div>
  )
}

export default function CaseStudyDetail() {
  const { slug } = useParams()
  const [cs, setCs] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    async function fetchCaseStudy() {
      const { data, error } = await supabase
        .from('case_studies')
        .select('*')
        .eq('slug', slug)
        .single()

      if (error || !data) {
        setNotFound(true)
      } else {
        setCs(data)
      }
      setLoading(false)
    }
    fetchCaseStudy()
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

  const embedUrl = getVideoEmbed(cs.prototype_video_url)
  const tags = cs.tags ? (Array.isArray(cs.tags) ? cs.tags : JSON.parse(cs.tags)) : []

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
        <div className="mb-12">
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

          {/* Meta row */}
          {cs.meta_info && (
            <div className="mt-6 pt-6 border-t border-ink/10 grid grid-cols-2 md:grid-cols-4 gap-4">
              {cs.meta_info.type && (
                <div>
                  <p className="text-xs tracking-widest uppercase text-ink/40 mb-1">Type</p>
                  <p className="text-sm font-sans text-ink">{cs.meta_info.type}</p>
                </div>
              )}
              {cs.meta_info.role && (
                <div>
                  <p className="text-xs tracking-widest uppercase text-ink/40 mb-1">Role</p>
                  <p className="text-sm font-sans text-ink">{cs.meta_info.role}</p>
                </div>
              )}
              {cs.meta_info.team && (
                <div>
                  <p className="text-xs tracking-widest uppercase text-ink/40 mb-1">Team</p>
                  <p className="text-sm font-sans text-ink">{cs.meta_info.team}</p>
                </div>
              )}
              {cs.meta_info.timeline && (
                <div>
                  <p className="text-xs tracking-widest uppercase text-ink/40 mb-1">Timeline</p>
                  <p className="text-sm font-sans text-ink">{cs.meta_info.timeline}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Case study body */}
        <Section title="Overview">{cs.overview}</Section>
        <Section title="Problem">{cs.problem}</Section>
        <Section title="Research">{cs.research}</Section>
        <Section title="Design Decisions">{cs.design_decisions}</Section>

        {/* Final Product */}
        <div className="mb-16">
          <div className="flex items-baseline gap-4 mb-6">
            <h2 className="font-display text-3xl md:text-4xl text-ink tracking-tight">Final Product</h2>
            <div className="flex-1 h-px bg-ink/20" />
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
                title={`${cs.title} prototype video`}
                className="w-full h-full"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          )}
        </div>

        <Section title="Reflection">{cs.reflection}</Section>

        {/* Navigation */}
        <div className="pt-12 border-t border-ink/10 flex justify-between items-center">
          <Link to="/" className="text-sm tracking-widest uppercase text-rust hover:opacity-70 transition-opacity">
            ← All Work
          </Link>
        </div>
      </div>
    </div>
  )
}
