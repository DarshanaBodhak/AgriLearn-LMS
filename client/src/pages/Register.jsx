import { useState } from 'react'
import api from '../services/api'
import { useNavigate } from 'react-router-dom'


export default function Register(){
const [name,setName]=useState('')
const [email,setEmail]=useState('')
const [password,setPassword]=useState('')
const [role,setRole]=useState('learner')
const [msg,setMsg]=useState('')
const nav=useNavigate()
const submit=async(e)=>{
e.preventDefault()
await api.post('/auth/register',{name,email,password,role})
setMsg('Registered! You can login now.')
setTimeout(()=>nav('/login'),700)
}
return (
<div className="row justify-content-center">
<div className="col-md-6">
<h3>Register</h3>
{msg && <div className="alert alert-success">{msg}</div>}
<form onSubmit={submit} className="vstack gap-3">
<input className="form-control" placeholder="Name" value={name} onChange={e=>setName(e.target.value)} />
<input className="form-control" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
<input className="form-control" placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
<select className="form-select" value={role} onChange={e=>setRole(e.target.value)}>
<option value="learner">Learner</option>
<option value="trainer">Trainer</option>
</select>
<button className="btn btn-primary">Create account</button>
</form>
</div>
</div>
)
}