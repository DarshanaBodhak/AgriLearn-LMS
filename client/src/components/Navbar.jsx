import { Link, useNavigate } from 'react-router-dom'


export default function Navbar(){
const nav = useNavigate()
const token = localStorage.getItem('token')
const name = localStorage.getItem('name')
return (
<nav className="navbar navbar-expand-lg bg-light">
<div className="container">
<Link className="navbar-brand fw-bold text-success" to="/">AgriLearn Portal</Link>
<div className="d-flex gap-2">
{token ? (
<>
<Link className="btn btn-outline-primary" to="/dashboard">Dashboard</Link>
<button className="btn btn-outline-danger" onClick={()=>{localStorage.clear(); nav('/')}}>Logout ({name})</button>
</>
) : (
<>
<Link className="btn btn-outline-primary" to="/login">Login</Link>
<Link className="btn btn-primary" to="/register">Register</Link>
</>
)}
</div>
</div>
</nav>
)
}