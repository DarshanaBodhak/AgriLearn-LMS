import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'

function CourseCard({ c }) {
  return (
    <div className="col-md-4">
      <div className="card h-100">
        {c.thumbnail && <img src={c.thumbnail} className="card-img-top" alt="Course thumbnail" />}
        <div className="card-body d-flex flex-column">
          <h5 className="card-title">{c.title}</h5>
          <p className="card-text text-muted">
            {c.description?.slice(0, 120) || 'No description'}
          </p>
          <div className="mt-auto">
            <Link to={`/course/${c._id}`} className="btn btn-success w-100">
              View Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Courses() {
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')

  useEffect(() => {
    let mounted = true
    async function load() {
      try {
        const { data } = await api.get('/courses')
        if (mounted) setList(Array.isArray(data) ? data : [])
      } catch (e) {
        if (mounted) setErr(e.response?.data?.message || e.message || 'Failed to load courses')
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [])

  return (
    <>
      {/* Page hero */}
      <div className="bg-success text-white text-center py-5 mb-4 rounded">
        <h1 className="fw-bold m-0">Explore Our Courses</h1>
        <p className="lead mt-2 mb-0">Learn modern and sustainable farming techniques</p>
      </div>

      {/* Content */}
      <h3 className="mb-3">Available Courses</h3>

      {loading && <div className="alert alert-info">Loading courses…</div>}
      {err && !loading && <div className="alert alert-danger">Error: {err}</div>}
      {!loading && !err && list.length === 0 && (
        <div className="alert alert-warning">
          No courses yet. (Try creating one from <b>Manage</b>.)
        </div>
      )}

      <div className="row g-4">
        {list.map((c) => <CourseCard key={c._id} c={c} />)}
      </div>
    </>
  )
}
