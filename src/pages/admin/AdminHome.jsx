import { useEffect, useState, useRef } from 'react'
import { supabase } from '../../lib/supabase'

function SaveBtn({ onClick, saving, saved }) {
  return (
    <button
      onClick={onClick}
      disabled={saving}
      className="px-6 py-2 bg-ink text-cream rounded-lg font-sans text-sm font-medium hover:bg-ink/80 transition-colors disabled:opacity-50"
    >
      {saving ? 'Saving…' : saved ? '✓ Saved!' : 'Save Changes'}
    </button>
  )
}

async function upsertSetting(key, value) {
  await supabase.from('site_settings').upsert({ key, value }, { onConflict: 'key' })
}

export default function AdminHome() {
  const [name, setName] = useState('')
  const [tagline, setTagline] = useState('')
  const [bio, setBio] = useState('')
  const [heroPhoto, setHeroPhoto] = useState('')
  const [stickers, setStickers] = useState([])
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [uploadingSticker, setUploadingSticker] = useState(false)
  const photoRef = useRef()
  const stickerRef = useRef()

  useEffect(() => {
    async function load() {
      const [settingsRes, stickersRes, heroRes] = await Promise.all([
        supabase.from('site_settings').select('key,value').in('key', ['home_name','home_tagline','home_bio']),
        supabase.from('home_stickers').select('*').order('sort_order'),
        supabase.from('site_settings').select('value').eq('key','hero_photo_url').single(),
      ])
      if (settingsRes.data) {
        const m = {}
        settingsRes.data.forEach(r => (m[r.key] = r.value))
        setName(m.home_name || '')
        setTagline(m.home_tagline || '')
        setBio(m.home_bio || '')
      }
      if (stickersRes.data) setStickers(stickersRes.data)
      if (heroRes.data?.value) setHeroPhoto(heroRes.data.value)
    }
    load()
  }, [])

  async function saveText() {
    setSaving(true)
    await Promise.all([
      upsertSetting('home_name', name),
      upsertSetting('home_tagline', tagline),
      upsertSetting('home_bio', bio),
    ])
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  async function uploadHeroPhoto(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingPhoto(true)
    const ext = file.name.split('.').pop()
    const path = `hero/photo_${Date.now()}.${ext}`
    const { error } = await supabase.storage.from('images').upload(path, file, { upsert: true })
    if (!error) {
      const { data } = supabase.storage.from('images').getPublicUrl(path)
      await upsertSetting('hero_photo_url', data.publicUrl)
      setHeroPhoto(data.publicUrl)
    }
    setUploadingPhoto(false)
    e.target.value = ''
  }

  async function uploadSticker(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingSticker(true)
    const ext = file.name.split('.').pop()
    const path = `stickers/sticker_${Date.now()}.${ext}`
    const { error } = await supabase.storage.from('images').upload(path, file)
    if (!error) {
      const { data } = supabase.storage.from('images').getPublicUrl(path)
      const { data: newSticker } = await supabase.from('home_stickers').insert({
        image_url: data.publicUrl,
        alt_text: file.name.replace(/\.[^.]+$/, ''),
        sort_order: stickers.length,
      }).select().single()
      if (newSticker) setStickers(prev => [...prev, newSticker])
    }
    setUploadingSticker(false)
    e.target.value = ''
  }

  async function deleteSticker(id) {
    await supabase.from('home_stickers').delete().eq('id', id)
    setStickers(prev => prev.filter(s => s.id !== id))
  }

  return (
    <div className="max-w-2xl">
      <h1 className="font-serif text-3xl font-bold text-ink mb-2">Home Page</h1>
      <p className="text-ink/50 font-sans text-sm mb-8">Edit the hero text, tagline, bio, photo, and sticker images.</p>

      {/* Text content */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-ink/5 mb-6">
        <h2 className="font-sans font-semibold text-ink mb-4 text-lg">✏️ Hero Text</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-sans font-medium text-ink/60 mb-1">Your Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full border border-ink/20 rounded-lg px-4 py-3 font-sans text-ink bg-cream focus:outline-none focus:border-ink"
              placeholder="Bella Besuud"
            />
          </div>
          <div>
            <label className="block text-sm font-sans font-medium text-ink/60 mb-1">Tagline (under your name)</label>
            <input
              type="text"
              value={tagline}
              onChange={e => setTagline(e.target.value)}
              className="w-full border border-ink/20 rounded-lg px-4 py-3 font-sans text-ink bg-cream focus:outline-none focus:border-ink"
              placeholder="UX Design · Creative · Fun"
            />
          </div>
          <div>
            <label className="block text-sm font-sans font-medium text-ink/60 mb-1">Short Bio</label>
            <textarea
              value={bio}
              onChange={e => setBio(e.target.value)}
              rows={3}
              className="w-full border border-ink/20 rounded-lg px-4 py-3 font-sans text-ink bg-cream focus:outline-none focus:border-ink resize-none"
              placeholder="Product designer passionate about..."
            />
          </div>
        </div>
        <div className="mt-4">
          <SaveBtn onClick={saveText} saving={saving} saved={saved} />
        </div>
      </div>

      {/* Hero photo */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-ink/5 mb-6">
        <h2 className="font-sans font-semibold text-ink mb-4 text-lg">📸 Hero Photo</h2>
        <p className="text-sm text-ink/50 font-sans mb-4">
          This photo appears floating in the hero section of the home page.
        </p>
        {heroPhoto && (
          <img src={heroPhoto} alt="Hero" className="w-32 h-40 object-cover rounded-xl mb-4 border border-ink/10" />
        )}
        <input type="file" ref={photoRef} accept="image/*" onChange={uploadHeroPhoto} className="hidden" />
        <button
          onClick={() => photoRef.current?.click()}
          disabled={uploadingPhoto}
          className="px-5 py-2 border border-ink/20 rounded-lg font-sans text-sm text-ink hover:bg-cream transition-colors disabled:opacity-50"
        >
          {uploadingPhoto ? 'Uploading…' : heroPhoto ? '🔄 Replace Photo' : '⬆️ Upload Photo'}
        </button>
      </div>

      {/* Stickers */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-ink/5">
        <h2 className="font-sans font-semibold text-ink mb-4 text-lg">🎨 Floating Sticker Images</h2>
        <p className="text-sm text-ink/50 font-sans mb-4">
          These images float around your name on the home page. Upload PNGs with transparent backgrounds for best results!
        </p>
        <div className="flex flex-wrap gap-3 mb-4">
          {stickers.map(sticker => (
            <div key={sticker.id} className="relative group">
              <img
                src={sticker.image_url}
                alt={sticker.alt_text}
                className="w-20 h-20 object-contain rounded-lg border border-ink/10 bg-sand p-1"
              />
              <button
                onClick={() => deleteSticker(sticker.id)}
                className="absolute -top-2 -right-2 w-5 h-5 bg-rust text-cream rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                ×
              </button>
            </div>
          ))}
        </div>
        <input type="file" ref={stickerRef} accept="image/*" onChange={uploadSticker} className="hidden" />
        <button
          onClick={() => stickerRef.current?.click()}
          disabled={uploadingSticker}
          className="px-5 py-2 border border-ink/20 rounded-lg font-sans text-sm text-ink hover:bg-cream transition-colors disabled:opacity-50"
        >
          {uploadingSticker ? 'Uploading…' : '➕ Add Sticker Image'}
        </button>
      </div>
    </div>
  )
}
