import { useEffect, useState, useRef } from 'react'
import { supabase } from '../../lib/supabase'
import BlockEditor, { makeBlock } from '../../components/admin/BlockEditor'

// ─── helpers ─────────────────────────────────────────────────────────────────

function uid() { return crypto.randomUUID() }

function slugify(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

function convertOldFieldsToBlocks(data) {
  const sections = [
    { heading: 'Overview',          field: data.overview },
    { heading: 'Problem',           field: data.problem },
    { heading: 'Research',          field: data.research },
    { heading: 'Design Decisions',  field: data.design_decisions },
    { heading: 'Final Product',     field: data.final_product },
    { heading: 'Reflection',        field: data.reflection },
  ]
  const blocks = []
  sections.forEach(({ heading, field }) => {
    if (!field) return
    blocks.push({ id: uid(), type: 'heading_large', content: heading })
    blocks.push({ id: uid(), type: 'body',          content: field })
  })
  if (data.prototype_video_url) {
    blocks.push({ id: uid(), type: 'video', content: data.prototype_video_url })
  }
  return blocks
}

const EMPTY_FORM = {
  title: '', subtitle: '', slug: '', short_description: '',
  cover_image_url: '', tags: [], sort_order: 0,
  meta_info: { type: '', role: '', team: '', timeline: '' },
}

function Field({ label, hint, children }) {
  return (
    <div>
      <label className="block text-sm font-sans font-semibold text-ink/70 mb-1">{label}</label>
      {hint && <p className="text-xs text-ink/40 font-sans mb-1.5">{hint}</p>}
      {children}
    </div>
  )
}

const inputCls = "w-full border border-ink/20 rounded-lg px-4 py-3 font-sans text-ink bg-cream focus:outline-none focus:border-ink text-sm"

// ─── main component ───────────────────────────────────────────────────────────

export default function AdminCaseStudies() {
  const [list, setList] = useState([])
  const [editing, setEditing] = useState(null)   // null | 'new' | id string
  const [form, setForm] = useState(EMPTY_FORM)
  const [contentBlocks, setContentBlocks] = useState([])
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const [uploadingCover, setUploadingCover] = useState(false)
  const coverRef = useRef()

  useEffect(() => { fetchList() }, [])

  async function fetchList() {
    const { data } = await supabase
      .from('case_studies')
      .select('id, title, slug, cover_image_url, sort_order')
      .order('sort_order')
    if (data) setList(data)
  }

  function startNew() {
    setForm({ ...EMPTY_FORM })
    setContentBlocks([])
    setEditing('new')
  }

  async function startEdit(id) {
    const { data } = await supabase.from('case_studies').select('*').eq('id', id).single()
    if (!data) return

    setForm({
      title:             data.title || '',
      subtitle:          data.subtitle || '',
      slug:              data.slug || '',
      short_description: data.short_description || '',
      cover_image_url:   data.cover_image_url || '',
      sort_order:        data.sort_order ?? 0,
      tags: Array.isArray(data.tags)
        ? data.tags
        : (data.tags ? JSON.parse(data.tags) : []),
      meta_info: data.meta_info || { type: '', role: '', team: '', timeline: '' },
    })

    // If no blocks yet, auto-convert old text fields
    const existing = data.content_blocks
    if (existing && Array.isArray(existing) && existing.length > 0) {
      setContentBlocks(existing)
    } else {
      setContentBlocks(convertOldFieldsToBlocks(data))
    }

    setEditing(id)
  }

  function setF(key, val) { setForm(f => ({ ...f, [key]: val })) }
  function setMeta(key, val) { setForm(f => ({ ...f, meta_info: { ...f.meta_info, [key]: val } })) }

  async function uploadCover(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingCover(true)
    const ext = file.name.split('.').pop()
    const path = `covers/cover_${Date.now()}.${ext}`
    const { error } = await supabase.storage.from('images').upload(path, file, { upsert: true })
    if (!error) {
      const { data } = supabase.storage.from('images').getPublicUrl(path)
      setF('cover_image_url', data.publicUrl)
    }
    setUploadingCover(false)
    e.target.value = ''
  }

  async function save() {
    if (!form.title) return
    setSaving(true)
    const slug = form.slug || slugify(form.title)
    const payload = {
      ...form,
      slug,
      content_blocks: contentBlocks,
    }

    let error
    if (editing === 'new') {
      ;({ error } = await supabase.from('case_studies').insert(payload))
    } else {
      ;({ error } = await supabase.from('case_studies').update(payload).eq('id', editing))
    }

    if (!error) { await fetchList(); setEditing(null) }
    setSaving(false)
  }

  async function deleteCs(id) {
    if (!window.confirm('Delete this case study? This cannot be undone.')) return
    setDeleting(id)
    await supabase.from('case_studies').delete().eq('id', id)
    await fetchList()
    setDeleting(null)
  }

  // ─── edit view ──────────────────────────────────────────────────────────────

  if (editing !== null) {
    return (
      <div className="max-w-2xl pb-16">
        <button
          onClick={() => setEditing(null)}
          className="text-sm text-ink/50 hover:text-ink font-sans mb-6 flex items-center gap-1 transition-colors"
        >
          ← Back to Case Studies
        </button>
        <h1 className="font-serif text-3xl font-bold text-ink mb-8">
          {editing === 'new' ? 'New Case Study' : 'Edit Case Study'}
        </h1>

        <div className="space-y-5">
          {/* Basic info */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-ink/5 space-y-4">
            <h2 className="font-sans font-semibold text-ink text-base">📋 Basic Info</h2>

            <Field label="Title *">
              <input
                type="text"
                value={form.title}
                onChange={e => {
                  setF('title', e.target.value)
                  if (!form.slug) setF('slug', slugify(e.target.value))
                }}
                className={inputCls}
                placeholder="Fresh Lifelines for Youth"
              />
            </Field>

            <Field label="Subtitle">
              <input
                type="text"
                value={form.subtitle}
                onChange={e => setF('subtitle', e.target.value)}
                className={inputCls}
                placeholder="Short descriptive subtitle"
              />
            </Field>

            <Field label="URL Slug" hint="Auto-filled from title. Used in the URL: /case-studies/your-slug">
              <input
                type="text"
                value={form.slug}
                onChange={e => setF('slug', e.target.value)}
                className={inputCls}
                placeholder="fresh-lifelines-for-youth"
              />
            </Field>

            <Field label="Short Description" hint="Shown on the home page card (1–2 sentences)">
              <textarea
                value={form.short_description}
                onChange={e => setF('short_description', e.target.value)}
                rows={2}
                className={`${inputCls} resize-none`}
                placeholder="A brief description of this project…"
              />
            </Field>

            <Field label="Tags" hint="Comma-separated — e.g. Mobile, Social Good, UX Research">
              <input
                type="text"
                value={Array.isArray(form.tags) ? form.tags.join(', ') : form.tags}
                onChange={e => setF('tags', e.target.value.split(',').map(t => t.trim()).filter(Boolean))}
                className={inputCls}
                placeholder="Mobile, Social Good, Case Management"
              />
            </Field>

            <Field label="Sort Order" hint="Lower numbers appear first on the home page">
              <input
                type="number"
                value={form.sort_order}
                onChange={e => setF('sort_order', parseInt(e.target.value) || 0)}
                className={inputCls}
              />
            </Field>
          </div>

          {/* Project meta */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-ink/5 space-y-4">
            <h2 className="font-sans font-semibold text-ink text-base">🏷️ Project Meta</h2>
            <div className="grid grid-cols-2 gap-4">
              {[
                { key: 'type',     label: 'Type',      placeholder: 'Client Project' },
                { key: 'role',     label: 'Your Role', placeholder: 'Product Designer' },
                { key: 'team',     label: 'Team',      placeholder: '1 PM, 2 Designers' },
                { key: 'timeline', label: 'Timeline',  placeholder: '5 months' },
              ].map(({ key, label, placeholder }) => (
                <Field key={key} label={label}>
                  <input
                    type="text"
                    value={form.meta_info[key]}
                    onChange={e => setMeta(key, e.target.value)}
                    className={inputCls}
                    placeholder={placeholder}
                  />
                </Field>
              ))}
            </div>
          </div>

          {/* Cover image */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-ink/5">
            <h2 className="font-sans font-semibold text-ink text-base mb-4">🖼️ Cover Image</h2>
            {form.cover_image_url && (
              <img
                src={form.cover_image_url}
                alt="Cover"
                className="w-full h-40 object-cover rounded-xl border border-ink/10 mb-4"
              />
            )}
            <input type="file" ref={coverRef} accept="image/*" onChange={uploadCover} className="hidden" />
            <button
              onClick={() => coverRef.current?.click()}
              disabled={uploadingCover}
              className="px-5 py-2 border border-ink/20 rounded-lg font-sans text-sm text-ink hover:bg-cream transition-colors disabled:opacity-50"
            >
              {uploadingCover ? 'Uploading…' : form.cover_image_url ? 'Replace Cover Image' : 'Upload Cover Image'}
            </button>
          </div>

          {/* Block editor */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-ink/5">
            <div className="flex items-start justify-between mb-2">
              <h2 className="font-sans font-semibold text-ink text-base">📝 Case Study Content</h2>
              <span className="text-xs text-ink/30 font-sans mt-0.5">{contentBlocks.length} block{contentBlocks.length !== 1 ? 's' : ''}</span>
            </div>
            <p className="text-sm text-ink/50 font-sans mb-5">
              Build your case study by adding content blocks. Drag the grip icon on the left to reorder them.
            </p>
            <BlockEditor blocks={contentBlocks} onChange={setContentBlocks} />
          </div>

          {/* Save / Cancel */}
          <div className="flex gap-3 pt-2">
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

  // ─── list view ──────────────────────────────────────────────────────────────

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-2">
        <h1 className="font-serif text-3xl font-bold text-ink">Case Studies</h1>
        <button
          onClick={startNew}
          className="px-5 py-2 bg-ink text-cream rounded-lg font-sans text-sm font-medium hover:bg-ink/80 transition-colors"
        >
          + New Case Study
        </button>
      </div>
      <p className="text-ink/50 font-sans text-sm mb-8">Add, edit, or delete case studies.</p>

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
