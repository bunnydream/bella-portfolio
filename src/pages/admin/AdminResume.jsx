import { useEffect, useState, useRef } from 'react'
import { supabase } from '../../lib/supabase'

export default function AdminResume() {
  const [resumeUrl, setResumeUrl] = useState('')
  const [uploading, setUploading] = useState(false)
  const [saved, setSaved] = useState(false)
  const fileRef = useRef()

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('site_settings')
        .select('value')
        .eq('key', 'resume_url')
        .single()
      if (data?.value) setResumeUrl(data.value)
    }
    load()
  }, [])

  async function uploadResume(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    const path = `resume/resume_${Date.now()}.pdf`
    const { error } = await supabase.storage.from('images').upload(path, file, {
      contentType: 'application/pdf',
      upsert: true,
    })
    if (!error) {
      const { data } = supabase.storage.from('images').getPublicUrl(path)
      await supabase.from('site_settings').upsert(
        { key: 'resume_url', value: data.publicUrl },
        { onConflict: 'key' }
      )
      setResumeUrl(data.publicUrl)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    }
    setUploading(false)
    e.target.value = ''
  }

  return (
    <div className="max-w-xl">
      <h1 className="font-serif text-3xl font-bold text-ink mb-2">Resume PDF</h1>
      <p className="text-ink/50 font-sans text-sm mb-8">
        Upload your resume as a PDF. The "Resume" link in the navbar will open it in a new tab.
      </p>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-ink/5 space-y-6">
        {resumeUrl ? (
          <div className="p-4 bg-sage/20 rounded-xl border border-sage/30">
            <p className="text-sm font-sans font-medium text-ink mb-1">✅ Resume is live</p>
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-rust font-sans hover:underline break-all"
            >
              {resumeUrl}
            </a>
            <div className="mt-3">
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-ink/60 hover:text-ink font-sans"
              >
                📄 Preview PDF in new tab →
              </a>
            </div>
          </div>
        ) : (
          <div className="p-4 bg-sand rounded-xl border border-ink/10">
            <p className="text-sm font-sans text-ink/50">No resume uploaded yet. The Resume link in the navbar will be hidden until you upload one.</p>
          </div>
        )}

        {saved && (
          <div className="p-4 bg-sage/20 rounded-xl border border-sage/30">
            <p className="text-sm font-sans font-medium text-ink">✅ Resume uploaded and updated successfully!</p>
          </div>
        )}

        <div>
          <h2 className="font-sans font-semibold text-ink mb-3 text-base">
            {resumeUrl ? '🔄 Replace Resume' : '⬆️ Upload Resume'}
          </h2>
          <p className="text-sm text-ink/50 font-sans mb-4">
            Upload a PDF file. It will be publicly accessible via the Resume link in your navbar.
          </p>
          <input type="file" ref={fileRef} accept=".pdf,application/pdf" onChange={uploadResume} className="hidden" />
          <button
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="px-6 py-3 bg-ink text-cream rounded-lg font-sans text-sm font-medium hover:bg-ink/80 transition-colors disabled:opacity-50 w-full"
          >
            {uploading ? 'Uploading your resume…' : '📄 Choose PDF File'}
          </button>
        </div>
      </div>
    </div>
  )
}
