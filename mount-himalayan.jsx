import { useState, useMemo } from "react";

const initialStudents = [
  { id: 1,  name: "Arjun Kumar",    school: "St. Mary's School",   bus: "BUS-01", area: "Nandambakkam",     monthly: 1600, guardian: "Rajesh Kumar",    phone: "9841001001", joinDate: "2024-06-01" },
  { id: 2,  name: "Priya Sharma",   school: "St. Mary's School",   bus: "BUS-01", area: "Nandambakkam",     monthly: 1600, guardian: "Suresh Sharma",   phone: "9841001002", joinDate: "2024-06-01" },
  { id: 3,  name: "Karthik Rajan",  school: "St. Mary's School",   bus: "BUS-02", area: "Meenambakkam",     monthly: 1600, guardian: "Vijay Rajan",     phone: "9841001003", joinDate: "2024-06-01" },
  { id: 4,  name: "Ananya Devi",    school: "St. Mary's School",   bus: "BUS-02", area: "Meenambakkam",     monthly: 1600, guardian: "Mohan Devi",      phone: "9841001004", joinDate: "2024-06-01" },
  { id: 5,  name: "Rohan Pillai",   school: "DAV Public School",   bus: "BUS-01", area: "Nandambakkam",     monthly: 1600, guardian: "Krishna Pillai",  phone: "9841002001", joinDate: "2024-06-15" },
  { id: 6,  name: "Meena Krishnan", school: "DAV Public School",   bus: "BUS-03", area: "St. Thomas Mount", monthly: 1600, guardian: "Ganesh Krishnan", phone: "9841002002", joinDate: "2024-06-15" },
  { id: 7,  name: "Aditya Iyer",    school: "DAV Public School",   bus: "BUS-03", area: "St. Thomas Mount", monthly: 1600, guardian: "Sridhar Iyer",    phone: "9841002003", joinDate: "2024-06-15" },
  { id: 8,  name: "Divya Nair",     school: "DAV Public School",   bus: "BUS-04", area: "Meenambakkam",     monthly: 1600, guardian: "Ravi Nair",       phone: "9841002004", joinDate: "2024-07-01" },
  { id: 9,  name: "Vikram Pandey",  school: "Kendriya Vidyalaya",  bus: "BUS-02", area: "Nandambakkam",     monthly: 1600, guardian: "Amit Pandey",     phone: "9841003001", joinDate: "2024-07-01" },
  { id: 10, name: "Sneha Balaji",   school: "Kendriya Vidyalaya",  bus: "BUS-03", area: "St. Thomas Mount", monthly: 1600, guardian: "Balaji S",        phone: "9841003002", joinDate: "2024-07-01" },
  { id: 11, name: "Rahul Menon",    school: "Kendriya Vidyalaya",  bus: "BUS-04", area: "Meenambakkam",     monthly: 1600, guardian: "Sunil Menon",     phone: "9841003003", joinDate: "2024-07-15" },
  { id: 12, name: "Pooja Reddy",    school: "Kendriya Vidyalaya",  bus: "BUS-04", area: "Meenambakkam",     monthly: 1600, guardian: "Ramu Reddy",      phone: "9841003004", joinDate: "2024-07-15" },
];

const QUARTERS = [
  { id: "Q1", label: "Q1 (Jun–Aug)", months: ["Jun","Jul","Aug"], due: "31 Aug 2024" },
  { id: "Q2", label: "Q2 (Sep–Nov)", months: ["Sep","Oct","Nov"], due: "30 Nov 2024" },
  { id: "Q3", label: "Q3 (Dec–Feb)", months: ["Dec","Jan","Feb"], due: "28 Feb 2025" },
  { id: "Q4", label: "Q4 (Mar–May)", months: ["Mar","Apr","May"], due: "31 May 2025" },
];

const YEAR = "2024-25";
const BUSES = ["BUS-01","BUS-02","BUS-03","BUS-04"];
const SCHOOLS = ["St. Mary's School","DAV Public School","Kendriya Vidyalaya"];
const AREAS = ["Nandambakkam","St. Thomas Mount","Meenambakkam"];
const BUS_DRIVERS = {
  "BUS-01": { name:"Murugan S",  phone:"9500372805", route:"Nandambakkam → School" },
  "BUS-02": { name:"Selvam R",   phone:"9486333953", route:"Meenambakkam → School" },
  "BUS-03": { name:"Ravi K",     phone:"9384041002", route:"St. Thomas Mount → School" },
  "BUS-04": { name:"Anbu M",     phone:"9500372805", route:"Meenambakkam → School" },
};

const mkPayments = () => {
  const p = {};
  initialStudents.forEach(s => { p[s.id] = { Q1:"paid", Q2:"paid", Q3:"pending", Q4:"pending" }; });
  p[3].Q2 = "overdue"; p[7].Q2 = "overdue"; p[11].Q3 = "overdue";
  return p;
};
const mkReceipts = () => {
  const r = {};
  initialStudents.forEach(s => {
    r[s.id] = ["Q1","Q2"].map((q,i) => ({ id:`RCP-${s.id}-${q}`, quarter:q, label:QUARTERS.find(x=>x.id===q).label, amount:4800, date:i===0?"2024-07-01":"2024-10-01", method:"UPI", txn:`TXN${100000+s.id*10+i}` }));
  });
  return r;
};

const SC = { paid:"#16a34a", pending:"#d97706", overdue:"#dc2626" };
const SBG = { paid:"#f0fdf4", pending:"#fffbeb", overdue:"#fef2f2" };

// ── Payment Modal ────────────────────────────────────────────────────────────
function PaymentModal({ student, quarter, onSuccess, onClose }) {
  const [step, setStep] = useState("method");
  const [upiId, setUpiId] = useState("");
  const [card, setCard] = useState({ num:"", name:"", expiry:"", cvv:"" });
  const [progress, setProgress] = useState(0);
  const q = QUARTERS.find(x => x.id === quarter);
  const txnId = `TXN${Date.now()}`.slice(0,14);

  const processPayment = () => {
    setStep("processing");
    let p = 0;
    const iv = setInterval(() => {
      p += Math.random()*18+5;
      if (p >= 100) { clearInterval(iv); setProgress(100); setTimeout(()=>setStep("done"),500); }
      else setProgress(p);
    }, 180);
  };

  const fmtCard = v => v.replace(/\D/g,"").slice(0,16).replace(/(.{4})/g,"$1 ").trim();
  const fmtExp  = v => { const d=v.replace(/\D/g,"").slice(0,4); return d.length>2?`${d.slice(0,2)}/${d.slice(2)}`:d; };

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.65)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:300,backdropFilter:"blur(4px)"}}>
      <div style={{background:"#fff",borderRadius:20,width:440,overflow:"hidden",boxShadow:"0 20px 60px #0006"}}>
        <div style={{background:"linear-gradient(135deg,#1a4d1a,#2d7a2d)",padding:"18px 24px",color:"#fff",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div>
            <div style={{fontWeight:800,fontSize:16}}>🏔️ Mount Himalayan Transport</div>
            <div style={{fontSize:12,opacity:0.8}}>Secure Fee Payment Gateway</div>
          </div>
          {step!=="processing" && <button onClick={onClose} style={{background:"rgba(255,255,255,0.2)",border:"none",color:"#fff",width:28,height:28,borderRadius:"50%",cursor:"pointer",fontSize:14,fontWeight:700}}>✕</button>}
        </div>
        <div style={{background:"#f0f7f0",padding:"14px 24px",borderBottom:"1px solid #d1fae5",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div>
            <div style={{fontSize:11,color:"#666",fontWeight:600}}>PAYING FOR</div>
            <div style={{fontWeight:700,color:"#1a4d1a"}}>{student.name} · {q.label}</div>
            <div style={{fontSize:11,color:"#888"}}>{student.school} · {student.bus}</div>
          </div>
          <div style={{textAlign:"right"}}>
            <div style={{fontSize:11,color:"#888"}}>AMOUNT</div>
            <div style={{fontSize:28,fontWeight:900,color:"#1a4d1a"}}>₹4,800</div>
            <div style={{fontSize:10,color:"#16a34a"}}>3 months × ₹1,600</div>
          </div>
        </div>
        <div style={{padding:24}}>
          {step==="method" && (
            <div>
              <div style={{fontSize:13,fontWeight:700,color:"#333",marginBottom:14}}>Select Payment Method</div>
              {[{id:"upi",icon:"📱",title:"UPI / GPay / PhonePe",sub:"Pay instantly via any UPI app"},{id:"card",icon:"💳",title:"Debit / Credit Card",sub:"Visa, Mastercard, RuPay"},{id:"net",icon:"🏦",title:"Net Banking",sub:"All major banks"},{id:"cash",icon:"💵",title:"Cash at Office",sub:"Visit Velachery office"}].map(m=>(
                <button key={m.id} onClick={()=>{ if(m.id==="cash"||m.id==="net") processPayment(); else setStep(m.id); }}
                  style={{display:"flex",alignItems:"center",gap:12,padding:"12px 16px",border:"2px solid #e5e7eb",borderRadius:12,background:"#fafafa",cursor:"pointer",textAlign:"left",width:"100%",marginBottom:8}}>
                  <span style={{fontSize:24}}>{m.icon}</span>
                  <div><div style={{fontWeight:700,fontSize:13,color:"#222"}}>{m.title}</div><div style={{fontSize:11,color:"#888"}}>{m.sub}</div></div>
                  <span style={{marginLeft:"auto",fontSize:16,color:"#999"}}>›</span>
                </button>
              ))}
            </div>
          )}
          {step==="upi" && (
            <div>
              <button onClick={()=>setStep("method")} style={{background:"none",border:"none",color:"#2d7a2d",fontWeight:700,cursor:"pointer",fontSize:13,marginBottom:14,padding:0}}>← Back</button>
              <div style={{background:"#f0f7f0",borderRadius:12,padding:16,textAlign:"center",marginBottom:16}}>
                <div style={{fontSize:11,color:"#888",marginBottom:4}}>SCAN QR CODE</div>
                <div style={{width:100,height:100,margin:"0 auto",background:"#fff",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",border:"2px solid #d1fae5",fontSize:40}}>📲</div>
                <div style={{fontSize:12,color:"#2d7a2d",marginTop:6,fontWeight:700}}>mounthimalayan@upi</div>
              </div>
              <label style={{display:"block",fontSize:12,fontWeight:600,marginBottom:4,color:"#444"}}>Or Enter UPI ID</label>
              <input value={upiId} onChange={e=>setUpiId(e.target.value)} placeholder="yourname@bank" style={{width:"100%",padding:"10px 12px",border:"2px solid #d1fae5",borderRadius:10,fontSize:14,outline:"none",boxSizing:"border-box",marginBottom:14}}/>
              <button onClick={processPayment} disabled={!upiId} style={{width:"100%",background:upiId?"linear-gradient(135deg,#1a4d1a,#2d7a2d)":"#ccc",color:"#fff",border:"none",padding:"13px",borderRadius:12,fontWeight:800,cursor:upiId?"pointer":"not-allowed",fontSize:15}}>Pay ₹4,800 →</button>
            </div>
          )}
          {step==="card" && (
            <div>
              <button onClick={()=>setStep("method")} style={{background:"none",border:"none",color:"#2d7a2d",fontWeight:700,cursor:"pointer",fontSize:13,marginBottom:14,padding:0}}>← Back</button>
              <div style={{background:"linear-gradient(135deg,#1a4d1a,#4ade80)",borderRadius:14,padding:"16px 20px",marginBottom:16,color:"#fff",position:"relative",overflow:"hidden"}}>
                <div style={{position:"absolute",top:-20,right:-20,width:100,height:100,borderRadius:"50%",background:"rgba(255,255,255,0.1)"}}/>
                <div style={{fontSize:16,letterSpacing:3,fontWeight:700,marginBottom:8,fontFamily:"monospace"}}>{card.num||"•••• •••• •••• ••••"}</div>
                <div style={{display:"flex",justifyContent:"space-between",fontSize:12}}><span>{card.name||"CARDHOLDER"}</span><span>{card.expiry||"MM/YY"}</span></div>
              </div>
              {[{l:"Card Number",k:"num",p:"1234 5678 9012 3456",f:fmtCard},{l:"Name on Card",k:"name",p:"YOUR NAME",f:v=>v.toUpperCase()},{l:"Expiry",k:"expiry",p:"MM/YY",f:fmtExp},{l:"CVV",k:"cvv",p:"•••",f:v=>v.replace(/\D/g,"").slice(0,3)}].map(f=>(
                <div key={f.k} style={{marginBottom:10}}>
                  <label style={{display:"block",fontSize:11,fontWeight:600,marginBottom:3,color:"#444"}}>{f.l}</label>
                  <input value={card[f.k]} onChange={e=>setCard(p=>({...p,[f.k]:f.f(e.target.value)}))} placeholder={f.p} type={f.k==="cvv"?"password":"text"}
                    style={{width:"100%",padding:"9px 12px",border:"2px solid #d1fae5",borderRadius:9,fontSize:13,outline:"none",boxSizing:"border-box",fontFamily:f.k==="num"?"monospace":"inherit"}}/>
                </div>
              ))}
              <button onClick={processPayment} disabled={!(card.num&&card.name&&card.expiry&&card.cvv)}
                style={{width:"100%",background:(card.num&&card.name&&card.expiry&&card.cvv)?"linear-gradient(135deg,#1a4d1a,#2d7a2d)":"#ccc",color:"#fff",border:"none",padding:"13px",borderRadius:12,fontWeight:800,cursor:"pointer",fontSize:15,marginTop:6}}>
                Pay ₹4,800 →
              </button>
              <div style={{textAlign:"center",fontSize:11,color:"#999",marginTop:8}}>🔒 SSL Encrypted · PCI DSS Compliant</div>
            </div>
          )}
          {step==="processing" && (
            <div style={{textAlign:"center",padding:"20px 0"}}>
              <div style={{fontSize:48,marginBottom:12,animation:"spin 1s linear infinite"}}>⚙️</div>
              <div style={{fontWeight:700,fontSize:16,color:"#1a4d1a",marginBottom:6}}>Processing Payment…</div>
              <div style={{fontSize:12,color:"#888",marginBottom:20}}>Please do not close this window</div>
              <div style={{height:10,background:"#e5e7eb",borderRadius:6,overflow:"hidden",marginBottom:10}}>
                <div style={{height:"100%",width:`${progress}%`,background:"linear-gradient(90deg,#2d7a2d,#4ade80)",borderRadius:6,transition:"width .2s"}}/>
              </div>
              <div style={{fontSize:12,color:"#2d7a2d",fontWeight:600}}>{Math.min(100,Math.round(progress))}% Complete</div>
            </div>
          )}
          {step==="done" && (
            <div style={{textAlign:"center",padding:"10px 0"}}>
              <div style={{width:70,height:70,borderRadius:"50%",background:"linear-gradient(135deg,#16a34a,#4ade80)",margin:"0 auto 14px",display:"flex",alignItems:"center",justifyContent:"center",fontSize:32,boxShadow:"0 4px 20px #16a34a44"}}>✅</div>
              <div style={{fontWeight:800,fontSize:18,color:"#16a34a",marginBottom:4}}>Payment Successful!</div>
              <div style={{fontSize:12,color:"#888",marginBottom:16}}>Your fee has been received</div>
              <div style={{background:"#f0fdf4",border:"1px solid #bbf7d0",borderRadius:12,padding:"14px 18px",textAlign:"left",marginBottom:16}}>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,fontSize:12}}>
                  {[["Student",student.name],["Quarter",q.label],["Amount","₹4,800"],["Txn ID",txnId],["Date",new Date().toLocaleDateString("en-IN")],["Status","SUCCESS"]].map(([k,v])=>(
                    <div key={k}><div style={{color:"#888"}}>{k}</div><div style={{fontWeight:700,color:k==="Status"?"#16a34a":"#222"}}>{v}</div></div>
                  ))}
                </div>
              </div>
              <button onClick={()=>onSuccess(txnId)} style={{width:"100%",background:"linear-gradient(135deg,#1a4d1a,#2d7a2d)",color:"#fff",border:"none",padding:"13px",borderRadius:12,fontWeight:800,cursor:"pointer",fontSize:14}}>
                🧾 Save Receipt & Close
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Customer Portal ──────────────────────────────────────────────────────────
function CustomerPortal({ payments, setPayments, receipts, setReceipts, onBack }) {
  const [loginStep, setLoginStep] = useState("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [student, setStudent] = useState(null);
  const [payingQ, setPayingQ] = useState(null);
  const [toast, setToast] = useState(null);
  const [activeTab, setActiveTab] = useState("fees");

  const showToast = (msg, type="success") => { setToast({msg,type}); setTimeout(()=>setToast(null),3000); };

  const sendOTP = () => {
    const found = initialStudents.find(s => s.phone === phone.trim());
    if (!found) { showToast("Number not found. Try: 9841001001","error"); return; }
    setStudent(found); setLoginStep("otp");
    showToast(`OTP sent to ···${phone.slice(-4)} (Demo: 1234)`);
  };

  const verifyOTP = () => {
    if (otp !== "1234") { showToast("Wrong OTP. Use: 1234","error"); return; }
    setLoginStep("dashboard");
  };

  const handlePaySuccess = (txnId) => {
    const q = payingQ;
    setPayments(p => ({ ...p, [student.id]: { ...p[student.id], [q]: "paid" } }));
    const qObj = QUARTERS.find(x => x.id === q);
    setReceipts(r => ({ ...r, [student.id]: [...(r[student.id]||[]), { id:`RCP-${student.id}-${q}-${Date.now()}`, quarter:q, label:qObj.label, amount:4800, date:new Date().toISOString().slice(0,10), method:"Online", txn:txnId }] }));
    setPayingQ(null);
    showToast("Payment successful! Receipt saved.");
  };

  const myPay = student ? (payments[student.id] || {}) : {};
  const myRec = student ? (receipts[student.id] || []) : [];
  const totalDue   = QUARTERS.filter(q => myPay[q.id] !== "paid").length * 4800;
  const totalPaid  = QUARTERS.filter(q => myPay[q.id] === "paid").length * 4800;

  return (
    <div style={{minHeight:"100vh",background:"linear-gradient(160deg,#f0f7f0,#e8f5e9,#f0fdf4)",fontFamily:"'Segoe UI',sans-serif"}}>
      <div style={{background:"linear-gradient(135deg,#1a4d1a,#2d7a2d)",padding:"0 24px",display:"flex",alignItems:"center",gap:12,boxShadow:"0 4px 20px #0003"}}>
        <div style={{padding:"14px 0",display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:38,height:38,borderRadius:"50%",background:"linear-gradient(135deg,#f59e0b,#fbbf24)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>🏔️</div>
          <div>
            <div style={{color:"#fff",fontWeight:800,fontSize:15,letterSpacing:1}}>MOUNT HIMALAYAN</div>
            <div style={{color:"#fbbf24",fontSize:10,letterSpacing:2}}>PARENT / GUARDIAN PORTAL</div>
          </div>
        </div>
        <div style={{flex:1}}/>
        <button onClick={onBack} style={{background:"rgba(255,255,255,0.15)",border:"1px solid rgba(255,255,255,0.3)",color:"#fff",padding:"6px 16px",borderRadius:20,cursor:"pointer",fontSize:12,fontWeight:600}}>
          🔑 Admin
        </button>
      </div>

      {toast && <div style={{position:"fixed",top:70,right:20,background:toast.type==="error"?"#dc2626":"#16a34a",color:"#fff",padding:"11px 18px",borderRadius:10,fontWeight:600,zIndex:999,boxShadow:"0 4px 20px #0004",fontSize:13}}>{toast.msg}</div>}
      {payingQ && <PaymentModal student={student} quarter={payingQ} onSuccess={handlePaySuccess} onClose={()=>setPayingQ(null)}/>}

      <div style={{maxWidth:560,margin:"0 auto",padding:"32px 20px"}}>

        {loginStep==="phone" && (
          <div style={{background:"#fff",borderRadius:20,overflow:"hidden",boxShadow:"0 8px 40px #0002"}}>
            <div style={{background:"linear-gradient(135deg,#1a4d1a,#2d7a2d)",padding:"36px",textAlign:"center",color:"#fff"}}>
              <div style={{fontSize:56,marginBottom:10}}>👨‍👩‍👧</div>
              <div style={{fontWeight:800,fontSize:22,marginBottom:4}}>Parent Login</div>
              <div style={{fontSize:13,opacity:0.85}}>Check fees & pay online instantly</div>
            </div>
            <div style={{padding:32}}>
              <label style={{display:"block",fontSize:13,fontWeight:700,marginBottom:8,color:"#333"}}>📞 Registered Mobile Number</label>
              <input value={phone} onChange={e=>setPhone(e.target.value)} onKeyDown={e=>e.key==="Enter"&&sendOTP()} placeholder="Enter 10-digit number" maxLength={10}
                style={{width:"100%",padding:"14px 16px",border:"2px solid #d1fae5",borderRadius:12,fontSize:18,outline:"none",boxSizing:"border-box",letterSpacing:3,textAlign:"center",fontWeight:700}}/>
              <div style={{fontSize:11,color:"#888",marginTop:6,marginBottom:20,textAlign:"center"}}>Use your registered guardian phone number</div>
              <button onClick={sendOTP} style={{width:"100%",background:"linear-gradient(135deg,#1a4d1a,#2d7a2d)",color:"#fff",border:"none",padding:"15px",borderRadius:12,fontWeight:800,cursor:"pointer",fontSize:16}}>
                Send OTP →
              </button>
              <div style={{marginTop:20,padding:16,background:"#fffbeb",borderRadius:12,border:"1px solid #fef08a"}}>
                <div style={{fontSize:12,fontWeight:700,color:"#92400e",marginBottom:8}}>📋 Demo Numbers to Try</div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6}}>
                  {initialStudents.slice(0,6).map(s=>(
                    <button key={s.id} onClick={()=>setPhone(s.phone)} style={{background:"#fff",border:"1px solid #fde68a",borderRadius:8,padding:"6px 10px",cursor:"pointer",textAlign:"left"}}>
                      <div style={{fontSize:12,fontWeight:700,color:"#1a4d1a"}}>{s.phone}</div>
                      <div style={{fontSize:11,color:"#888"}}>{s.name}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {loginStep==="otp" && (
          <div style={{background:"#fff",borderRadius:20,overflow:"hidden",boxShadow:"0 8px 40px #0002"}}>
            <div style={{background:"linear-gradient(135deg,#1a4d1a,#2d7a2d)",padding:"28px",textAlign:"center",color:"#fff"}}>
              <div style={{fontSize:44,marginBottom:6}}>🔐</div>
              <div style={{fontWeight:800,fontSize:18}}>Verify OTP</div>
              <div style={{fontSize:12,opacity:0.8,marginTop:4}}>Sent to ···{phone.slice(-4)}</div>
            </div>
            <div style={{padding:32}}>
              <div style={{background:"#f0f7f0",borderRadius:12,padding:16,marginBottom:20,textAlign:"center"}}>
                <div style={{fontSize:13,color:"#555"}}>Welcome, <strong style={{color:"#1a4d1a"}}>{student?.guardian}</strong></div>
                <div style={{fontSize:12,color:"#888",marginTop:2}}>Parent of {student?.name} · {student?.school}</div>
              </div>
              <label style={{display:"block",fontSize:13,fontWeight:700,marginBottom:8,color:"#333",textAlign:"center"}}>Enter 4-digit OTP</label>
              <input value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,"").slice(0,4))} onKeyDown={e=>e.key==="Enter"&&verifyOTP()} placeholder="○ ○ ○ ○"
                style={{width:"100%",padding:"16px",border:"2px solid #d1fae5",borderRadius:12,fontSize:32,textAlign:"center",outline:"none",boxSizing:"border-box",letterSpacing:20,fontWeight:800,color:"#1a4d1a"}}/>
              <div style={{fontSize:11,color:"#888",textAlign:"center",marginTop:6,marginBottom:20}}>Demo OTP: <strong style={{color:"#1a4d1a"}}>1234</strong></div>
              <button onClick={verifyOTP} style={{width:"100%",background:"linear-gradient(135deg,#1a4d1a,#2d7a2d)",color:"#fff",border:"none",padding:"14px",borderRadius:12,fontWeight:800,cursor:"pointer",fontSize:16}}>
                Verify & Login ✓
              </button>
              <button onClick={()=>{setLoginStep("phone");setOtp("");}} style={{width:"100%",background:"none",border:"none",color:"#2d7a2d",fontWeight:600,cursor:"pointer",marginTop:10,fontSize:13}}>
                ← Change Number
              </button>
            </div>
          </div>
        )}

        {loginStep==="dashboard" && student && (
          <div>
            {/* Welcome */}
            <div style={{background:"linear-gradient(135deg,#1a4d1a,#2d7a2d)",borderRadius:16,padding:"20px 24px",color:"#fff",marginBottom:20,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div>
                <div style={{fontSize:12,opacity:0.8}}>Welcome back,</div>
                <div style={{fontWeight:800,fontSize:20}}>{student.guardian}</div>
                <div style={{fontSize:13,opacity:0.85,marginTop:2}}>👧 {student.name}</div>
                <div style={{fontSize:12,opacity:0.75}}>🏫 {student.school} · 🚌 {student.bus}</div>
              </div>
              <div style={{textAlign:"right"}}>
                <div style={{fontSize:11,opacity:0.8}}>OUTSTANDING</div>
                <div style={{fontSize:30,fontWeight:900,color:totalDue>0?"#fbbf24":"#4ade80"}}>₹{totalDue.toLocaleString()}</div>
                <button onClick={()=>{setLoginStep("phone");setPhone("");setOtp("");}} style={{background:"rgba(255,255,255,0.2)",border:"none",color:"#fff",padding:"4px 12px",borderRadius:20,cursor:"pointer",fontSize:11,marginTop:4}}>Logout</button>
              </div>
            </div>

            {/* Tabs */}
            <div style={{display:"flex",gap:8,marginBottom:16}}>
              {[["fees","💰 Fees"],["receipts","🧾 Receipts"],["info","🚌 Bus Info"]].map(([id,label])=>(
                <button key={id} onClick={()=>setActiveTab(id)} style={{padding:"9px 18px",borderRadius:20,border:activeTab===id?"2px solid #2d7a2d":"2px solid #ddd",background:activeTab===id?"#2d7a2d":"#fff",color:activeTab===id?"#fff":"#444",fontWeight:600,cursor:"pointer",fontSize:13}}>
                  {label}
                </button>
              ))}
            </div>

            {activeTab==="fees" && (
              <div>
                <div style={{background:"#fff",borderRadius:14,padding:"16px 20px",boxShadow:"0 2px 12px #0001",display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12,textAlign:"center",marginBottom:14}}>
                  {[["Annual Total",`₹${(4800*4).toLocaleString()}`,"#555"],["Paid",`₹${totalPaid.toLocaleString()}`,"#16a34a"],["Due",`₹${totalDue.toLocaleString()}`,"#dc2626"]].map(([l,v,c])=>(
                    <div key={l}><div style={{fontSize:11,color:"#888",fontWeight:600}}>{l}</div><div style={{fontSize:22,fontWeight:800,color:c}}>{v}</div></div>
                  ))}
                </div>
                {QUARTERS.map(q => {
                  const status = myPay[q.id];
                  const isPaid = status === "paid";
                  const rec = myRec.find(r => r.quarter === q.id);
                  return (
                    <div key={q.id} style={{background:"#fff",borderRadius:14,padding:"18px 20px",boxShadow:"0 2px 12px #0001",border:`2px solid ${isPaid?"#bbf7d0":status==="overdue"?"#fecaca":"#e5e7eb"}`,marginBottom:12}}>
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                        <div>
                          <div style={{fontWeight:700,fontSize:15,color:"#1a4d1a"}}>{q.label}</div>
                          <div style={{fontSize:12,color:"#888",marginTop:2}}>{q.months.join(" · ")} · Due: {q.due}</div>
                        </div>
                        <div style={{textAlign:"right"}}>
                          <div style={{fontSize:20,fontWeight:800,color:"#1a4d1a"}}>₹4,800</div>
                          <span style={{background:SBG[status],color:SC[status],fontSize:11,fontWeight:700,padding:"3px 10px",borderRadius:20,border:`1px solid ${SC[status]}`}}>
                            {isPaid?"✅ PAID":status==="overdue"?"❗ OVERDUE":"⏳ PENDING"}
                          </span>
                        </div>
                      </div>
                      {isPaid && rec && (
                        <div style={{marginTop:10,background:"#f0fdf4",borderRadius:8,padding:"8px 12px",fontSize:12,color:"#16a34a",display:"flex",justifyContent:"space-between"}}>
                          <span>🧾 {rec.txn} · {rec.date}</span>
                          <span style={{fontWeight:700}}>via {rec.method}</span>
                        </div>
                      )}
                      {!isPaid && (
                        <button onClick={()=>setPayingQ(q.id)} style={{marginTop:12,width:"100%",background:`linear-gradient(135deg,${status==="overdue"?"#dc2626,#ef4444":"#1a4d1a,#2d7a2d"})`,color:"#fff",border:"none",padding:"12px",borderRadius:10,fontWeight:800,cursor:"pointer",fontSize:14}}>
                          {status==="overdue"?"⚡ Pay Now (Overdue)":"💳 Pay ₹4,800 Online"}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {activeTab==="receipts" && (
              <div>
                {myRec.length===0 ? (
                  <div style={{background:"#fff",borderRadius:14,padding:40,textAlign:"center",color:"#999"}}>
                    <div style={{fontSize:40,marginBottom:8}}>🧾</div><div>No receipts yet</div>
                  </div>
                ) : (
                  [...myRec].reverse().map(r=>(
                    <div key={r.id} style={{background:"#fff",borderRadius:14,overflow:"hidden",boxShadow:"0 2px 12px #0001",marginBottom:12}}>
                      <div style={{background:"linear-gradient(135deg,#1a4d1a,#2d7a2d)",padding:"10px 18px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                        <span style={{color:"#fff",fontWeight:700,fontSize:13}}>🧾 Receipt: {r.id}</span>
                        <span style={{background:"#4ade80",color:"#14532d",fontSize:11,fontWeight:700,padding:"2px 10px",borderRadius:10}}>PAID</span>
                      </div>
                      <div style={{padding:"14px 18px"}}>
                        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,fontSize:13}}>
                          {[["Student",student.name],["Quarter",r.label],["Amount",`₹${r.amount.toLocaleString()}`],["Date",r.date],["Method",r.method],["Txn ID",r.txn]].map(([k,v])=>(
                            <div key={k}><div style={{fontSize:11,color:"#888"}}>{k}</div><div style={{fontWeight:700,color:"#222"}}>{v}</div></div>
                          ))}
                        </div>
                        <div style={{marginTop:12,padding:"8px 12px",background:"#f0f7f0",borderRadius:8,fontSize:11,color:"#2d7a2d",textAlign:"center"}}>
                          🏔️ Mount Himalayan Transport Agencies · GST: 33HWBPS9483K1ZP
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab==="info" && (
              <div>
                <div style={{background:"#fff",borderRadius:14,padding:20,boxShadow:"0 2px 12px #0001",marginBottom:12}}>
                  <h3 style={{margin:"0 0 14px",color:"#1a4d1a",fontSize:15}}>🚌 Your Bus Details</h3>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                    {[["Bus",student.bus],["Driver",BUS_DRIVERS[student.bus].name],["Driver Ph.",BUS_DRIVERS[student.bus].phone],["Route",BUS_DRIVERS[student.bus].route],["Pickup",student.area],["School",student.school]].map(([k,v])=>(
                      <div key={k} style={{background:"#f8fdf8",borderRadius:8,padding:"10px 12px"}}>
                        <div style={{fontSize:11,color:"#888"}}>{k}</div>
                        <div style={{fontWeight:700,color:"#1a4d1a",fontSize:13}}>{v}</div>
                      </div>
                    ))}
                  </div>
                </div>
                <div style={{background:"#fff",borderRadius:14,padding:20,boxShadow:"0 2px 12px #0001",marginBottom:12}}>
                  <h3 style={{margin:"0 0 14px",color:"#1a4d1a",fontSize:15}}>🛡️ Safety Features</h3>
                  <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10}}>
                    {[["📹","CCTV"],["📍","GPS"],["🧯","Fire Safety"],["⚡","Speed Gov."],["🚨","Red Lights"],["❄️","AC"]].map(([i,l])=>(
                      <div key={l} style={{background:"#f0fdf4",borderRadius:10,padding:"12px 8px",textAlign:"center"}}>
                        <div style={{fontSize:22}}>{i}</div>
                        <div style={{fontSize:11,fontWeight:600,color:"#1a4d1a",marginTop:4}}>{l}</div>
                        <div style={{color:"#16a34a"}}>✅</div>
                      </div>
                    ))}
                  </div>
                </div>
                <div style={{background:"#fff",borderRadius:14,padding:20,boxShadow:"0 2px 12px #0001"}}>
                  <h3 style={{margin:"0 0 14px",color:"#1a4d1a",fontSize:15}}>📞 Contact</h3>
                  {["9384041002","9500372805","9486333953"].map(n=>(
                    <a key={n} href={`tel:${n}`} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 14px",background:"#f0f7f0",borderRadius:10,textDecoration:"none",color:"#1a4d1a",fontWeight:700,fontSize:14,marginBottom:8}}>
                      📱 {n}
                    </a>
                  ))}
                  <div style={{padding:"10px 14px",background:"#f0f7f0",borderRadius:10,fontSize:12,color:"#555"}}>
                    📍 No. 1397, 10th St., TNHB Colony, Velachery, Chennai - 600042
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Admin Portal ─────────────────────────────────────────────────────────────
function AdminPortal({ payments, setPayments, onSwitch }) {
  const [tab, setTab] = useState("dashboard");
  const [students, setStudents] = useState(initialStudents);
  const [filterSchool, setFilterSchool] = useState("All");
  const [filterBus, setFilterBus] = useState("All");
  const [selectedQ, setSelectedQ] = useState("Q3");
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState("");
  const [newS, setNewS] = useState({name:"",school:SCHOOLS[0],bus:"BUS-01",area:AREAS[0],guardian:"",phone:""});
  const [toast, setToast] = useState(null);

  const showToast = (msg,type="success") => { setToast({msg,type}); setTimeout(()=>setToast(null),2500); };

  const filtered = useMemo(()=>students.filter(s=>(filterSchool==="All"||s.school===filterSchool)&&(filterBus==="All"||s.bus===filterBus)&&(s.name.toLowerCase().includes(search.toLowerCase())||s.guardian.toLowerCase().includes(search.toLowerCase()))),[students,filterSchool,filterBus,search]);

  const toggle = (sid,qid) => setPayments(prev=>{
    const cur=prev[sid][qid]; const next=cur==="paid"?"pending":cur==="pending"?"overdue":"paid";
    showToast(`Marked ${next.toUpperCase()}`);
    return {...prev,[sid]:{...prev[sid],[qid]:next}};
  });

  const addStudent = () => {
    if(!newS.name||!newS.guardian||!newS.phone){showToast("Fill all fields","error");return;}
    const id=Date.now();
    setStudents(p=>[...p,{...newS,id,monthly:1600,joinDate:new Date().toISOString().slice(0,10)}]);
    setPayments(p=>({...p,[id]:{Q1:"pending",Q2:"pending",Q3:"pending",Q4:"pending"}}));
    setNewS({name:"",school:SCHOOLS[0],bus:"BUS-01",area:AREAS[0],guardian:"",phone:""});
    setShowAdd(false); showToast("Student added!");
  };

  const qRev = students.filter(s=>payments[s.id]?.[selectedQ]==="paid").length*4800;
  const qPend = students.filter(s=>payments[s.id]?.[selectedQ]==="pending").length*4800;
  const qOvrd = students.filter(s=>payments[s.id]?.[selectedQ]==="overdue").length*4800;
  const overdueCount = students.filter(s=>Object.values(payments[s.id]||{}).includes("overdue")).length;
  const schoolStats = SCHOOLS.map(sc=>({school:sc,count:students.filter(s=>s.school===sc).length,collected:students.filter(s=>s.school===sc&&payments[s.id]?.[selectedQ]==="paid").length*4800,pending:students.filter(s=>s.school===sc&&payments[s.id]?.[selectedQ]!=="paid").length*4800}));
  const busStats = BUSES.map(b=>({bus:b,count:students.filter(s=>s.bus===b).length,driver:BUS_DRIVERS[b],paid:students.filter(s=>s.bus===b&&payments[s.id]?.[selectedQ]==="paid").length}));

  return (
    <div style={{fontFamily:"'Segoe UI',sans-serif",minHeight:"100vh",background:"#f0f7f0"}}>
      <div style={{background:"linear-gradient(135deg,#1a4d1a,#2d7a2d,#1a4d1a)",padding:"0 24px",display:"flex",alignItems:"center",gap:16,boxShadow:"0 4px 20px #0004"}}>
        <div style={{padding:"12px 0",display:"flex",alignItems:"center",gap:12}}>
          <div style={{width:44,height:44,borderRadius:"50%",background:"linear-gradient(135deg,#f59e0b,#fbbf24)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>🏔️</div>
          <div>
            <div style={{color:"#fff",fontWeight:800,fontSize:18,letterSpacing:1}}>MOUNT HIMALAYAN</div>
            <div style={{color:"#fbbf24",fontSize:11,letterSpacing:2}}>TRANSPORT AGENCIES · ADMIN</div>
          </div>
        </div>
        <div style={{flex:1}}/>
        <button onClick={onSwitch} style={{background:"rgba(255,255,255,0.15)",border:"1px solid rgba(255,255,255,0.35)",color:"#fff",padding:"7px 16px",borderRadius:20,cursor:"pointer",fontSize:12,fontWeight:700}}>
          👨‍👩‍👧 Customer Portal
        </button>
        <nav style={{display:"flex",gap:4}}>
          {[["dashboard","📊","Dashboard"],["students","🎒","Students"],["fees","💰","Fees"],["buses","🚌","Buses"]].map(([id,icon,label])=>(
            <button key={id} onClick={()=>setTab(id)} style={{background:tab===id?"rgba(255,255,255,0.2)":"transparent",border:tab===id?"1px solid rgba(255,255,255,0.4)":"1px solid transparent",color:tab===id?"#fff":"rgba(255,255,255,0.7)",padding:"8px 14px",borderRadius:8,cursor:"pointer",fontWeight:tab===id?700:400,fontSize:13}}>
              {icon} {label}
            </button>
          ))}
        </nav>
      </div>

      {toast && <div style={{position:"fixed",top:70,right:20,background:toast.type==="error"?"#dc2626":"#16a34a",color:"#fff",padding:"11px 18px",borderRadius:10,fontWeight:600,zIndex:999,boxShadow:"0 4px 20px #0004",fontSize:13}}>{toast.msg}</div>}

      <div style={{padding:"24px",maxWidth:1200,margin:"0 auto"}}>

        {tab==="dashboard" && (
          <div>
            <h2 style={{margin:"0 0 20px",color:"#1a4d1a",fontSize:22,fontWeight:700}}>Dashboard — {YEAR}</h2>
            <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16,marginBottom:24}}>
              {[{l:"Total Students",v:students.length,i:"🎒",c:"#1a4d1a"},{l:"Active Buses",v:4,i:"🚌",c:"#1565c0"},{l:"Monthly Revenue",v:`₹${(students.length*1600).toLocaleString()}`,i:"💰",c:"#b45309"},{l:"Overdue Alerts",v:overdueCount,i:"⚠️",c:"#dc2626"}].map(c=>(
                <div key={c.l} style={{background:"#fff",borderRadius:14,padding:"20px",boxShadow:"0 2px 12px #0001",borderLeft:`4px solid ${c.c}`}}>
                  <div style={{display:"flex",justifyContent:"space-between"}}>
                    <div><div style={{fontSize:11,color:"#666",fontWeight:600,textTransform:"uppercase",letterSpacing:1}}>{c.l}</div><div style={{fontSize:28,fontWeight:800,color:c.c,marginTop:4}}>{c.v}</div></div>
                    <span style={{fontSize:28}}>{c.i}</span>
                  </div>
                </div>
              ))}
            </div>
            <div style={{display:"flex",gap:8,marginBottom:20,alignItems:"center"}}>
              <span style={{fontWeight:600,color:"#444",fontSize:14}}>Quarter:</span>
              {QUARTERS.map(q=><button key={q.id} onClick={()=>setSelectedQ(q.id)} style={{padding:"6px 16px",borderRadius:20,border:selectedQ===q.id?"2px solid #2d7a2d":"2px solid #ddd",background:selectedQ===q.id?"#2d7a2d":"#fff",color:selectedQ===q.id?"#fff":"#444",fontWeight:600,cursor:"pointer",fontSize:13}}>{q.id}</button>)}
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20}}>
              <div style={{background:"#fff",borderRadius:14,padding:20,boxShadow:"0 2px 12px #0001"}}>
                <h3 style={{margin:"0 0 16px",color:"#1a4d1a",fontSize:16}}>💰 {QUARTERS.find(q=>q.id===selectedQ)?.label}</h3>
                {[{l:"Collected",a:qRev,c:"#16a34a",bg:"#f0fdf4"},{l:"Pending",a:qPend,c:"#d97706",bg:"#fffbeb"},{l:"Overdue",a:qOvrd,c:"#dc2626",bg:"#fef2f2"}].map(r=>(
                  <div key={r.l} style={{background:r.bg,borderRadius:10,padding:"12px 16px",display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                    <span style={{fontWeight:600,color:r.c}}>{r.l}</span><span style={{fontWeight:800,fontSize:18,color:r.c}}>₹{r.a.toLocaleString()}</span>
                  </div>
                ))}
                <div style={{background:"#f0f7f0",borderRadius:10,padding:"12px 16px",display:"flex",justifyContent:"space-between",borderTop:"2px solid #2d7a2d",marginTop:4}}>
                  <span style={{fontWeight:700,color:"#1a4d1a"}}>Expected</span><span style={{fontWeight:800,fontSize:20,color:"#1a4d1a"}}>₹{(students.length*4800).toLocaleString()}</span>
                </div>
              </div>
              <div style={{background:"#fff",borderRadius:14,padding:20,boxShadow:"0 2px 12px #0001"}}>
                <h3 style={{margin:"0 0 16px",color:"#1a4d1a",fontSize:16}}>🏫 School-wise ({selectedQ})</h3>
                {schoolStats.map(sc=>(
                  <div key={sc.school} style={{marginBottom:14}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}><span style={{fontWeight:600,fontSize:13}}>{sc.school}</span><span style={{fontSize:12,color:"#666"}}>₹{sc.collected.toLocaleString()}</span></div>
                    <div style={{height:8,borderRadius:4,background:"#e5e7eb",overflow:"hidden"}}><div style={{height:"100%",width:`${(sc.collected/(sc.collected+sc.pending||1))*100}%`,background:"linear-gradient(90deg,#2d7a2d,#4ade80)",borderRadius:4}}/></div>
                    <div style={{fontSize:11,color:"#999",marginTop:2}}>{sc.count} students</div>
                  </div>
                ))}
              </div>
              <div style={{background:"#fff",borderRadius:14,padding:20,boxShadow:"0 2px 12px #0001",gridColumn:"1/-1"}}>
                <h3 style={{margin:"0 0 16px",color:"#1a4d1a",fontSize:16}}>🚌 Bus Fleet</h3>
                <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14}}>
                  {busStats.map(b=>(
                    <div key={b.bus} style={{background:"#f8fdf8",border:"1px solid #d1fae5",borderRadius:12,padding:16}}>
                      <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}><span style={{fontWeight:800,color:"#1a4d1a",fontSize:15}}>🚌 {b.bus}</span><span style={{background:"#d1fae5",color:"#065f46",fontSize:11,fontWeight:700,padding:"2px 8px",borderRadius:10}}>ACTIVE</span></div>
                      <div style={{fontSize:12,color:"#555",marginBottom:2}}>👤 {b.driver.name}</div>
                      <div style={{fontSize:11,color:"#888",marginBottom:8}}>📞 {b.driver.phone}</div>
                      <div style={{display:"flex",justifyContent:"space-between",fontSize:12}}><span>👥 {b.count}</span><span style={{color:"#16a34a",fontWeight:700}}>{b.paid} paid</span></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab==="students" && (
          <div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
              <h2 style={{margin:0,color:"#1a4d1a",fontSize:22,fontWeight:700}}>🎒 Students</h2>
              <button onClick={()=>setShowAdd(true)} style={{background:"linear-gradient(135deg,#1a4d1a,#2d7a2d)",color:"#fff",border:"none",padding:"10px 20px",borderRadius:10,fontWeight:700,cursor:"pointer",fontSize:14}}>+ Add Student</button>
            </div>
            <div style={{display:"flex",gap:12,marginBottom:16,flexWrap:"wrap"}}>
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍 Search…" style={{padding:"8px 14px",border:"2px solid #d1fae5",borderRadius:10,fontSize:13,flex:1,minWidth:200,outline:"none"}}/>
              <select value={filterSchool} onChange={e=>setFilterSchool(e.target.value)} style={{padding:"8px 12px",border:"2px solid #d1fae5",borderRadius:10,fontSize:13,outline:"none"}}>
                <option value="All">All Schools</option>{SCHOOLS.map(s=><option key={s}>{s}</option>)}
              </select>
              <select value={filterBus} onChange={e=>setFilterBus(e.target.value)} style={{padding:"8px 12px",border:"2px solid #d1fae5",borderRadius:10,fontSize:13,outline:"none"}}>
                <option value="All">All Buses</option>{BUSES.map(b=><option key={b}>{b}</option>)}
              </select>
            </div>
            <div style={{background:"#fff",borderRadius:14,overflow:"hidden",boxShadow:"0 2px 12px #0001"}}>
              <table style={{width:"100%",borderCollapse:"collapse"}}>
                <thead>
                  <tr style={{background:"linear-gradient(135deg,#1a4d1a,#2d7a2d)",color:"#fff"}}>
                    {["#","Student","School","Bus","Area","Guardian","Phone","Monthly","Joined"].map(h=><th key={h} style={{padding:"12px 14px",textAlign:"left",fontSize:12,fontWeight:700}}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((s,i)=>(
                    <tr key={s.id} style={{background:i%2===0?"#fff":"#f8fdf8",borderBottom:"1px solid #e5f7e5"}}>
                      <td style={{padding:"11px 14px",fontSize:13,color:"#999"}}>{i+1}</td>
                      <td style={{padding:"11px 14px",fontWeight:700,fontSize:13}}>{s.name}</td>
                      <td style={{padding:"11px 14px",fontSize:12,color:"#555"}}>{s.school}</td>
                      <td style={{padding:"11px 14px"}}><span style={{background:"#dbeafe",color:"#1e40af",fontWeight:700,fontSize:12,padding:"3px 10px",borderRadius:8}}>{s.bus}</span></td>
                      <td style={{padding:"11px 14px",fontSize:12,color:"#555"}}>{s.area}</td>
                      <td style={{padding:"11px 14px",fontSize:12}}>{s.guardian}</td>
                      <td style={{padding:"11px 14px",fontSize:12,color:"#1a4d1a"}}>{s.phone}</td>
                      <td style={{padding:"11px 14px",fontWeight:700,color:"#1a4d1a"}}>₹1,600</td>
                      <td style={{padding:"11px 14px",fontSize:12,color:"#999"}}>{s.joinDate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{padding:"10px 14px",background:"#f0f7f0",fontSize:12,color:"#666",textAlign:"right"}}>Showing {filtered.length} of {students.length}</div>
            </div>
            {showAdd && (
              <div style={{position:"fixed",inset:0,background:"#0008",display:"flex",alignItems:"center",justifyContent:"center",zIndex:200}}>
                <div style={{background:"#fff",borderRadius:16,padding:28,width:480,boxShadow:"0 8px 40px #0004"}}>
                  <h3 style={{margin:"0 0 20px",color:"#1a4d1a"}}>➕ Add Student</h3>
                  {[["Student Name","name","text"],["Guardian","guardian","text"],["Phone","phone","tel"]].map(([l,k,t])=>(
                    <div key={k} style={{marginBottom:14}}>
                      <label style={{display:"block",fontSize:12,fontWeight:600,marginBottom:4,color:"#444"}}>{l}</label>
                      <input type={t} value={newS[k]} onChange={e=>setNewS(p=>({...p,[k]:e.target.value}))} style={{width:"100%",padding:"9px 12px",border:"2px solid #d1fae5",borderRadius:8,fontSize:14,outline:"none",boxSizing:"border-box"}}/>
                    </div>
                  ))}
                  {[["School","school",SCHOOLS],["Bus","bus",BUSES],["Area","area",AREAS]].map(([l,k,opts])=>(
                    <div key={k} style={{marginBottom:14}}>
                      <label style={{display:"block",fontSize:12,fontWeight:600,marginBottom:4,color:"#444"}}>{l}</label>
                      <select value={newS[k]} onChange={e=>setNewS(p=>({...p,[k]:e.target.value}))} style={{width:"100%",padding:"9px 12px",border:"2px solid #d1fae5",borderRadius:8,fontSize:14,outline:"none"}}>
                        {opts.map(o=><option key={o}>{o}</option>)}
                      </select>
                    </div>
                  ))}
                  <div style={{display:"flex",gap:10,marginTop:20}}>
                    <button onClick={addStudent} style={{flex:1,background:"linear-gradient(135deg,#1a4d1a,#2d7a2d)",color:"#fff",border:"none",padding:"11px",borderRadius:10,fontWeight:700,cursor:"pointer",fontSize:14}}>Add</button>
                    <button onClick={()=>setShowAdd(false)} style={{flex:1,background:"#f3f4f6",color:"#555",border:"none",padding:"11px",borderRadius:10,fontWeight:600,cursor:"pointer",fontSize:14}}>Cancel</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {tab==="fees" && (
          <div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
              <h2 style={{margin:0,color:"#1a4d1a",fontSize:22,fontWeight:700}}>💰 Fee Collection — {YEAR}</h2>
              <div style={{display:"flex",gap:8}}>
                {QUARTERS.map(q=><button key={q.id} onClick={()=>setSelectedQ(q.id)} style={{padding:"7px 16px",borderRadius:20,border:selectedQ===q.id?"2px solid #2d7a2d":"2px solid #ddd",background:selectedQ===q.id?"#2d7a2d":"#fff",color:selectedQ===q.id?"#fff":"#444",fontWeight:600,cursor:"pointer",fontSize:13}}>{q.label}</button>)}
              </div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12,marginBottom:20}}>
              {[{l:"Fee/Student",v:"₹4,800",c:"#1a4d1a",i:"📋"},{l:"Paid",v:`${students.filter(s=>payments[s.id]?.[selectedQ]==="paid").length}/${students.length}`,c:"#16a34a",i:"✅"},{l:"Collected",v:`₹${qRev.toLocaleString()}`,c:"#16a34a",i:"💚"},{l:"Outstanding",v:`₹${(qPend+qOvrd).toLocaleString()}`,c:"#dc2626",i:"⚠️"}].map(c=>(
                <div key={c.l} style={{background:"#fff",borderRadius:12,padding:"14px 18px",boxShadow:"0 2px 8px #0001",display:"flex",gap:12,alignItems:"center"}}>
                  <span style={{fontSize:24}}>{c.i}</span>
                  <div><div style={{fontSize:11,color:"#888",fontWeight:600}}>{c.l}</div><div style={{fontSize:20,fontWeight:800,color:c.c}}>{c.v}</div></div>
                </div>
              ))}
            </div>
            <div style={{background:"#fff",borderRadius:14,overflow:"hidden",boxShadow:"0 2px 12px #0001"}}>
              <table style={{width:"100%",borderCollapse:"collapse"}}>
                <thead>
                  <tr style={{background:"linear-gradient(135deg,#1a4d1a,#2d7a2d)",color:"#fff"}}>
                    <th style={{padding:"12px 14px",textAlign:"left",fontSize:12}}>#</th>
                    <th style={{padding:"12px 14px",textAlign:"left",fontSize:12}}>Student</th>
                    <th style={{padding:"12px 14px",textAlign:"left",fontSize:12}}>School</th>
                    <th style={{padding:"12px 14px",textAlign:"left",fontSize:12}}>Bus</th>
                    <th style={{padding:"12px 14px",textAlign:"center",fontSize:12}}>Amount</th>
                    {QUARTERS.map(q=><th key={q.id} style={{padding:"12px 10px",textAlign:"center",fontSize:12,background:q.id===selectedQ?"rgba(255,255,255,0.2)":"transparent"}}>{q.id}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {students.map((s,i)=>(
                    <tr key={s.id} style={{background:i%2===0?"#fff":"#f8fdf8",borderBottom:"1px solid #e5f7e5"}}>
                      <td style={{padding:"10px 14px",fontSize:12,color:"#999"}}>{i+1}</td>
                      <td style={{padding:"10px 14px",fontWeight:700,fontSize:13}}>{s.name}</td>
                      <td style={{padding:"10px 14px",fontSize:12,color:"#555"}}>{s.school}</td>
                      <td style={{padding:"10px 14px"}}><span style={{background:"#dbeafe",color:"#1e40af",fontWeight:700,fontSize:11,padding:"2px 8px",borderRadius:6}}>{s.bus}</span></td>
                      <td style={{padding:"10px 14px",textAlign:"center",fontWeight:700,color:"#1a4d1a"}}>₹4,800</td>
                      {QUARTERS.map(q=>{
                        const status=payments[s.id]?.[q.id]||"pending";
                        return <td key={q.id} style={{padding:"10px 10px",textAlign:"center",background:q.id===selectedQ?"#f0f7f0":"transparent"}}>
                          <button onClick={()=>toggle(s.id,q.id)} style={{background:SBG[status],color:SC[status],border:`1.5px solid ${SC[status]}`,padding:"4px 10px",borderRadius:20,fontSize:11,fontWeight:700,cursor:"pointer",minWidth:64}}>
                            {status==="paid"?"✅ Paid":status==="overdue"?"❗ Due":"⏳ Pend"}
                          </button>
                        </td>;
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{padding:"10px 14px",background:"#f0f7f0",fontSize:11,color:"#888"}}>💡 Click to toggle: Pending → Overdue → Paid</div>
            </div>
          </div>
        )}

        {tab==="buses" && (
          <div>
            <h2 style={{margin:"0 0 20px",color:"#1a4d1a",fontSize:22,fontWeight:700}}>🚌 Bus Fleet</h2>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20}}>
              {BUSES.map(bus=>{
                const bs=students.filter(s=>s.bus===bus); const dr=BUS_DRIVERS[bus];
                return (
                  <div key={bus} style={{background:"#fff",borderRadius:16,overflow:"hidden",boxShadow:"0 2px 16px #0002"}}>
                    <div style={{background:"linear-gradient(135deg,#1a4d1a,#2d7a2d)",padding:"16px 20px",color:"#fff",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                      <div style={{display:"flex",alignItems:"center",gap:12}}><span style={{fontSize:32}}>🚌</span><div><div style={{fontWeight:800,fontSize:18}}>{bus}</div><div style={{fontSize:12,opacity:0.85}}>{dr.route}</div></div></div>
                      <span style={{background:"#4ade80",color:"#14532d",fontWeight:800,fontSize:12,padding:"4px 12px",borderRadius:20}}>ACTIVE</span>
                    </div>
                    <div style={{padding:20}}>
                      <div style={{background:"#f0f7f0",borderRadius:10,padding:"12px 16px",marginBottom:14}}>
                        <div style={{fontWeight:700,fontSize:13,color:"#1a4d1a",marginBottom:4}}>👤 {dr.name}</div>
                        <div style={{fontSize:12,color:"#555"}}>📞 {dr.phone}</div>
                      </div>
                      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
                        <div style={{background:"#f8f8f8",borderRadius:8,padding:"10px",textAlign:"center"}}><div style={{fontSize:22,fontWeight:800,color:"#1a4d1a"}}>{bs.length}</div><div style={{fontSize:11,color:"#888"}}>Students</div></div>
                        <div style={{background:"#f0fdf4",borderRadius:8,padding:"10px",textAlign:"center"}}><div style={{fontSize:18,fontWeight:800,color:"#16a34a"}}>₹{(bs.length*1600).toLocaleString()}</div><div style={{fontSize:11,color:"#888"}}>Monthly</div></div>
                      </div>
                      <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                        {bs.map(s=><span key={s.id} style={{background:"#e0f2fe",color:"#0369a1",fontSize:11,padding:"3px 10px",borderRadius:20,fontWeight:600}}>{s.name}</span>)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{background:"#fff",borderRadius:14,padding:20,boxShadow:"0 2px 12px #0001",marginTop:20}}>
              <h3 style={{margin:"0 0 14px",color:"#1a4d1a",fontSize:16}}>🛡️ Safety Features</h3>
              <div style={{display:"grid",gridTemplateColumns:"repeat(6,1fr)",gap:12}}>
                {[["📹","CCTV"],["📍","GPS"],["🧯","Fire"],["⚡","Speed"],["🚨","Red Lights"],["❄️","AC"]].map(([icon,label])=>(
                  <div key={label} style={{textAlign:"center",background:"#f0f7f0",borderRadius:10,padding:"14px 8px"}}>
                    <div style={{fontSize:24,marginBottom:4}}>{icon}</div>
                    <div style={{fontSize:11,fontWeight:600,color:"#1a4d1a"}}>{label}</div>
                    <div style={{marginTop:4}}>✅</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      <div style={{background:"#1a4d1a",color:"rgba(255,255,255,0.6)",textAlign:"center",padding:"14px",fontSize:12,marginTop:24}}>
        🏔️ Mount Himalayan Transport Agencies · GST: 33HWBPS9483K1ZP · No. 1397, 10th St., TNHB Colony, Velachery, Chennai - 600042
      </div>
    </div>
  );
}

// ── Root ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [mode, setMode] = useState("admin");
  const [payments, setPayments] = useState(mkPayments);
  const [receipts, setReceipts] = useState(mkReceipts);

  if (mode === "customer") {
    return <CustomerPortal payments={payments} setPayments={setPayments} receipts={receipts} setReceipts={setReceipts} onBack={()=>setMode("admin")}/>;
  }
  return <AdminPortal payments={payments} setPayments={setPayments} onSwitch={()=>setMode("customer")}/>;
}