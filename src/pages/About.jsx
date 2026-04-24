import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function About() {
  const [content, setContent] = useState({ bio: '', photo_url: '' })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchAbout() {
      const { data } = await supabase
        .from('site_settings')
        .select('key, value')
        .in('key', ['about_bio', 'about_photo_url'])

      if (data) {
        const map = {}
        data.forEach(r => (map[r.key] = r.value))
        setContent({ bio: map.about_bio || '', photo_url: map.about_photo_url || '' })
      }
      setLoading(false)
    }
    fetchAbout()
  }, [])

  return (
    <div className="bg-cream min-h-screen pt-24 pb-32">
      <div className="max-w-5xl mx-auto px-6">
        <div className="mb-12">
          <h1 className="font-display text-6xl md:text-8xl text-ink tracking-tight leading-none">
            About
          </h1>
          <div className="h-px bg-ink/20 mt-4" />
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-40">
            <div className="w-8 h-8 border-2 border-ink border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-start">
            {/* Photo */}
            <div className="relative">
              {content.photo_url ? (
                <div className="relative">
                  <div className="absolute inset-0 translate-x-4 translate-y-4 bg-blush rounded-2xl" />
                  <img
                    src={content.photo_url}
                    alt="Bella"
                    className="relative w-full rounded-2xl object-cover shadow-lg"
                    style={{ maxHeight: '520px' }}
                  />
                </div>
              ) : (
                <div className="w-full h-96 bg-sand rounded-2xl flex items-center justify-center">
                  <span className="text-ink/30 font-serif italic">Photo coming soon</span>
                </div>
              )}
            </div>

            {/* Bio */}
            <div className="md:pt-4">
              <h2 className="font-serif text-4xl font-bold text-ink mb-6 leading-tight">
                Hi, I'm Bella
              </h2>
              {content.bio ? (
                <div className="font-sans text-ink/80 leading-relaxed text-lg whitespace-pre-wrap space-y-4">
                  {content.bio.split('\n\n').map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              ) : (
                <p className="font-serif italic text-ink/40 text-lg">
                  Bio coming soon.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
