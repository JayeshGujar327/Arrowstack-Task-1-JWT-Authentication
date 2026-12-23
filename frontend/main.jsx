import React,{useState} from "react";
import {createRoot} from "react-dom/client";

function App(){
  const [me,setMe]=useState(null), [rows,setRows]=useState([]), [msg,message]=useState("");
  const [busy,lock]=useState(false);
  const token=React.useRef("");
  function logout(){token.current=""; setMe(null);setRows([]);message("")}
  async function api(path,method="GET",body){
    const headers={"Content-Type":"application/json"};
    if(token.current) headers.Authorization="Bearer "+token.current;
    const r=await fetch("/api/"+path,{method,headers,body:JSON.stringify(body)});
    if(!r.ok){
      if(r.status===401 && token.current)logout();
      throw Error(({400:"Check your inputs.",401:"Check your login or sign in again.",403:"Administrator access required.",404:"Item unavailable.",409:"Account already registered. Choose Sign in."})[r.status]||"Request failed. Check the backend terminal.");
    }
    const text=await r.text();
    return text?JSON.parse(text):null;
  }
  async function run(fn){
    lock(true);message("");
    try{await fn()}catch(e){message(e.message)}finally{lock(false)}
  }
  async function reload(){setRows(await api("items"))}
  function login(e){
    e.preventDefault();
    const credentials=Object.fromEntries(new FormData(e.currentTarget));
    const register=e.nativeEvent.submitter?.value==="register";
    run(async()=>{
      if(register)await api("register","POST",credentials);
      token.current=(await api("login","POST",credentials)).token;
      setMe(await api("me"));
      
    })
  }
  return <main><small>ARROWSTACK &nbsp; / &nbsp; PROJECT 01</small><h1>JWT authentication</h1>
    <aside role="status">{msg}</aside>
    {!me?<section className="login"><h2>Welcome</h2><p>First visit? Create a local account for this app. Use test data only.</p>
      <form onSubmit={login}><label>Email<input name="email" type="email" required maxLength="180"/></label>
      <label>Password · 10–72 bytes, at least 10 characters<input type="password" name="password" minLength="10" required/></label>
      <button disabled={busy}>Sign in</button><button value="register" className="sub" disabled={busy}>Create account</button></form></section>:
      <><div className="row"><span className="grow">{me.email} · {me.role}</span><button disabled={busy} className="sub" onClick={logout}>Sign out</button></div>
      <section><h2>Account details</h2><p>Your access level is <b>{me.role}</b>. Registration creates a user account.</p>
<button disabled={busy} onClick={()=>run(async()=>setRows(await api("admin/members")))}>Check admin access</button>
{rows.map(r=><p key={r.email}>{r.email} · {r.access_level}</p>)}</section>
      </>}
  </main>
}
createRoot(document.getElementById("root")).render(<App/>)
