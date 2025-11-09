// src/pages/ManageCourse.jsx
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import api from '../services/api'

export default function ManageCourse() {
  const [searchParams] = useSearchParams()
  const id = searchParams.get('id') // if present => edit mode
  const navigate = useNavigate()

  const [loading, setLoading] = useState(!!id)
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')

  // main form state
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    level: '',
    price: '',
    thumbnail: '',
    totalMinutes: '',
    isPublished: false,
    lessons: []
  })

  // inline add lesson state
  const [lesson, setLesson] = useState({
    title: '',
    type: 'video', // video | pdf | link
    url: '',
    durationMin: ''
  })

  // Load existing course in edit mode
  useEffect(() => {
    if (!id) return
    ;(async () => {
      setLoading(true); setErr(''); setMsg('')
      try {
        const { data } = await api.get(`/courses/${id}`)
        setForm({
          title: data.title ?? '',
          description: data.description ?? '',
          category: data.category ?? '',
          level: data.level ?? '',
          price: data.price ?? '',
          thumbnail: data.thumbnail ?? '',
          totalMinutes: data.totalMinutes ?? '',
          isPublished: !!data.isPublished,
          lessons: Array.isArray(data.lessons) ? data.lessons : []
        })
      } catch (e) {
        setErr(e.response?.data?.message || e.message || 'Failed to load course')
      } finally {
        setLoading(false)
      }
    })()
  }, [id])

  const onField = (e) => {
    const { name, value, type, checked } = e.target
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }))
  }

  const addLesson = () => {
    if (!lesson.title.trim() || !lesson.url.trim()) return
    setForm(f => ({
      ...f,
      lessons: [...f.lessons, { ...lesson, durationMin: Number(lesson.durationMin) || 0 }]
    }))
    setLesson({ title: '', type: 'video', url: '', durationMin: '' })
  }

  const removeLesson = (idx) => {
    setForm(f => {
      const next = [...f.lessons]
      next.splice(idx, 1)
      return { ...f, lessons: next }
    })
  }

  const updateLessonField = (idx, key, value) => {
    setForm(f => {
      const next = [...f.lessons]
      next[idx] = { ...next[idx], [key]: key === 'durationMin' ? Number(value) || 0 : value }
      return { ...f, lessons: next }
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true); setErr(''); setMsg('')
    try {
      if (id) {
        await api.put(`/courses/${id}`, form)
        setMsg('Course updated successfully! Redirecting…')
      } else {
        await api.post('/courses', form)
        setMsg('Course created successfully! Redirecting…')
      }
      // ✅ Redirect to Dashboard after both create and update
      setTimeout(() => navigate('/dashboard'), 900)
    } catch (e) {
      setErr(e.response?.data?.message || e.message || 'Failed to save course')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="alert alert-info m-3">Loading course…</div>
  if (err) return <div className="alert alert-danger m-3">{err}</div>

  return (
    <div className="container py-4">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h3 className="m-0">{id ? 'Edit Course' : 'Create New Course'}</h3>
      </div>

      {msg && <div className="alert alert-success">{msg}</div>}

      <form onSubmit={handleSubmit} className="card p-3">
        <div className="row g-3">
          <div className="col-md-8">
            <label className="form-label">Title</label>
            <input
              name="title"
              className="form-control"
              value={form.title}
              onChange={onField}
              required
            />
          </div>

          <div className="col-md-4">
            <label className="form-label">Category</label>
            <input
              name="category"
              className="form-control"
              value={form.category}
              onChange={onField}
              placeholder="e.g., Water Management"
            />
          </div>

          <div className="col-md-12">
            <label className="form-label">Description</label>
            <textarea
              name="description"
              className="form-control"
              rows={3}
              value={form.description}
              onChange={onField}
            />
          </div>

          <div className="col-md-3">
            <label className="form-label">Level</label>
            <select
              name="level"
              className="form-select"
              value={form.level}
              onChange={onField}
            >
              <option value="">Select level</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div className="col-md-3">
            <label className="form-label">Price (₹) (optional)</label>
            <input
              name="price"
              type="number"
              className="form-control"
              value={form.price}
              onChange={onField}
            />
          </div>

          <div className="col-md-3">
            <label className="form-label">Total Minutes (optional)</label>
            <input
              name="totalMinutes"
              type="number"
              className="form-control"
              value={form.totalMinutes}
              onChange={onField}
            />
          </div>

          <div className="col-md-3">
            <label className="form-label">Thumbnail URL</label>
            <input
              name="thumbnail"
              className="form-control"
              value={form.thumbnail}
              onChange={onField}
              placeholder="https://…"
            />
          </div>

          <div className="col-12">
            <div className="form-check">
              <input
                id="publish"
                type="checkbox"
                className="form-check-input"
                name="isPublished"
                checked={form.isPublished}
                onChange={onField}
              />
              <label htmlFor="publish" className="form-check-label">Publish</label>
            </div>
          </div>
        </div>

        {/* Lessons */}
        <hr className="my-4" />
        <h5 className="mb-2">Lessons</h5>

        <div className="border rounded p-3 mb-3">
          <div className="row g-2 align-items-end">
            <div className="col-md-3">
              <input
                className="form-control"
                placeholder="Lesson title"
                value={lesson.title}
                onChange={e => setLesson(s => ({ ...s, title: e.target.value }))}
              />
            </div>
            <div className="col-md-2">
              <select
                className="form-select"
                value={lesson.type}
                onChange={e => setLesson(s => ({ ...s, type: e.target.value }))}
              >
                <option value="video">Video</option>
                <option value="pdf">PDF</option>
                <option value="link">Link</option>
              </select>
            </div>
            <div className="col-md-5">
              <input
                className="form-control"
                placeholder="URL"
                value={lesson.url}
                onChange={e => setLesson(s => ({ ...s, url: e.target.value }))}
              />
            </div>
            <div className="col-md-1">
              <input
                className="form-control"
                type="number"
                placeholder="Min"
                value={lesson.durationMin}
                onChange={e => setLesson(s => ({ ...s, durationMin: e.target.value }))}
              />
            </div>
            <div className="col-md-1">
              <button type="button" className="btn btn-success w-100" onClick={addLesson}>+</button>
            </div>
          </div>
        </div>

        {form.lessons.length === 0 ? (
          <div className="alert alert-light border">No lessons added yet.</div>
        ) : (
          <ul className="list-group mb-3">
            {form.lessons.map((l, i) => (
              <li key={i} className="list-group-item">
                <div className="row g-2 align-items-center">
                  <div className="col-md-3">
                    <input
                      className="form-control form-control-sm"
                      value={l.title}
                      onChange={e => updateLessonField(i, 'title', e.target.value)}
                    />
                  </div>
                  <div className="col-md-2">
                    <select
                      className="form-select form-select-sm"
                      value={l.type}
                      onChange={e => updateLessonField(i, 'type', e.target.value)}
                    >
                      <option value="video">Video</option>
                      <option value="pdf">PDF</option>
                      <option value="link">Link</option>
                    </select>
                  </div>
                  <div className="col-md-5">
                    <input
                      className="form-control form-control-sm"
                      value={l.url}
                      onChange={e => updateLessonField(i, 'url', e.target.value)}
                    />
                  </div>
                  <div className="col-md-1">
                    <input
                      className="form-control form-control-sm"
                      type="number"
                      value={l.durationMin || 0}
                      onChange={e => updateLessonField(i, 'durationMin', e.target.value)}
                    />
                  </div>
                  <div className="col-md-1 text-end">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => removeLesson(i)}
                    >
                      ×
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}

        <button className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving…' : id ? 'Update Course' : 'Create Course'}
        </button>
      </form>
    </div>
  )
}
