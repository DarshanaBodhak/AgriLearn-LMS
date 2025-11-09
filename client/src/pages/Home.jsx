import { Link } from 'react-router-dom'
import { FaBookOpen, FaUsers, FaClock, FaStar } from 'react-icons/fa'
import { useEffect, useState } from 'react'
import api from '../services/api'

function Stat({ icon:Icon, label, value }) {
  return (
    <div className="col-6 col-md-3 text-center">
      <div className="p-3">
        <Icon size={28} />
        <div className="h4 m-0">{value}</div>
        <div className="text-muted small">{label}</div>
      </div>
    </div>
  )
}

function CourseCard({ c }) {
  return (
    <div className="col-md-4">
      <div className="card h-100 card-shadow">
        {c.thumbnail && <img src={c.thumbnail} className="card-img-top" alt="" />}
        <div className="card-body d-flex flex-column">
          <div className="d-flex align-items-center justify-content-between mb-2">
            <span className="badge text-bg-light">{c.category}</span>
            <span className="small text-muted d-inline-flex align-items-center gap-1">
              <FaClock/>{c.totalMinutes || 0}m
            </span>
          </div>
          <h5 className="card-title mb-2">{c.title}</h5>
          <div className="text-muted small mb-3">{c.description?.slice(0, 90)}</div>
          <div className="mt-auto d-flex align-items-center justify-content-between">
            <div className="small text-warning d-inline-flex align-items-center gap-1">
              <FaStar/>{(c.ratingAvg||4.8).toFixed(1)}
            </div>
            <Link to={`/course/${c._id}`} className="btn btn-sm btn-primary">View</Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Home(){
  const [featured, setFeatured] = useState([])
  useEffect(()=>{ api.get('/courses').then(r=>setFeatured(r.data.slice(0,6))) },[])

  return (
    <>
      {/* HERO */}
      <section className="bg-hero text-white">
        <div className="container py-5">
          <div className="row align-items-center">
            <div className="col-lg-7 py-5">
              <span className="badge bg-light text-dark mb-3">AgriLearn Portal</span>
              <h1 className="display-5 fw-bold">Practical Farming Courses for Communities</h1>
              <p className="lead mt-3">Short, hands-on lessons on sustainable agriculture, water management, and modern techniques—learn anywhere.</p>
              <div className="d-flex gap-2 mt-3">
                <Link to="/#courses" className="btn btn-primary btn-lg">Browse Courses</Link>
                <Link to="/register" className="btn btn-outline-light btn-lg">Join Free</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="container py-4">
        <div className="row g-3">
          <Stat icon={FaBookOpen} label="Courses" value="12+" />
          <Stat icon={FaUsers} label="Learners" value="1,200+" />
          <Stat icon={FaClock} label="Minutes" value="900+" />
          <Stat icon={FaStar} label="Rating" value="4.8/5" />
        </div>
      </section>

      {/* FEATURED COURSES */}
      <section id="courses" className="container py-5">
        <div className="d-flex justify-content-between align-items-end mb-3">
          <h3 className="m-0">Featured Courses</h3>
          <Link to="/" className="text-decoration-none">View all</Link>
        </div>
        <div className="row g-4">
          {featured.map(c => <CourseCard key={c._id} c={c} />)}
        </div>
      </section>
    </>
  )
}
