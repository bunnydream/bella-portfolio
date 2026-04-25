import { useState, useRef } from 'react'
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { supabase } from '../../lib/supabase'

// ─── helpers ─────────────────────────────────────────────────────────────────

function uid() {
  return crypto.randomUUID()
}

export const TOP_BLOCK_TYPES = [
  { type: 'heading_large',  label: 'Heading (Large)',   icon: 'H1', desc: 'Big section title' },
  { type: 'heading_medium', label: 'Heading (Medium)',  icon: 'H2', desc: 'Smaller sub-heading' },
  { type: 'body',           label: 'Body Text',         icon: '¶',  desc: 'Paragraph or multi-line text' },
  { type: 'image',          label: 'Image',             icon: '⬜', desc: 'Upload an image from your device' },
  { type: 'video',          label: 'Prototype Video',   icon: '▶',  desc: 'Paste a YouTube or Vimeo link' },
  { type: 'columns',        label: '2 Columns',         icon: '▥',  desc: 'Two blocks side by side' },
]

const CHILD_BLOCK_TYPES = TOP_BLOCK_TYPES.filter(b => b.type !== 'columns')

export function makeBlock(type) {
  if (type === 'columns') {
    return {
      id: uid(), type: 'columns',
      children: [
        { id: uid(), type: 'body', content: '' },
        { id: uid(), type: 'body', content: '' },
      ],
    }
  }
  return { id: uid(), type, content: '' }
}

function blockLabel(type) {
  return TOP_BLOCK_TYPES.find(b => b.type === type)?.label ?? type
}

// ─── icons ────────────────────────────────────────────────────────────────────

function GripIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
      <circle cx="4"  cy="3"  r="1.3" /><circle cx="10" cy="3"  r="1.3" />
      <circle cx="4"  cy="7"  r="1.3" /><circle cx="10" cy="7"  r="1.3" />
      <circle cx="4"  cy="11" r="1.3" /><circle cx="10" cy="11" r="1.3" />
    </svg>
  )
}

function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <path d="M2 4h10M5 4V2.5h4V4M5.5 6.5v4M8.5 6.5v4M3 4l.8 7.5h6.4L11 4" />
    </svg>
  )
}

function ChevronIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M2 4l3 3 3-3" />
    </svg>
  )
}

// ─── image block ──────────────────────────────────────────────────────────────

function ImageBlockEditor({ block, onChange }) {
  const fileRef = useRef()
  const [uploading, setUploading] = useState(false)

  async function handleUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    const ext = file.name.split('.').pop()
    const path = `blocks/img_${Date.now()}.${ext}`
    const { error } = await supabase.storage.from('images').upload(path, file)
    if (!error) {
      const { data } = supabase.storage.from('images').getPublicUrl(path)
      onChange({ ...block, content: data.publicUrl })
    }
    setUploading(false)
    e.target.value = ''
  }

  return (
    <div className="space-y-3">
      {block.content ? (
        <img
          src={block.content}
          alt=""
          className="w-full max-h-56 object-cover rounded-lg border border-ink/10"
        />
      ) : (
        <div className="w-full h-28 bg-sand rounded-lg border-2 border-dashed border-ink/20 flex items-center justify-center text-ink/30 text-sm font-sans">
          No image uploaded yet
        </div>
      )}
      <input type="file" ref={fileRef} accept="image/*" onChange={handleUpload} className="hidden" />
      <button
        onClick={() => fileRef.current?.click()}
        disabled={uploading}
        className="px-4 py-2 border border-ink/20 rounded-lg text-sm font-sans text-ink hover:bg-sand transition-colors disabled:opacity-50"
      >
        {uploading ? 'Uploading…' : block.content ? 'Replace Image' : 'Upload Image'}
      </button>
    </div>
  )
}

// ─── video block ──────────────────────────────────────────────────────────────

function VideoBlockEditor({ block, onChange }) {
  const isYouTube = block.content?.includes('youtu')
  const isVimeo   = block.content?.includes('vimeo')
  const detected  = block.content && (isYouTube || isVimeo)
  const invalid   = block.content && !detected

  return (
    <div className="space-y-2">
      <input
        type="url"
        value={block.content}
        onChange={e => onChange({ ...block, content: e.target.value })}
        placeholder="Paste a YouTube or Vimeo link…"
        className="w-full border border-ink/20 rounded-lg px-3 py-2.5 font-sans text-sm text-ink bg-cream focus:outline-none focus:border-ink"
      />
      {detected && (
        <p className="text-xs text-sage font-sans">
          ✓ {isYouTube ? 'YouTube' : 'Vimeo'} link detected — will embed automatically
        </p>
      )}
      {invalid && (
        <p className="text-xs text-rust font-sans">
          Paste a YouTube or Vimeo link
        </p>
      )}
    </div>
  )
}

// ─── child block editor (inside columns) ─────────────────────────────────────

function ChildBlockEditor({ block, onChange }) {
  const [typeOpen, setTypeOpen] = useState(false)
  const typeInfo = CHILD_BLOCK_TYPES.find(b => b.type === block.type)

  function changeType(newType) {
    onChange({ ...makeBlock(newType), id: block.id })
    setTypeOpen(false)
  }

  const inputBase = "w-full border border-ink/20 rounded-lg px-3 py-2.5 font-sans text-sm text-ink bg-white focus:outline-none focus:border-ink"

  return (
    <div className="space-y-2">
      {/* Type selector */}
      <div className="relative">
        <button
          onClick={() => setTypeOpen(p => !p)}
          className="w-full flex items-center justify-between px-3 py-2 bg-white rounded-lg border border-ink/10 hover:border-ink/25 transition-colors text-sm font-sans text-ink"
        >
          <span className="flex items-center gap-2">
            <span className="text-xs font-mono bg-sand px-1.5 py-0.5 rounded">{typeInfo?.icon}</span>
            {typeInfo?.label}
          </span>
          <ChevronIcon />
        </button>

        {typeOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setTypeOpen(false)} />
            <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl border border-ink/10 shadow-xl z-20 overflow-hidden">
              {CHILD_BLOCK_TYPES.map(bt => (
                <button
                  key={bt.type}
                  onClick={() => changeType(bt.type)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-sand transition-colors text-left"
                >
                  <span className="text-xs font-mono bg-sand px-1.5 py-0.5 rounded w-6 text-center">{bt.icon}</span>
                  <span className="text-sm font-sans text-ink">{bt.label}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Content */}
      {(block.type === 'heading_large' || block.type === 'heading_medium') && (
        <input
          type="text"
          value={block.content}
          onChange={e => onChange({ ...block, content: e.target.value })}
          placeholder="Heading text…"
          className={`${inputBase} ${block.type === 'heading_large' ? 'font-bold text-base' : 'font-semibold'}`}
        />
      )}
      {block.type === 'body' && (
        <textarea
          value={block.content}
          onChange={e => onChange({ ...block, content: e.target.value })}
          rows={4}
          placeholder="Write your text here…"
          className={`${inputBase} resize-none leading-relaxed`}
        />
      )}
      {block.type === 'image' && (
        <ImageBlockEditor block={block} onChange={onChange} />
      )}
      {block.type === 'video' && (
        <VideoBlockEditor block={block} onChange={onChange} />
      )}
    </div>
  )
}

// ─── columns block editor ─────────────────────────────────────────────────────

function ColumnsBlockEditor({ block, onChange }) {
  function updateChild(idx, child) {
    const children = [...block.children]
    children[idx] = child
    onChange({ ...block, children })
  }

  return (
    <div className="grid grid-cols-2 gap-4">
      {block.children.map((child, idx) => (
        <div key={child.id} className="bg-sand/50 rounded-xl p-3 border border-ink/8">
          <p className="text-xs tracking-widest uppercase text-ink/40 font-sans mb-3">
            {idx === 0 ? 'Left' : 'Right'} Column
          </p>
          <ChildBlockEditor
            block={child}
            onChange={updated => updateChild(idx, updated)}
          />
        </div>
      ))}
    </div>
  )
}

// ─── single sortable block ────────────────────────────────────────────────────

function SortableBlock({ block, onChange, onDelete }) {
  const {
    attributes, listeners,
    setNodeRef, transform, transition,
    isDragging,
  } = useSortable({ id: block.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const inputBase = "w-full border border-ink/20 rounded-lg px-3 py-2.5 font-sans text-sm text-ink bg-cream focus:outline-none focus:border-ink"

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex gap-3 ${isDragging ? 'opacity-40' : ''}`}
    >
      {/* Drag handle */}
      <button
        {...attributes}
        {...listeners}
        className="flex-shrink-0 mt-[14px] p-1.5 rounded cursor-grab active:cursor-grabbing text-ink/20 hover:text-ink/50 hover:bg-ink/5 transition-colors"
        title="Drag to reorder"
      >
        <GripIcon />
      </button>

      {/* Card */}
      <div className="flex-1 min-w-0 bg-white rounded-xl border border-ink/8 shadow-sm overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-sand/60 border-b border-ink/5">
          <span className="text-xs tracking-widest uppercase text-ink/40 font-sans font-medium">
            {blockLabel(block.type)}
          </span>
          <button
            onClick={onDelete}
            className="p-1.5 rounded text-ink/25 hover:text-rust hover:bg-rust/10 transition-colors"
            title="Delete this block"
          >
            <TrashIcon />
          </button>
        </div>

        {/* Body */}
        <div className="p-4">
          {(block.type === 'heading_large' || block.type === 'heading_medium') && (
            <input
              type="text"
              value={block.content}
              onChange={e => onChange({ ...block, content: e.target.value })}
              placeholder="Type your heading…"
              className={`${inputBase} ${block.type === 'heading_large' ? 'text-xl font-bold' : 'text-base font-semibold'}`}
            />
          )}
          {block.type === 'body' && (
            <textarea
              value={block.content}
              onChange={e => onChange({ ...block, content: e.target.value })}
              rows={5}
              placeholder="Write your text here…"
              className={`${inputBase} resize-none leading-relaxed`}
            />
          )}
          {block.type === 'image' && (
            <ImageBlockEditor block={block} onChange={onChange} />
          )}
          {block.type === 'video' && (
            <VideoBlockEditor block={block} onChange={onChange} />
          )}
          {block.type === 'columns' && (
            <ColumnsBlockEditor block={block} onChange={onChange} />
          )}
        </div>
      </div>
    </div>
  )
}

// ─── add block menu ───────────────────────────────────────────────────────────

function AddBlockMenu({ onAdd }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="relative mt-1">
      <button
        onClick={() => setOpen(p => !p)}
        className="w-full flex items-center justify-center gap-2 py-3.5 border-2 border-dashed border-ink/15 rounded-xl text-sm font-sans text-ink/40 hover:border-ink/30 hover:text-ink/60 transition-all"
      >
        <span className="text-xl leading-none font-light">+</span>
        Add Block
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute bottom-full left-0 right-0 mb-2 bg-white rounded-2xl border border-ink/10 shadow-xl z-20 overflow-hidden">
            <div className="px-4 py-3 border-b border-ink/5">
              <p className="text-xs tracking-widest uppercase text-ink/40 font-sans text-center">
                Choose a block type
              </p>
            </div>
            <div className="p-2">
              {TOP_BLOCK_TYPES.map(bt => (
                <button
                  key={bt.type}
                  onClick={() => { onAdd(bt.type); setOpen(false) }}
                  className="w-full flex items-center gap-4 px-3 py-3 rounded-xl hover:bg-sand transition-colors text-left"
                >
                  <span className="w-9 h-9 rounded-lg bg-sand flex items-center justify-center text-base font-mono flex-shrink-0 text-ink/70">
                    {bt.icon}
                  </span>
                  <div>
                    <p className="text-sm font-sans font-medium text-ink leading-tight">{bt.label}</p>
                    <p className="text-xs text-ink/40 font-sans mt-0.5">{bt.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

// ─── main export ──────────────────────────────────────────────────────────────

export default function BlockEditor({ blocks, onChange }) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  function handleDragEnd({ active, over }) {
    if (!over || active.id === over.id) return
    const oldIdx = blocks.findIndex(b => b.id === active.id)
    const newIdx = blocks.findIndex(b => b.id === over.id)
    onChange(arrayMove(blocks, oldIdx, newIdx))
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={blocks.map(b => b.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-3">
          {blocks.length === 0 && (
            <div className="py-10 text-center text-ink/30 font-serif italic text-base border-2 border-dashed border-ink/10 rounded-xl">
              No blocks yet — click "Add Block" to start building
            </div>
          )}
          {blocks.map(block => (
            <SortableBlock
              key={block.id}
              block={block}
              onChange={updated => onChange(blocks.map(b => b.id === block.id ? updated : b))}
              onDelete={() => onChange(blocks.filter(b => b.id !== block.id))}
            />
          ))}
        </div>
      </SortableContext>

      <AddBlockMenu onAdd={type => onChange([...blocks, makeBlock(type)])} />
    </DndContext>
  )
}
