import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function OtherWork() {
  const [images, setImages] = useState([])
  const [categories, setCategories] = useState(['All'])
  const [activeCategory, setActiveCategory] = useState('All')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchImages() {
      const { data } = await supabase
        .from('other_work')
        .select('*')
        .order('sort_order')

      if (data) {
        setImages(data)
        const cats = ['All', ...new Set(data.map(img => img.category).filter(Boolean))]
        setCategories(cats)
      }
      setLoading(false)
    }
    fetchImages()
  }, [])

  const filtered = activeCategory === 'All'
    ? images
    : images.filter(img => img.category === activeCategory)

  return (
    <div className="bg-cream min-h-screen pt-24 pb-32">
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-12">
          <h1 className="font-display text-6xl md:text-8xl text-ink tracking-tight leading-none">
            B-Sides
          </h1>
          <p className="font-serif italic text-ink/50 mt-2 text-lg">
            Photography, graphic design, and other creative work.
          </p>
          <div className="h-px bg-ink/20 mt-4" />
        </div>

        {/* Category filters */}
        {categories.length > 1 && (
          <div className="flex flex-wrap gap-3 mb-10">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-5 py-2 rounded-full text-sm font-sans tracking-wide transition-all duration-200 ${
                  activeCategory === cat
                    ? 'bg-ink text-cream'
                    : 'bg-sand text-ink hover:bg-ink/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="break-inside-avoid bg-sand rounded-xl animate-pulse" style={{ height: `${180 + (i % 3) * 80}px` }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-40 gap-4">
            <p className="font-serif italic text-ink/40 text-xl">No images yet.</p>
            <p className="font-sans text-ink/30 text-sm">Images can be added via the admin panel.</p>
          </div>
        ) : (
          <div className="columns-1 md:columns-2 lg:columns-3 gap-6">
            {filtered.map(img => (
              <div key={img.id} className="break-inside-avoid mb-6 group">
                <div className="rounded-xl overflow-hidden bg-sand relative">
                  <img
                    src={img.image_url}
                    alt={img.caption || img.category || 'Work image'}
                    className="w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {img.caption && (
                    <div className="absolute inset-0 bg-ink/0 group-hover:bg-ink/40 transition-all duration-300 flex items-end p-4 opacity-0 group-hover:opacity-100">
                      <p className="text-cream font-sans text-sm">{img.caption}</p>
                    </div>
                  )}
                </div>
                {img.category && (
                  <p className="text-xs tracking-widest uppercase text-ink/40 font-sans mt-2 px-1">
                    {img.category}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
