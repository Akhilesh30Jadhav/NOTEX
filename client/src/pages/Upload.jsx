// src/pages/Upload.jsx
import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import api from '../utils/api.js';
import { materialCatalog } from '../utils/materialCatalog.js';

const DEPARTMENTS = ['CSE', 'CSE AIML', 'CSE AIDS', 'CSE Business Studies', 'ECE', 'ME', 'CE'];
const CATEGORIES  = ['Notes', 'Past Paper', 'Lab Manual', 'Assignment', 'Syllabus', 'Reference Book'];
const YEARS       = [1, 2, 3, 4];

export default function Upload() {
  const { user } = useAuth();
  const toast     = useToast();
  const navigate  = useNavigate();

  const [form, setForm] = useState({
    title: '',
    description: '',
    subject: '',
    department: '',
    year: '',
    category: '',
    tags: '',
  });
  const [selectedCardId, setSelectedCardId] = useState('');
  const [file, setFile]         = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress]   = useState(0);
  const fileRef = useRef();

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  const selectedCard = materialCatalog.find((card) => card.id === selectedCardId);
  const cardLocked = Boolean(selectedCardId);

  const applyCard = (card) => {
    if (!card) return;
    setForm(prev => ({
      ...prev,
      title: card.title || prev.title,
      subject: card.subject || prev.subject,
      department: card.branch || prev.department,
      year: card.year ? String(card.year) : prev.year,
      category: card.category || prev.category,
    }));
  };

  const handleCardSelect = (e) => {
    const value = e.target.value;
    setSelectedCardId(value);
    if (!value) return;
    const card = materialCatalog.find((item) => item.id === value);
    applyCard(card);
  };

  const isAdmin = user?.role === 'admin';
  const MAX_SIZE = isAdmin ? 50 * 1024 * 1024 : 10 * 1024 * 1024;
  const ALLOWED_TYPES = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.ms-powerpoint',
    'text/plain',
  ];

  const handleFile = f => {
    if (!f) return;
    // Admins can upload anything; students are restricted
    if (!isAdmin && !ALLOWED_TYPES.includes(f.type)) {
      toast.error('Only PDF, DOCX, PPTX and TXT files are allowed.');
      return;
    }
    if (f.size > MAX_SIZE) {
      toast.error(`File too large. Max size: ${isAdmin ? '50MB' : '10MB'}.`);
      return;
    }
    setFile(f);
  };

  const handleDrop = e => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    handleFile(f);
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!file) { toast.error('Please select a file to upload.'); return; }
    if (!form.title.trim()) { toast.error('Title is required.'); return; }

    const formData = new FormData();
    formData.append('file', file);
    Object.entries(form).forEach(([k, v]) => formData.append(k, v));

    setUploading(true);
    // Simulate progress for UX (real upload is streamed)
    const prog = setInterval(() => setProgress(p => Math.min(p + 8, 85)), 200);

    try {
      await api.post('/materials/upload', formData);
      clearInterval(prog);
      setProgress(100);
      toast.success('Material uploaded successfully! 🎉');
      setTimeout(() => navigate('/materials'), 1500);
    } catch (err) {
      clearInterval(prog);
      setProgress(0);
      toast.error(err.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const fileIcon = () => {
    if (!file) return '📁';
    if (file.type === 'application/pdf') return '📄';
    if (file.name.endsWith('.docx')) return '📝';
    if (file.name.endsWith('.pptx')) return '📊';
    return '📃';
  };

  const formatSize = bytes => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div style={{ minHeight: '100vh', color: '#fff', padding: '3rem 1.5rem' }}>
      <div style={{ maxWidth: '760px', margin: '0 auto' }}>

        {/* Header */}
        <div style={{ marginBottom: '2.5rem' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
            padding: '0.25rem 0.75rem', background: '#18181b',
            borderRadius: '6px', border: '1px solid #27272a', marginBottom: '1rem',
          }}>
            <span style={{ fontSize: '12px' }}>⬆️</span>
            <span style={{ color: '#a1a1aa', fontWeight: 600, fontSize: '12px', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              Contribute
            </span>
          </div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '0.5rem' }}>
            Upload <span style={{ color: '#818cf8' }}>Material</span>
          </h1>
          <p style={{ color: '#a1a1aa', fontSize: '1rem', lineHeight: 1.6 }}>
            Share notes, past papers, or lab manuals with your fellow students.
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

          {/* ── Drop Zone ── */}
          <div
            onClick={() => !uploading && fileRef.current?.click()}
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            style={{
              border: `2px dashed ${dragOver ? '#818cf8' : file ? '#10b981' : '#27272a'}`,
              borderRadius: '10px',
              padding: '2.5rem',
              textAlign: 'center',
              cursor: uploading ? 'not-allowed' : 'pointer',
              transition: 'border-color 0.2s ease, background 0.2s ease',
              background: dragOver ? 'rgba(129,140,248,0.07)' : file ? 'rgba(16,185,129,0.05)' : 'rgba(24,24,27,0.5)',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <input ref={fileRef} type="file" accept={isAdmin ? '*/*' : '.pdf,.docx,.pptx,.ppt,.txt'} onChange={e => handleFile(e.target.files[0])} style={{ display: 'none' }} />

            {file ? (
              <div>
                <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>{fileIcon()}</div>
                <p style={{ fontWeight: 700, color: '#fff', fontSize: '1rem', marginBottom: '0.25rem' }}>{file.name}</p>
                <p style={{ color: '#6ee7b7', fontSize: '13px' }}>{formatSize(file.size)}</p>
                {!uploading && (
                  <button type="button" onClick={e => { e.stopPropagation(); setFile(null); setProgress(0); }}
                    style={{ marginTop: '1rem', background: 'none', border: '1px solid #3f3f46', color: '#a1a1aa', padding: '0.4rem 1rem', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' }}>
                    Remove
                  </button>
                )}
              </div>
            ) : (
              <div>
                <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>☁️</div>
                <p style={{ fontWeight: 600, color: '#fff', marginBottom: '0.5rem' }}>
                  Drop your file here or <span style={{ color: '#818cf8' }}>browse</span>
                </p>
                <p style={{ color: '#71717a', fontSize: '13px' }}>
                  {isAdmin
                    ? 'Any file type — PDF, PPT, PPTX, DOCX, ZIP, images — max 50 MB (Admin)'
                    : 'PDF, DOCX, PPTX, TXT — max 10 MB'}
                </p>
              </div>
            )}
          </div>

          {/* ── Progress Bar ── */}
          {uploading && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#a1a1aa', marginBottom: '0.4rem' }}>
                <span>Uploading to Cloudinary…</span>
                <span>{progress}%</span>
              </div>
              <div style={{ height: '6px', background: '#27272a', borderRadius: '99px', overflow: 'hidden' }}>
                <div style={{
                  height: '100%', borderRadius: '99px',
                  background: 'linear-gradient(90deg, #818cf8, #a78bfa)',
                  width: `${progress}%`,
                  transition: 'width 0.2s ease',
                }} />
              </div>
            </div>
          )}

          {/* ── Two-column Form Fields ── */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <FormField label="Attach to Existing Card" style={{ gridColumn: '1 / -1' }}>
              <select name="existingCard" value={selectedCardId} onChange={handleCardSelect} disabled={uploading} style={inputStyle}>
                <option value="">Select a display card (optional)</option>
                {materialCatalog.map((card) => (
                  <option key={card.id} value={card.id}>
                    {card.title} — {card.subject}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Title *" style={{ gridColumn: '1 / -1' }}>
              <input name="title" value={form.title} onChange={handleChange} required disabled={uploading || cardLocked}
                placeholder="e.g. Database Management System Notes"
                style={inputStyle} onFocus={focusBorder} onBlur={blurBorder} />
            </FormField>

            <FormField label="Subject">
              <input name="subject" value={form.subject} onChange={handleChange} disabled={uploading || cardLocked}
                placeholder="e.g. DBMS"
                style={inputStyle} onFocus={focusBorder} onBlur={blurBorder} />
            </FormField>

            <FormField label="Department">
              <select name="department" value={form.department} onChange={handleChange} disabled={uploading || cardLocked} style={inputStyle}>
                <option value="">Select department</option>
                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </FormField>

            <FormField label="Year">
              <select name="year" value={form.year} onChange={handleChange} disabled={uploading || cardLocked} style={inputStyle}>
                <option value="">Select year</option>
                {YEARS.map(y => <option key={y} value={y}>{y === 1 ? '1st' : y === 2 ? '2nd' : y === 3 ? '3rd' : '4th'} Year</option>)}
              </select>
            </FormField>

            <FormField label="Category">
              <select name="category" value={form.category} onChange={handleChange} disabled={uploading || cardLocked} style={inputStyle}>
                <option value="">Select category</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </FormField>

            <FormField label="Tags (comma-separated)" style={{ gridColumn: '1 / -1' }}>
              <input name="tags" value={form.tags} onChange={handleChange} disabled={uploading}
                placeholder="e.g. SQL, normalization, ER diagram"
                style={inputStyle} onFocus={focusBorder} onBlur={blurBorder} />
            </FormField>

            <FormField label="Description" style={{ gridColumn: '1 / -1' }}>
              <textarea name="description" value={form.description} onChange={handleChange} disabled={uploading}
                placeholder="A short description of what this material covers…"
                rows={3}
                style={{ ...inputStyle, resize: 'vertical', minHeight: '80px' }}
                onFocus={focusBorder} onBlur={blurBorder} />
            </FormField>
          </div>

          {/* ── Submit ── */}
          <button
            type="submit"
            disabled={uploading}
            style={{
              width: '100%',
              padding: '0.875rem',
              background: uploading ? '#27272a' : 'linear-gradient(135deg, #818cf8, #a78bfa)',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              fontSize: '1rem',
              fontWeight: 700,
              cursor: uploading ? 'not-allowed' : 'pointer',
              transition: 'opacity 0.2s ease, transform 0.2s ease',
              letterSpacing: '0.01em',
            }}
            onMouseEnter={e => { if (!uploading) e.target.style.opacity = '0.88'; }}
            onMouseLeave={e => e.target.style.opacity = '1'}
          >
            {uploading ? `Uploading… ${progress}%` : '⬆️ Upload Material'}
          </button>

          {/* Uploader info */}
          <p style={{ textAlign: 'center', fontSize: '12px', color: '#52525b' }}>
            Uploading as <span style={{ color: '#a1a1aa' }}>{user?.name}</span>
            {isAdmin && (
              <span style={{
                marginLeft: '0.5rem',
                padding: '1px 7px',
                background: 'rgba(248,113,113,0.12)',
                border: '1px solid rgba(248,113,113,0.3)',
                borderRadius: '4px',
                color: '#fca5a5',
                fontSize: '11px',
                fontWeight: 600,
              }}>ADMIN · No restrictions</span>
            )}
            {' '}· Files stored securely on Cloudinary.
          </p>
        </form>
      </div>
    </div>
  );
}

function FormField({ label, children, style = {} }) {
  return (
    <div style={style}>
      <label style={{ display: 'block', marginBottom: '0.4rem', color: '#a1a1aa', fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
        {label}
      </label>
      {children}
    </div>
  );
}

const inputStyle = {
  width: '100%',
  padding: '0.65rem 0.875rem',
  background: '#18181b',
  border: '1px solid #27272a',
  borderRadius: '7px',
  fontSize: '14px',
  color: '#f4f4f5',
  outline: 'none',
  transition: 'border-color 0.2s ease',
  boxSizing: 'border-box',
};

const focusBorder = e => e.target.style.borderColor = '#818cf8';
const blurBorder  = e => e.target.style.borderColor = '#27272a';
