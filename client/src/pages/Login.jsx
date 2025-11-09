import { useState } from 'react'
import api from '../services/api'
import { useNavigate } from 'react-router-dom'


export default function Login(){
const [email,setEmail]=useState('')
const [password,setPassword]=useState('')
const [err,setErr]=useState('')
const nav = useNavigate()
const submit=async(e)=>{
e.preventDefault()
try{
const {data}=await api.post('/auth/login',{email,password})
localStorage.setItem('token', data.token)
localStorage.setItem('name', data.name)
localStorage.setItem('role', data.role)
nav('/dashboard')
}catch(e){ setErr(e.response?.data?.message||'Login failed') }
}
return (
<div className="row justify-content-center">
<div className="col-md-5">
<h3>Login</h3>
{err && <div className="alert alert-danger">{err}</div>}
<form onSubmit={submit} className="vstack gap-3">
<input className="form-control" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
<input className="form-control" placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
<button className="btn btn-primary">Login</button>
</form>
</div>
</div>
)
}