import { useEffect, useState, useRef } from 'react'
import { supabase } from '../../lib/supabase'

async function upsertSetting(key, value) {
  await supabase.from('site_settings').upsert({ key, value }, { onConflict: 'key' })
}

export default function AdminAbout() {
  const [bio, setBio] = useState('')
  const [photoUrl, setPhotoUrl] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const photoRef = useRef()

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('site_settings')
        .select('key, value')
        .in('key', ['about_bio', 'about_photo_url'])
      if (data) {
        const m = {}
        data.forEach(r => (m[r.key] = r.value))
        setBio(m.about_bio || '')
        setPhotoUrl(m.about_photo_url || '')
      }
    }
    load()
  }, [])

  async function save() {
    setSaving(true)
    await Promise.all([
      upsertSetting('about_bio', bio),
      upsertSetting('about_photo_url', photoUrl),
    ])
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  async function uploadPhoto(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingPhoto(true)
    const ext = file.name.split('.').pop()
    const path = `about/photo_${Date.now()}.${ext}`
    const { error } = await supabase.storage.from('images').upload(path, file, { upsert: true })
    if (!error) {
      const { data } = supabase.storage.from('images').getPublicUrl(path)
      setPhotoUrl(data.publicUrl)
    }
    setUploadingPhoto(false)
    e.target.value = ''
  }

  return (
    <div className="max-w-2xl">
      <h1 className="font-serif text-3xl font-bold text-ink mb-2">About Page</h1>
      <p className="text-ink/50 font-sans text-sm mb-8">Edit your photo and bio that appear on the About page.</p>

      <div className="space-y-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-ink/5">
          <h2 className="font-sans font-semibold text-ink mb-4 text-base">📸 Your Photo</h2>
          {photoUrl && (
            <img src={photoUrl} alt="About" className="w-32 h-40 object-cover rounded-xl mb-4 border border-ink/10" />
          )}
          <input type="file" ref={photoRef} accept="image/*" onChange={uploadPhoto} className="hidden" />
          <button
            onClick={() => photoRef.current?.click()}
            disabled={uploadingPhoto}
            className="px-5 py-2 border border-ink/20 rounded-lg font-sans text-sm text-ink hover:bg-cream transition-colors disabled:opacity-50"
          >
            {uploadingPhoto ? 'Uploading…' : photoUrl ? '🔄 Replace Photo' : '⬆️ Upload Photo'}
          </button>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-ink/5">
          <h2 className="font-sans font-semibold text-ink mb-4 text-base">✍️ Bio</h2>
          <p className="text-xs text-ink/40 font-sans mb-3">
            You can use blank lines to create paragraphs. No special formatting needed.
          </p>
          <textarea
            value={bio}
            onChange={e => setBio(e.target.value)}
            rows={12}
            className="w-full border border-ink/20 rounded-lg px-4 py-3 font-sans text-ink bg-cream focus:outline-none focus:border-ink resize-none text-sm leading-relaxed"
            placeholder="Hi! I'm Bella — a product designer passionate about social good and human-centered design.

I studied at Cornell University where I worked on projects that bridged technology and community impact.

In my free time, I love photography, graphic design, and exploring new places."
          />
          <div className="mt-4">
            <button
              onClick={save}
              disabled={saving}
              className="px-6 py-2 bg-ink text-cream rounded-lg font-sans text-sm font-medium hover:bg-ink/80 transition-colors disabled:opacity-50"
            >
              {saving ? 'Saving…' : saved ? '✓ Saved!' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
