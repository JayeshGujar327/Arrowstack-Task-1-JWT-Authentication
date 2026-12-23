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
  const [reg,mode]=useState(false)
  const [show,reveal]=useState(false)
  const [dark,theme]=useState(localStorage.authTheme==="dark")
  const [pwd,password]=useState("")
  const [query,search]=useState("")

  const admin=me?.role==="ADMIN"

  const size=new TextEncoder().encode(pwd).length
  const valid=pwd.length>=10 && size<=72

  const score=
    Number(valid)+
    Number(pwd.length>=14)+
    Number(/[A-Z]/.test(pwd)&&/[a-z]/.test(pwd))+
    Number(/\d/.test(pwd)&&/[^a-z0-9]/i.test(pwd))

  function reset(){
    password("")
    reveal(false)
    search("")
    message("")
  }

  function directory(){
    run(async()=>{
      const list=await api("admin/members")

      setRows(list.map(r=>({
        email:r.email??r.EMAIL,
        role:r.access_level??r.ACCESS_LEVEL
      })))

      message(list.length+" accounts loaded.")
    })
  }

  return (
    <div className={dark?"af night":"af"}>

    <style>{`

    body {
      margin:0;
      font-family:system-ui,Segoe UI,sans-serif;
    }

    .af {
      --bg:#f4f6fb;
      --card:#ffffff;
      --text:#17233c;
      --muted:#64748b;
      --border:#dbe3ef;
      --accent:#4f46e5;
      --soft:#eef2ff;
      min-height:100vh;
      background:var(--bg);
      color:var(--text);
      padding:0 7%;
      transition:background .3s,color .3s;
    }

    .af.night {
      --bg:#0b1120;
      --card:#141e32;
      --text:#f1f5f9;
      --muted:#a8b5cc;
      --border:#30405c;
      --accent:#6558ed;
      --soft:#24304c;
      color-scheme:dark;
    }

    .af * {
      box-sizing:border-box;
    }

    .af header {
      height:70px;
      display:flex;
      align-items:center;
      justify-content:space-between;
      max-width:1200px;
      margin:auto;
    }

    .af header b {
      font-size:28px;
      letter-spacing:-1px;
      color:var(--text);
    }

    .af .grid {
      display:grid;
      grid-template-columns:1fr 1fr;
      max-width:1100px;
      margin:2vh auto 0;
      border-radius:28px;
      overflow:hidden;
      background:var(--card);
      box-shadow:0 24px 70px #10204418;
      border:1px solid var(--border);
    }

    .af .intro {
      background:
        radial-gradient(circle at 90% 10%,#ffffff24,transparent 42%),
        radial-gradient(circle at 10% 95%,#22d3ee40,transparent 40%),
        linear-gradient(145deg,#172554,#4338ca);
      padding:40px;
      color:white;
      display:flex;
      flex-direction:column;
      justify-content:center;
      min-height:460px;
      position:relative;
      overflow:hidden;
    }

    .af .intro:before {
      content:"";
      position:absolute;
      width:330px;
      height:330px;
      border:1px solid #ffffff29;
      border-radius:50%;
      top:-180px;
      right:-120px;
      box-shadow:
        0 0 0 40px #ffffff08,
        0 0 0 80px #ffffff08;
      pointer-events:none;
    }

    .af .intro small {
      color:#c7d2fe;
      font-weight:700;
      letter-spacing:3px;
      font-size:12px;
    }

    .af h1 {
      font-size:clamp(36px,4vw,58px);
      line-height:1.1;
      letter-spacing:-2px;
      margin:24px 0;
      color:inherit;
    }

    .af .intro p {
      color:#e0e7ff;
      font-size:17px;
      line-height:1.8;
      overflow-wrap:anywhere;
    }

    .af .intro span {
      margin-top:36px;
      color:#c7d2fe;
      font-size:13px;
      font-weight:600;
    }

    .af section {
      margin:0;
      padding:35px;
      border:0;
      border-radius:0;
      background:var(--card);
      display:flex;
      flex-direction:column;
      justify-content:center;
      min-width:0;
    }

    .af form {
      width:100%;
      display:flex;
      flex-direction:column;
      align-items:stretch;
      gap:10px;
    }

    .af h2 {
      font-size:32px;
      color:var(--text);
      letter-spacing:-1px;
      margin:0 0 15px;
    }

    .af label {
      font-size:14px;
      font-weight:600;
      color:var(--text);
      flex:initial;
      min-width:0;
    }

    .af input {
      border:1px solid var(--border);
      border-radius:12px;
      background:var(--bg);
      color:var(--text);
      padding:14px 16px;
      width:100%;
      min-width:0;
      font-size:15px;
      margin:7px 0;
      outline:none;
      transition:.2s;
    }

    .af input:focus {
      border-color:#6366f1;
      box-shadow:0 0 0 4px #6366f124;
    }

    .af button {
      border:none;
      background:var(--accent);
      color:white;
      border-radius:12px;
      cursor:pointer;
      padding:14px 20px;
      font-size:15px;
      font-weight:650;
      transition:.2s;
      margin:5px 0;
    }

    .af button:hover {
      transform:translateY(-2px);
      background:#3730a3;
      color:white;
      box-shadow:0 8px 18px #4338ca30;
    }

    .af button.alt {
      background:var(--soft);
      color:var(--text);
    }

    .af button.alt:hover {
      background:#4338ca;
      color:white;
    }

    .af button:disabled {
      cursor:not-allowed;
      opacity:.55;
      transform:none;
    }

    .af .line {
      display:flex;
      gap:8px;
      align-items:center;
    }

    .af .line input {
      flex:1;
    }

    .af progress {
      width:100%;
      height:10px;
      accent-color:#16a34a;
    }

    .af section p {
      padding:15px;
      border-radius:12px;
      background:var(--bg);
      color:var(--text);
      overflow-wrap:anywhere;
      font-size:15px;
    }

    .af [role="status"] {
      border-left:4px solid #6366f1;
    }

    .af footer {
      text-align:center;
      color:var(--muted);
      padding:18px 0;
      font-size:13px;
    }

    @media(max-width:780px) {
      .af {
        padding:0 5%;
      }

      .af .grid {
        grid-template-columns:1fr;
        margin-top:10px;
      }

      .af .intro {
        min-height:230px;
        padding:30px;
      }

      .af section {
        padding:28px;
      }

      .af header {
        height:75px;
      }

      .af header b {
        font-size:23px;
      }

      .af .intro span {
        margin-top:10px;
      }

      .af h1 {
        font-size:36px;
      }

      .af h2 {
        font-size:26px;
      }
    }

    @media(prefers-reduced-motion:reduce) {
      .af * {
        transition:none;
      }
    }

    `}</style>

    <header>
      <b>◈ AuthFlow</b>

      <button
        className="alt"
        onClick={()=>{
          localStorage.authTheme=dark?"light":"dark"
          theme(!dark)
        }}
      >
        {dark?"Light mode":"Dark mode"}
      </button>
    </header>

    <div className="grid">

      <div className="intro">

        <small>ARROWSTACK / PROJECT 01</small>

        <h1>
          {me
            ? admin
              ? "Admin console"
              : "My account"
            : reg
              ? "Join AuthFlow"
              : "Welcome back"}
        </h1>

        <p>
          {me
            ? "Signed in as "+me.email
            : "Manage your account with role-based access and JWT authentication. Use a test email and a unique password for this local demo."}
        </p>

        <span>Spring Security · JWT · React</span>

      </div>

      <section>

        {msg&&<p role="status">{msg}</p>}

        {!me ? (

          <form onSubmit={e=>{
            login(e)
            password("")
            reveal(false)
          }}>

            <h2>
              {reg?"Create account":"Sign in"}
            </h2>

            <label>
              Email address

              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                autoComplete="username"
                required
                maxLength={180}
              />
            </label>

            <label htmlFor="pw">Password</label>

            <div className="line">

              <input
                id="pw"
                name="password"
                type={show?"text":"password"}
                placeholder="Enter your password"
                required
                minLength={10}
                autoComplete={reg?"new-password":"current-password"}
                value={pwd}
                onChange={e=>password(e.target.value)}
              />

              <button
                type="button"
                className="alt"
                onClick={()=>reveal(!show)}
              >
                {show?"Hide":"Show"}
              </button>

            </div>

            {reg&&(
              <>
                <progress
                  max="4"
                  value={score}
                  aria-label="Password strength"
                />

                <div>
                  {valid
                    ? ["","Basic","Fair","Good","Strong"][score]
                    : "At least 10 characters, up to 72 bytes"}
                </div>
              </>
            )}

            {size>72&&(
              <p>Password exceeds 72 bytes.</p>
            )}

            <button
              type="submit"
              disabled={busy||!valid}
              value={reg?"register":"login"}
            >
              {busy
                ? "Please wait..."
                : reg
                  ? "Create account"
                  : "Sign in"}
            </button>

            <button
              type="button"
              disabled={busy}
              className="alt"
              onClick={()=>{
                reset()
                mode(!reg)
              }}
            >
              {reg
                ? "Already registered? Sign in"
                : "Create a new account"}
            </button>

          </form>

        ) : (

          <>
            <h2>
              {admin?"Member directory":"Profile"}
            </h2>

            <p>
              Email address<br/>
              <b>{me.email}</b>
            </p>

            <p>
              Access level · <b>{me.role}</b>
            </p>

            <p>
              Authentication · JWT
            </p>

            <button
              disabled={busy}
              onClick={directory}
            >
              {admin?"Load members":"Check admin access"}
            </button>

            {admin&&rows.length>0&&(
              <>
                <input
                  type="search"
                  placeholder="Search members by email"
                  aria-label="Search members by email"
                  value={query}
                  onChange={e=>search(e.target.value)}
                />

                {rows
                  .filter(r=>
                    r.email.includes(query.trim().toLowerCase())
                  )
                  .map(r=>(
                    <p key={r.email}>
                      {r.email} · {r.role}
                    </p>
                  ))
                }
              </>
            )}

            <button
              className="alt"
              disabled={busy}
              onClick={()=>{
                logout()
                reset()
                mode(false)
              }}
            >
              Sign out
            </button>

          </>

        )}

      </section>

    </div>

    <footer>
      AuthFlow · Arrowstack Internship · Jayesh Gujar
    </footer>

    </div>
  )
}

createRoot(document.getElementById("root")).render(<App/>)

