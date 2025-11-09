// src/pages/Dashboard.jsx
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'

function CourseTeachCard({ c, onDeleted }) {
  const role = localStorage.getItem('role') || 'learner'
  const canDelete = ['trainer', 'admin'].includes(role)

  const handleDelete = async () => {
    if (!window.confirm(`Delete course "${c.title}"? This cannot be undone.`)) return
    try {
      await api.delete(`/courses/${c._id}`)
      onDeleted?.(c._id)
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to delete course')
    }
  }

  return (
    <div className="col-md-6">
      <div className="card h-100">
        {c.thumbnail && <img src={c.thumbnail} className="card-img-top" alt="" />}
        <div className="card-body d-flex flex-column">
          <h5 className="card-title mb-1">{c.title}</h5>
          <p className="text-muted small mb-3">{c.description?.slice(0,120) || 'No description'}</p>
          <div className="mt-auto d-flex gap-2 align-items-center">
            <Link to={`/course/${c._id}`} className="btn btn-outline-primary btn-sm">View</Link>
            <Link to={`/manage?id=${c._id}`} className="btn btn-primary btn-sm">Edit</Link>

            {canDelete && (
              <button className="btn btn-danger btn-sm" onClick={handleDelete}>
                Delete
              </button>
            )}

            <span className={`badge ms-auto ${c.isPublished ? 'text-bg-success' : 'text-bg-secondary'}`}>
              {c.isPublished ? 'Published' : 'Draft'}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

function MyCourseItem({ e }) {
  const c = e.course
  return (
    <div className="col-md-6">
      <div className="card h-100">
        {c.thumbnail && <img src={c.thumbnail} className="card-img-top" alt="" />}
        <div className="card-body d-flex flex-column">
          <h5 className="card-title mb-1">{c.title}</h5>
          <p className="text-muted small mb-3">{c.description?.slice(0,120) || 'No description'}</p>
        <div className="mt-auto d-flex justify-content-between align-items-center">
            <span className="badge text-bg-light">
              Enrolled: {new Date(e.createdAt).toLocaleDateString()}
            </span>
            <Link to={`/course/${c._id}`} className="btn btn-outline-primary btn-sm">Open</Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const role = localStorage.getItem('role') || 'learner'
  const isTrainer = ['trainer','admin'].includes(role)

  const [enrolls, setEnrolls] = useState([])
  const [ann, setAnn] = useState([])
  const [teach, setTeach] = useState([])
  const [tStats, setTStats] = useState(null)
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')

  const [aTitle, setATitle] = useState('')
  const [aBody, setABody] = useState('')

  const loadAll = async () => {
    setLoading(true); setErr('')
    try {
      const promises = [
        api.get('/enrollments/my'),
        api.get('/announcements'),
      ]
      if (isTrainer) {
        promises.push(api.get('/courses/mine'))
        promises.push(api.get('/enrollments/trainer/stats'))
        promises.push(api.get('/enrollments/trainer/recent'))
      }
      const res = await Promise.all(promises)

      setEnrolls(Array.isArray(res[0].data) ? res[0].data : [])
      setAnn(Array.isArray(res[1].data) ? res[1].data : [])

      if (isTrainer) {
        setTeach(Array.isArray(res[2].data) ? res[2].data : [])
        setTStats(res[3].data || null)
        setRecent(Array.isArray(res[4].data) ? res[4].data : [])
      }
    } catch (e) {
      setErr(e.response?.data?.message || e.message || 'Failed to load dashboard')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadAll() }, [])

  const postAnnouncement = async (ev) => {
    ev.preventDefault()
    if (!aTitle.trim() || !aBody.trim()) return
    try {
      await api.post('/announcements', { title: aTitle.trim(), body: aBody.trim(), audience: 'all' })
      setATitle(''); setABody('')
      await loadAll()
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to post announcement')
    }
  }

  const handleCourseDeleted = (id) => {
    setTeach(prev => prev.filter(x => x._id !== id))
    // Optionally refresh stats/recent:
    // loadAll()
  }

  return (
    <>
      {loading && <div className="alert alert-info">Loading dashboard…</div>}
      {err && !loading && <div className="alert alert-danger">{err}</div>}

      {!loading && !err && (
        <div className="row g-4">

          {/* LEFT: Enrolled courses (Learner focus).
              Hide completely for trainers/admins if they have zero enrollments */}
          {(!isTrainer || enrolls.length > 0) && (
            <div className={isTrainer ? 'col-lg-7' : 'col-lg-8'}>
              {/* Headings */}
              {!isTrainer && <h3 className="mb-3">My Courses</h3>}
              {isTrainer && enrolls.length > 0 && <h3 className="mb-3">Enrolled Courses</h3>}

              {/* Learner empty state */}
              {!isTrainer && enrolls.length === 0 ? (
                <div className="alert alert-warning">
                  You haven’t enrolled in any course yet. Go to <Link to="/">Courses</Link> and enroll.
                </div>
              ) : (
                enrolls.length > 0 && (
                  <div className="row g-3">
                    {enrolls.map(e => <MyCourseItem key={e._id} e={e} />)}
                  </div>
                )
              )}
            </div>
          )}

          {/* RIGHT: Announcements (form visible to trainer/admin) */}
          <div className={isTrainer ? 'col-lg-5' : 'col-lg-4'}>
            <h3 className="mb-3">Announcements</h3>

            {isTrainer && (
              <form className="card p-3 mb-3" onSubmit={postAnnouncement}>
                <h6 className="mb-2">Post new</h6>
                <input
                  className="form-control mb-2"
                  placeholder="Title"
                  value={aTitle}
                  onChange={e => setATitle(e.target.value)}
                />
                <textarea
                  className="form-control mb-2"
                  placeholder="Body"
                  rows={3}
                  value={aBody}
                  onChange={e => setABody(e.target.value)}
                />
                <button className="btn btn-primary btn-sm">Publish</button>
              </form>
            )}

            {ann.length === 0 ? (
              <div className="alert alert-light border">No announcements yet.</div>
            ) : (
              <ul className="list-group shadow-sm">
                {ann.map(a => (
                  <li className="list-group-item" key={a._id}>
                    <div className="fw-semibold">{a.title}</div>
                    <div className="text-muted small mb-1">
                      {new Date(a.createdAt).toLocaleString()}
                    </div>
                    <div className="small">{a.body}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* TRAINER PANELS */}
          {isTrainer && (
            <>
              {/* Stats tiles */}
              <div className="col-12">
                <div className="row g-3">
                  <div className="col-md-4">
                    <div className="card p-3 text-center">
                      <div className="h2 m-0">{tStats?.courses ?? 0}</div>
                      <div className="text-muted">Courses</div>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="card p-3 text-center">
                      <div className="h2 m-0">{tStats?.enrollments ?? 0}</div>
                      <div className="text-muted">Total Enrollments</div>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="card p-3 text-center">
                      <div className="h2 m-0">{tStats?.learners ?? 0}</div>
                      <div className="text-muted">Unique Learners</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Courses I Teach */}
              <div className="col-12">
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <h3 className="m-0">Courses I Teach</h3>
                  <Link to="/manage" className="btn btn-success btn-sm">Create Course</Link>
                </div>
                {teach.length === 0 ? (
                  <div className="alert alert-light border">You haven’t created any courses yet.</div>
                ) : (
                  <div className="row g-3">
                    {teach.map(c => (
                      <CourseTeachCard key={c._id} c={c} onDeleted={handleCourseDeleted} />
                    ))}
                  </div>
                )}
              </div>

              {/* Recent Enrollments */}
              <div className="col-12">
                <h3 className="mt-4 mb-2">Recent Enrollments</h3>
                {recent.length === 0 ? (
                  <div className="alert alert-light border">No enrollments yet.</div>
                ) : (
                  <ul className="list-group shadow-sm">
                    {recent.map(r => (
                      <li className="list-group-item d-flex justify-content-between" key={r._id}>
                        <div>
                          <div className="fw-semibold">{r.user?.name || 'Learner'}</div>
                          <div className="text-muted small">{r.user?.email}</div>
                        </div>
                        <div className="text-end">
                          <div className="small">{r.course?.title}</div>
                          <div className="text-muted small">{new Date(r.createdAt).toLocaleString()}</div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </>
  )
}
