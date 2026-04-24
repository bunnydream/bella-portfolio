import { useEffect, useState, useRef } from 'react'
import { supabase } from '../../lib/supabase'

const EMPTY_CS = {
  title: '', subtitle: '', slug: '', short_description: '',
  overview: '', problem: '', research: '', design_decisions: '',
  final_product: '', reflection: '', prototype_video_url: '',
  cover_image_url: '', tags: [],
  meta_info: { type: '', role: '', team: '', timeline: '' },
  sort_order: 0,
}

function slugify(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

function Field({ label, hint, children }) {
  return (
    <div>
      <label className="block text-sm font-sans font-semibold text-ink/70 mb-1">{label}</label>
      {hint && <p className="text-xs text-ink/40 font-sans mb-1">{hint}</p>}
      {children}
    </div>
  )
}

const inputCls = "w-full border border-ink/20 rounded-lg px-4 py-3 font-sans text-ink bg-cream focus:outline-none focus:border-ink text-sm"
const textareaCls = `${inputCls} resize-none leading-relaxed`

export default function AdminCaseStudies() {
  const [list, setList] = useState([])
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_CS)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const [uploadingCover, setUploadingCover] = useState(false)
  const coverRef = useRef()

  useEffect(() => {
    fetchList()
  }, [])

  async function fetchList() {
    const { data } = await supabase.from('case_studies').select('id,title,slug,cover_image_url,sort_order').order('sort_order')
    if (data) setList(data)
  }

  function startNew() {
    setForm({ ...EMPTY_CS })
    setEditing('new')
  }

  async function startEdit(id) {
    const { data } = await supabase.from('case_studies').select('*').eq('id', id).single()
    if (data) {
      setForm({
        ...EMPTY_CS,
        ...data,
        tags: Array.isArray(data.tags) ? data.tags : (data.tags ? JSON.parse(data.tags) : []),
        meta_info: data.meta_info || { type: '', role: '', team: '', timeline: '' },
        prototype_video_url: data.prototype_video_url || '',
      })
      setEditing(id)
    }
  }

  function set(key, val) {
    setForm(f => ({ ...f, [key]: val }))
  }

  function setMeta(key, val) {
    setForm(f => ({ ...f, meta_info: { ...f.meta_info, [key]: val } }))
  }

  async function uploadCover(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingCover(true)
    const ext = file.name.split('.').pop()
    const path = `covers/cover_${Date.now()}.${ext}`
    const { error } = await supabase.storage.from('images').upload(path, file, { upsert: true })
    if (!error) {
      const { data } = supabase.storage.from('images').getPublicUrl(path)
      set('cover_image_url', data.publicUrl)
    }
    setUploadingCover(false)
    e.target.value = ''
  }

  async function save() {
    setSaving(true)
    const slug = form.slug || slugify(form.title)
    const payload = {
      ...form,
      slug,
      tags: form.tags,
      meta_info: form.meta_info,
      prototype_video_url: form.prototype_video_url || null,
    }
    delete payload.id

    if (editing === 'new') {
      const { error } = await supabase.from('case_studies').insert(payload)
      if (!error) { await fetchList(); setEditing(null) }
    } else {
      const { error } = await supabase.from('case_studies').update(payload).eq('id', editing)
      if (!error) { await fetchList(); setEditing(null) }
    }
    setSaving(false)
  }

  async function deleteCs(id) {
    if (!window.confirm('Are you sure you want to delete this case study? This cannot be undone.')) return
    setDeleting(id)
    await supabase.from('case_studies').delete().eq('id', id)
    await fetchList()
    setDeleting(null)
  }

  if (editing !== null) {
    return (
      <div className="max-w-2xl">
        <button
          onClick={() => setEditing(null)}
          className="text-sm text-ink/50 hover:text-ink font-sans mb-6 flex items-center gap-1"
        >
          ← Back to Case Studies
        </button>
        <h1 className="font-serif text-3xl font-bold text-ink mb-6">
          {editing === 'new' ? 'New Case Study' : 'Edit Case Study'}
        </h1>

        <div className="space-y-5">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-ink/5 space-y-4">
            <h2 className="font-sans font-semibold text-ink text-base">📋 Basic Info</h2>
            <Field label="Title *">
              <input type="text" value={form.title} onChange={e => { set('title', e.target.value); if (!form.slug) set('slug', slugify(e.target.value)) }} className={inputCls} placeholder="Fresh Lifelines for Youth" />
            </Field>
            <Field label="Subtitle">
              <input type="text" value={form.subtitle} onChange={e => set('subtitle', e.target.value)} className={inputCls} placeholder="Short descriptive subtitle" />
            </Field>
            <Field label="URL Slug" hint="Auto-filled from title. Used in the URL: /case-studies/your-slug">
              <input type="text" value={form.slug} onChange={e => set('slug', e.target.value)} className={inputCls} placeholder="fresh-lifelines-for-youth" />
            </Field>
            <Field label="Short Description" hint="Shown on the home page card">
              <textarea value={form.short_description} onChange={e => set('short_description', e.target.value)} rows={2} className={textareaCls} placeholder="One or two sentences describing this project..." />
            </Field>
            <Field label="Tags" hint="Comma-separated (e.g. Mobile, Social Good, UX Research)">
              <input
                type="text"
                value={Array.isArray(form.tags) ? form.tags.join(', ') : form.tags}
                onChange={e => set('tags', e.target.value.split(',').map(t => t.trim()).filter(Boolean))}
                className={inputCls}
                placeholder="Mobile, Social Good, Case Management"
              />
            </Field>
            <Field label="Sort Order" hint="Lower numbers show first">
              <input type="number" value={form.sort_order} onChange={e => set('sort_order', parseInt(e.target.value) || 0)} className={inputCls} />
            </Field>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-ink/5 space-y-4">
            <h2 className="font-sans font-semibold text-ink text-base">🏷️ Project Meta</h2>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Type">
                <input type="text" value={form.meta_info.type} onChange={e => setMeta('type', e.target.value)} className={inputCls} placeholder="Client Project" />
              </Field>
              <Field label="Your Role">
                <input type="text" value={form.meta_info.role} onChange={e => setMeta('role', e.target.value)} className={inputCls} placeholder="Product Designer" />
              </Field>
              <Field label="Team">
                <input type="text" value={form.meta_info.team} onChange={e => setMeta('team', e.target.value)} className={inputCls} placeholder="1 PM, 2 Designers" />
              </Field>
              <Field label="Timeline">
                <input type="text" value={form.meta_info.timeline} onChange={e => setMeta('timeline', e.target.value)} className={inputCls} placeholder="5 months" />
              </Field>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-ink/5 space-y-4">
            <h2 className="font-sans font-semibold text-ink text-base">🖼️ Cover Image</h2>
            {form.cover_image_url && (
              <img src={form.cover_image_url} alt="Cover" className="w-full h-40 object-cover rounded-xl border border-ink/10" />
            )}
            <input type="file" ref={coverRef} accept="image/*" onChange={uploadCover} className="hidden" />
            <button
              onClick={() => coverRef.current?.click()}
              disabled={uploadingCover}
              className="px-5 py-2 border border-ink/20 rounded-lg font-sans text-sm text-ink hover:bg-cream transition-colors disabled:opacity-50"
            >
              {uploadingCover ? 'Uploading…' : form.cover_image_url ? '🔄 Replace Cover Image' : '⬆️ Upload Cover Image'}
            </button>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-ink/5 space-y-4">
            <h2 className="font-sans font-semibold text-ink text-base">📝 Case Study Content</h2>
            {[
              { key: 'overview', label: 'Overview', rows: 5 },
              { key: 'problem', label: 'Problem', rows: 4 },
              { key: 'research', label: 'Research', rows: 5 },
              { key: 'design_decisions', label: 'Design Decisions', rows: 6 },
              { key: 'final_product', label: 'Final Product', rows: 4 },
              { key: 'reflection', label: 'Reflection', rows: 4 },
            ].map(({ key, label, rows }) => (
              <Field key={key} label={label}>
                <textarea value={form[key]} onChange={e => set(key, e.target.value)} rows={rows} className={textareaCls} placeholder={`Write about the ${label.toLowerCase()}…`} />
              </Field>
            ))}
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-ink/5">
            <h2 className="font-sans font-semibold text-ink text-base mb-3">🎬 Prototype Video Link</h2>
            <p className="text-sm text-ink/50 font-sans mb-3">
              Paste a YouTube or Vimeo link — the site will automatically embed it in the Final Product section.
            </p>
            <input
              type="url"
              value={form.prototype_video_url}
              onChange={e => set('prototype_video_url', e.target.value)}
              className={inputCls}
              placeholder="https://www.youtube.com/watch?v=... or https://vimeo.com/..."
            />
          </div>

          <div className="flex gap-3">
            <button
              onClick={save}
              disabled={saving || !form.title}
              className="flex-1 py-3 bg-ink text-cream rounded-lg font-sans font-medium text-sm hover:bg-ink/80 transition-colors disabled:opacity-50"
            >
              {saving ? 'Saving…' : '💾 Save Case Study'}
            </button>
            <button
              onClick={() => setEditing(null)}
              className="px-6 py-3 border border-ink/20 rounded-lg font-sans text-sm text-ink hover:bg-cream transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-2">
        <h1 className="font-serif text-3xl font-bold text-ink">Case Studies</h1>
        <button
          onClick={startNew}
          className="px-5 py-2 bg-ink text-cream rounded-lg font-sans text-sm font-medium hover:bg-ink/80 transition-colors"
        >
          ➕ New Case Study
        </button>
      </div>
      <p className="text-ink/50 font-sans text-sm mb-8">Add, edit, or delete your case studies.</p>

      {list.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-ink/5">
          <p className="font-serif italic text-ink/40 text-lg mb-4">No case studies yet.</p>
          <button onClick={startNew} className="px-6 py-3 bg-ink text-cream rounded-lg font-sans text-sm">
            Add Your First Case Study
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {list.map(cs => (
            <div key={cs.id} className="bg-white rounded-xl p-4 border border-ink/5 flex items-center gap-4 shadow-sm">
              {cs.cover_image_url ? (
                <img src={cs.cover_image_url} alt="" className="w-16 h-12 rounded-lg object-cover flex-shrink-0" />
              ) : (
                <div className="w-16 h-12 rounded-lg bg-sand flex-shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <p className="font-sans font-medium text-ink text-sm truncate">{cs.title}</p>
                <p className="text-xs text-ink/40 font-sans">/case-studies/{cs.slug}</p>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <button
                  onClick={() => startEdit(cs.id)}
                  className="px-3 py-1.5 border border-ink/20 rounded-lg font-sans text-xs text-ink hover:bg-cream transition-colors"
                >
                  ✏️ Edit
                </button>
                <button
                  onClick={() => deleteCs(cs.id)}
                  disabled={deleting === cs.id}
                  className="px-3 py-1.5 border border-rust/30 rounded-lg font-sans text-xs text-rust hover:bg-rust/10 transition-colors disabled:opacity-50"
                >
                  {deleting === cs.id ? '…' : '🗑️'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
