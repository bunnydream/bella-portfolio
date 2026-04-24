import { useEffect, useState, useRef } from 'react'
import { supabase } from '../../lib/supabase'

export default function AdminOtherWork() {
  const [images, setImages] = useState([])
  const [uploading, setUploading] = useState(false)
  const [newCategory, setNewCategory] = useState('')
  const [deleting, setDeleting] = useState(null)
  const fileRef = useRef()

  useEffect(() => {
    fetchImages()
  }, [])

  async function fetchImages() {
    const { data } = await supabase.from('other_work').select('*').order('sort_order')
    if (data) setImages(data)
  }

  async function upload(e) {
    const files = Array.from(e.target.files || [])
    if (!files.length) return
    setUploading(true)

    for (const file of files) {
      const ext = file.name.split('.').pop()
      const path = `other-work/img_${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`
      const { error } = await supabase.storage.from('images').upload(path, file)
      if (!error) {
        const { data } = supabase.storage.from('images').getPublicUrl(path)
        await supabase.from('other_work').insert({
          image_url: data.publicUrl,
          category: newCategory || 'Other',
          caption: '',
          sort_order: images.length,
        })
      }
    }
    await fetchImages()
    setUploading(false)
    e.target.value = ''
  }

  async function updateField(id, field, value) {
    await supabase.from('other_work').update({ [field]: value }).eq('id', id)
    setImages(prev => prev.map(img => img.id === id ? { ...img, [field]: value } : img))
  }

  async function deleteImage(id) {
    if (!window.confirm('Delete this image?')) return
    setDeleting(id)
    await supabase.from('other_work').delete().eq('id', id)
    await fetchImages()
    setDeleting(null)
  }

  const categories = [...new Set(images.map(img => img.category).filter(Boolean))]

  return (
    <div className="max-w-3xl">
      <h1 className="font-serif text-3xl font-bold text-ink mb-2">B-Sides Gallery</h1>
      <p className="text-ink/50 font-sans text-sm mb-8">Upload and manage images for the B-Sides / Other Work gallery.</p>

      {/* Upload */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-ink/5 mb-6">
        <h2 className="font-sans font-semibold text-ink mb-4 text-base">⬆️ Upload New Images</h2>
        <div className="flex gap-3 mb-4">
          <div className="flex-1">
            <label className="block text-xs font-sans font-medium text-ink/60 mb-1">
              Category for these uploads
            </label>
            <input
              type="text"
              value={newCategory}
              onChange={e => setNewCategory(e.target.value)}
              placeholder="Photography, Graphic Design, Illustration…"
              className="w-full border border-ink/20 rounded-lg px-4 py-2.5 font-sans text-ink bg-cream focus:outline-none focus:border-ink text-sm"
              list="category-suggestions"
            />
            <datalist id="category-suggestions">
              {categories.map(c => <option key={c} value={c} />)}
            </datalist>
          </div>
        </div>
        <input type="file" ref={fileRef} accept="image/*" multiple onChange={upload} className="hidden" />
        <button
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="px-5 py-2.5 bg-ink text-cream rounded-lg font-sans text-sm font-medium hover:bg-ink/80 transition-colors disabled:opacity-50"
        >
          {uploading ? 'Uploading…' : '📁 Choose Images to Upload'}
        </button>
        <p className="text-xs text-ink/40 font-sans mt-2">You can select multiple images at once.</p>
      </div>

      {/* Image grid */}
      {images.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-ink/5">
          <p className="font-serif italic text-ink/40 text-lg">No images yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {images.map(img => (
            <div key={img.id} className="bg-white rounded-xl border border-ink/5 overflow-hidden shadow-sm">
              <div className="relative group">
                <img src={img.image_url} alt={img.caption} className="w-full h-36 object-cover" />
                <button
                  onClick={() => deleteImage(img.id)}
                  disabled={deleting === img.id}
                  className="absolute top-2 right-2 w-7 h-7 bg-rust text-cream rounded-full text-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  ×
                </button>
              </div>
              <div className="p-3 space-y-2">
                <input
                  type="text"
                  defaultValue={img.category}
                  onBlur={e => updateField(img.id, 'category', e.target.value)}
                  placeholder="Category"
                  className="w-full text-xs border border-ink/10 rounded-md px-2 py-1.5 font-sans bg-cream text-ink focus:outline-none focus:border-ink"
                />
                <input
                  type="text"
                  defaultValue={img.caption}
                  onBlur={e => updateField(img.id, 'caption', e.target.value)}
                  placeholder="Caption (optional)"
                  className="w-full text-xs border border-ink/10 rounded-md px-2 py-1.5 font-sans bg-cream text-ink focus:outline-none focus:border-ink"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
