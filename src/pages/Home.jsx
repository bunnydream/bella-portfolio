import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

const STICKER_TRANSFORMS = [
  { top: '8%',  left: '2%',  rotate: '-8deg',  scale: 1.0,  zIndex: 2,  animDelay: '0s',    animDur: '7s'  },
  { top: '2%',  left: '55%', rotate: '5deg',   scale: 0.85, zIndex: 3,  animDelay: '1.2s',  animDur: '9s'  },
  { top: '32%', left: '0%',  rotate: '-12deg', scale: 0.75, zIndex: 1,  animDelay: '0.5s',  animDur: '6s'  },
  { top: '18%', left: '72%', rotate: '10deg',  scale: 0.9,  zIndex: 4,  animDelay: '2s',    animDur: '8s'  },
  { top: '55%', left: '3%',  rotate: '6deg',   scale: 0.8,  zIndex: 2,  animDelay: '0.8s',  animDur: '10s' },
  { top: '60%', left: '75%', rotate: '-5deg',  scale: 1.05, zIndex: 3,  animDelay: '1.5s',  animDur: '7s'  },
]

function FloatingImage({ src, alt, style, delay, duration }) {
  return (
    <div
      className="absolute select-none pointer-events-none"
      style={{
        ...style,
        animation: `floatImg ${duration} ease-in-out infinite`,
        animationDelay: delay,
      }}
    >
      <img
        src={src}
        alt={alt || 'sticker'}
        className="w-24 md:w-32 object-contain drop-shadow-lg"
        style={{ transform: `rotate(${style.rotate})` }}
      />
    </div>
  )
}

export default function Home() {
  const [content, setContent] = useState({
    name: 'Bella Besuud',
    tagline: 'UX Design · Creative · Fun',
    bio: 'Product designer passionate about social good and human-centered design.',
  })
  const [stickers, setStickers] = useState([])
  const [heroPhoto, setHeroPhoto] = useState(null)
  const [caseStudies, setCaseStudies] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchAll() {
      const [settingsRes, stickersRes, heroPhotoRes, csRes] = await Promise.all([
        supabase.from('site_settings').select('key, value').in('key', ['home_name', 'home_tagline', 'home_bio']),
        supabase.from('home_stickers').select('*').order('sort_order'),
        supabase.from('site_settings').select('value').eq('key', 'hero_photo_url').single(),
        supabase.from('case_studies').select('id, title, subtitle, slug, cover_image_url, short_description').order('sort_order'),
      ])

      if (settingsRes.data) {
        const map = {}
        settingsRes.data.forEach(r => (map[r.key] = r.value))
        setContent({
          name: map.home_name || 'Bella Besuud',
          tagline: map.home_tagline || 'UX Design · Creative · Fun',
          bio: map.home_bio || 'Product designer passionate about social good and human-centered design.',
        })
      }
      if (stickersRes.data) setStickers(stickersRes.data)
      if (heroPhotoRes.data?.value) setHeroPhoto(heroPhotoRes.data.value)
      if (csRes.data) setCaseStudies(csRes.data)
      setLoading(false)
    }
    fetchAll()
  }, [])

  const nameParts = content.name.split(' ')
  const firstName = nameParts[0] || ''
  const lastName = nameParts.slice(1).join(' ') || ''

  return (
    <div className="bg-cream min-h-screen">
      <style>{`
        @keyframes floatImg {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-14px); }
        }
        @keyframes scrollBounce {
          0%, 100% { transform: translateY(0); opacity: 1; }
          50% { transform: translateY(8px); opacity: 0.4; }
        }
      `}</style>

      {/* HERO */}
      <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden px-4 pt-20">

        {/* Floating stickers */}
        {stickers.map((sticker, i) => {
          const pos = STICKER_TRANSFORMS[i % STICKER_TRANSFORMS.length]
          return (
            <FloatingImage
              key={sticker.id}
              src={sticker.image_url}
              alt={sticker.alt_text}
              style={{
                top: pos.top,
                left: pos.left,
                zIndex: pos.zIndex,
                transform: `scale(${pos.scale})`,
                rotate: pos.rotate,
              }}
              delay={pos.animDelay}
              duration={pos.animDur}
            />
          )
        })}

        {/* Hero photo */}
        {heroPhoto && (
          <div
            className="absolute hidden md:block"
            style={{
              top: '15%', right: '8%',
              zIndex: 3,
              transform: 'rotate(3deg)',
              animation: 'floatImg 9s ease-in-out infinite',
              animationDelay: '0.3s',
            }}
          >
            <div className="w-48 h-60 border-4 border-white shadow-xl overflow-hidden">
              <img src={heroPhoto} alt="Bella" className="w-full h-full object-cover" />
            </div>
          </div>
        )}

        {/* Giant name */}
        <div className="relative z-10 text-center">
          <h1
            className="font-display leading-none tracking-tight text-ink select-none"
            style={{ fontSize: 'clamp(5rem, 18vw, 18rem)', lineHeight: 0.92 }}
          >
            {firstName}
            <br />
            <span className="text-rust">{lastName}</span>
          </h1>

          <div className="mt-8 space-y-2">
            <p
              className="font-serif italic text-ink/60 tracking-widest"
              style={{ fontSize: 'clamp(0.85rem, 2vw, 1.1rem)' }}
            >
              {content.tagline}
            </p>
            <p
              className="font-sans text-ink/80 max-w-md mx-auto"
              style={{ fontSize: 'clamp(0.9rem, 1.8vw, 1rem)' }}
            >
              {content.bio}
            </p>
          </div>
        </div>

        {/* Scroll prompt */}
        <div
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-ink/40"
          style={{ animation: 'scrollBounce 2s ease-in-out infinite' }}
        >
          <span className="text-xs tracking-widest uppercase font-sans">Scroll</span>
          <svg width="16" height="24" viewBox="0 0 16 24" fill="none">
            <path d="M8 4v12M3 13l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      </section>

      {/* CASE STUDIES GRID */}
      <section className="max-w-6xl mx-auto px-6 pb-32 pt-16">
        <div className="flex items-baseline gap-4 mb-12">
          <h2 className="font-display text-5xl text-ink tracking-tight">Work</h2>
          <div className="flex-1 h-px bg-ink/20" />
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-sand rounded-2xl h-80 animate-pulse" />
            ))}
          </div>
        ) : caseStudies.length === 0 ? (
          <p className="text-ink/40 font-serif italic text-xl text-center py-20">
            Case studies coming soon.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {caseStudies.map((cs, i) => (
              <Link
                key={cs.id}
                to={`/case-studies/${cs.slug}`}
                className={`group block ${i === 0 ? 'md:col-span-2' : ''}`}
              >
                <article className="relative overflow-hidden rounded-2xl bg-sand border border-ink/5 hover:border-ink/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                  {cs.cover_image_url ? (
                    <div className={`w-full overflow-hidden ${i === 0 ? 'h-80 md:h-[480px]' : 'h-60 md:h-72'}`}>
                      <img
                        src={cs.cover_image_url}
                        alt={cs.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  ) : (
                    <div className={`w-full bg-gradient-to-br from-blush/40 to-sage/40 ${i === 0 ? 'h-80 md:h-[480px]' : 'h-60 md:h-72'}`} />
                  )}

                  <div className="p-6 md:p-8">
                    <h3 className="font-serif text-xl md:text-2xl font-bold text-ink group-hover:text-rust transition-colors duration-200">
                      {cs.title}
                    </h3>
                    {cs.subtitle && (
                      <p className="mt-1 text-sm text-ink/60 font-sans">{cs.subtitle}</p>
                    )}
                    {cs.short_description && (
                      <p className="mt-3 text-ink/70 text-sm font-sans leading-relaxed line-clamp-2">
                        {cs.short_description}
                      </p>
                    )}
                    <span className="mt-4 inline-flex items-center gap-1 text-xs tracking-widest uppercase text-rust font-sans font-medium">
                      View Case Study
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <path d="M2 6h8M7 3l3 3-3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </span>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
