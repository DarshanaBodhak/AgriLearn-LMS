import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../services/api'

export default function CourseView() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')
  const [enrolled, setEnrolled] = useState(false)

  useEffect(() => {
    async function load() {
      try {
        const { data: courseData } = await api.get(`/courses/${id}`)
        setCourse(courseData)

        if (localStorage.getItem('token')) {
          try {
            const { data } = await api.get(`/enrollments/status/${id}`)
            setEnrolled(!!data.enrolled)
          } catch {
            /* ignore status errors */
          }
        }
      } catch (e) {
        setErr(e.response?.data?.message || e.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  const handleEnroll = async () => {
    const token = localStorage.getItem('token')
    if (!token) return navigate('/login')

    try {
      const { data } = await api.post('/enrollments', { courseId: id })
      setMsg(data.message || 'Enrolled successfully!')
      setEnrolled(true)
    } catch (e) {
      setMsg(e.response?.data?.message || 'Failed to enroll.')
    }
  }

  if (loading) return <div className="alert alert-info">Loading course...</div>
  if (err) return <div className="alert alert-danger">{err}</div>
  if (!course) return null

  const lessons = course.lessons || []

  return (
    <div className="py-5" style={{ backgroundColor: '#f9fafb' }}>
      <div className="container">
        <div className="row align-items-start">
          {/* Left: lessons */}
          <div className="col-lg-8">
            <h2 className="fw-bold mb-2">{course.title}</h2>
            <p className="text-muted fs-5 mb-4">{course.description}</p>

            <div className="list-group shadow-sm">
              {lessons.map((l, i) => (
                <div key={i} className="list-group-item py-3 border-start border-4 border-success">
                  <h6 className="fw-semibold mb-1">
                    {l.title}{' '}
                    <span className="text-muted">· {l.type} · {l.durationMin} min</span>
                  </h6>
                  {l.url && (
                    <a
                      href={l.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-success small text-decoration-none"
                    >
                      Open resource
                    </a>
                  )}
                </div>
              ))}
              {lessons.length === 0 && (
                <div className="list-group-item text-muted">No lessons yet.</div>
              )}
            </div>
          </div>

          {/* Right: actions */}
          <div className="col-lg-4">
            <div className="card border-0 shadow-sm p-4 sticky-top" style={{ top: '100px' }}>
              <h5 className="fw-bold mb-3">Course Actions</h5>

              {!localStorage.getItem('token') ? (
                <button className="btn btn-success w-100 mb-2" onClick={() => navigate('/login')}>
                  Login to Enroll
                </button>
              ) : enrolled ? (
                <button className="btn btn-outline-success w-100 mb-2" disabled>
                  ✅ Enrolled
                </button>
              ) : (
                <button className="btn btn-success w-100 mb-2" onClick={handleEnroll}>
                  Enroll
                </button>
              )}

              {msg && <div className="alert alert-info mt-2 py-2">{msg}</div>}

              <p className="text-muted small mb-0">
                <strong>Trainer:</strong> {course.trainer?.name || 'Trainer'}
              </p>
              <p className="text-muted small mb-0">
                <strong>Lessons:</strong> {lessons.length}
              </p>
              <p className="text-muted small mb-0">
                <strong>Duration:</strong>{' '}
                {lessons.reduce((a, b) => a + (b.durationMin || 0), 0)} min
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
