import { useEffect, useMemo, useState } from "react";
import { auth, googleProvider } from "./firebase";
import { onAuthStateChanged, signInWithRedirect, getRedirectResult, signOut, type User } from "firebase/auth";
import { AudioLines, BookOpen, Boxes, Check, ChevronRight, Clapperboard, Film, FolderKanban, Gauge, Library, Menu, Plus, Search, Settings2, ShieldCheck, Sparkles, WandSparkles, X, Lock, FileJson, CircleAlert } from "lucide-react";

type Page = "overview" | "projects" | "library" | "story" | "prompts" | "production" | "audio" | "settings";
type Asset = { id: string; name: string; role: string; costume: string; note: string; locked: boolean };
type Project = { id: string; title: string; description: string; episode: number; episodeTitle: string; created: string };
const STORAGE_KEY = "lehan-studio-v2-workspace";
const initialProject: Project = { id: "putri-tujuh", title: "PUTRI TUJUH", description: "Legenda dari Dumai, Riau", episode: 2, episodeTitle: "Pinangan dari Negeri Seberang", created: new Date().toISOString() };
const initialAssets: Asset[] = [
  { id: "ratu", name: "Ratu Cik Sima", role: "Karakter utama · RCS-001", costume: "Busana kerajaan marun dengan ornamen emas", note: "Usia visual 45–50 tahun. Wajah dan identitas visual dikunci mengikuti Master Character Sheet Revisi 02.", locked: true },
  { id: "pangeran", name: "Pangeran Empang Kuala", role: "Karakter · Episode 2", costume: "Busana kerajaan marun", note: "Rambut hitam sebahu, kumis dan janggut tipis. Kostum Episode 2 mengikuti keputusan produksi.", locked: true },
  { id: "utusan", name: "Utusan Pangeran", role: "Karakter · Episode 2", costume: "Busana hijau tua", note: "Warna kostum Episode 2 dikunci hijau tua. Jangan gunakan kostum marun dari rancangan lama Episode 1.", locked: true },
  { id: "jin", name: "Jin Hulu Sungai Umai", role: "Karakter pendukung", costume: "Busana hijau tua bersulam emas dan mahkota emas", note: "Lelaki Melayu matang, rambut hitam bercampur uban, kumis dan janggut panjang kelabu.", locked: true },
  { id: "mayang", name: "Mayang Sari", role: "Karakter · Putri bungsu", costume: "Busana keemasan", note: "Rambut panjang dengan gaya Mayang Mengurai. Identitas wajah mengikuti master reference.", locked: true }
];
const nav: { id: Page; label: string; icon: typeof Gauge; group: string }[] = [
  { id: "overview", label: "Dashboard", icon: Gauge, group: "WORKSPACE" },
  { id: "projects", label: "Projects & Episodes", icon: FolderKanban, group: "WORKSPACE" },
  { id: "library", label: "Master Library", icon: Library, group: "PRODUCTION" },
  { id: "story", label: "Story & Storyboard", icon: Clapperboard, group: "PRODUCTION" },
  { id: "prompts", label: "Prompt Studio", icon: WandSparkles, group: "PRODUCTION" },
  { id: "production", label: "Production Hub", icon: Film, group: "PRODUCTION" },
  { id: "audio", label: "Audio Studio", icon: AudioLines, group: "PRODUCTION" },
  { id: "settings", label: "Settings", icon: Settings2, group: "SYSTEM" }
];
const pageText: Record<Page, [string,string]> = {
 overview:["Production overview","Pantau proyek, kesiapan produksi, dan pekerjaan terbaru."],
 projects:["Projects & Episodes","Kelola proyek film dan episode produksi."],
 library:["Master Library","Pusat referensi karakter, kostum, lokasi, properti, dan suara."],
 story:["Story & Storyboard","Susun storyline, scene, shot, dan urutan klip."],
 prompts:["Prompt Studio","Siapkan prompt visual yang konsisten dengan Master Bible."],
 production:["Production Hub","Kelola render, hasil video, versi, dan status review."],
 audio:["Audio Studio","Kelola dialog, narasi terpisah, ambience, musik, dan sound effects."],
 settings:["Workspace settings","Pengaturan workspace, backup, dan preferensi produksi."]
};
function readWorkspace(): {projects:Project[];assets:Asset[]} {
 try { const raw = localStorage.getItem(STORAGE_KEY); if(raw) return JSON.parse(raw); } catch {}
 return { projects:[initialProject], assets:initialAssets };
}
export default function App() {
 const [user,setUser] = useState<User|null>(null);
 const [authLoading,setAuthLoading] = useState(true);
 const [authError,setAuthError] = useState("");
 useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, nextUser => { setUser(nextUser); setAuthLoading(false); });
  getRedirectResult(auth).catch(() => setAuthError("Login Google belum berhasil. Silakan coba lagi."));
  return unsubscribe;
 }, []);
 const loginWithGoogle = async () => { setAuthError(""); try { await signInWithRedirect(auth, googleProvider); } catch { setAuthError("Tidak dapat membuka login Google. Periksa koneksi dan domain aplikasi."); } };
 const logout = async () => { await signOut(auth); };
 const [workspace,setWorkspace] = useState(readWorkspace);
 const [page,setPage] = useState<Page>("overview");
 const [menu,setMenu] = useState(false);
 const [query,setQuery] = useState("");
 const [showCreate,setShowCreate] = useState(false);
 const [newTitle,setNewTitle] = useState("PUTRI TUJUH");
 const [newDescription,setNewDescription] = useState("Legenda dari Dumai, Riau");
 const [toast,setToast] = useState("");
 const [storageStatus,setStorageStatus] = useState("Memeriksa penyimpanan…");
 const [cloudConnected,setCloudConnected] = useState(false);
 useEffect(() => {
  if (!user) { setCloudConnected(false); setStorageStatus("LOGIN DIPERLUKAN"); return; }
  let active = true;
  (async () => {
   try {
    const token = await user.getIdToken();
    const response = await fetch("/api/workspace", { headers: { Authorization: `Bearer ${token}` } });
    if (!response.ok) throw new Error("Cloud storage belum tersedia");
    const data = await response.json() as { workspace: typeof workspace | null };
    if (!active) return;
    if (data.workspace) {
     setWorkspace(data.workspace);
     try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data.workspace)); } catch {}
    } else {
     const cached = readWorkspace();
     const saved = await fetch("/api/workspace", { method:"PUT", headers:{"content-type":"application/json", Authorization:`Bearer ${token}`}, body:JSON.stringify({workspace:cached}) });
     if (!saved.ok) throw new Error("Gagal membuat workspace cloud");
     if (active) setWorkspace(cached);
    }
    if (active) { setCloudConnected(true); setStorageStatus("CLOUD SYNC · FIREBASE + D1"); }
   } catch {
    if (!active) return;
    setCloudConnected(false);
    setStorageStatus("LOCAL CACHE · CLOUD BELUM TERHUBUNG");
   }
  })();
  return () => { active = false; };
 }, [user]);
 const save = async (next: typeof workspace) => {
  setWorkspace(next);
  try { localStorage.setItem(STORAGE_KEY,JSON.stringify(next)); } catch {}
  try {
   const token = await auth.currentUser?.getIdToken();
   if (!token) throw new Error("Login Google diperlukan");
   const response = await fetch("/api/workspace", { method:"PUT", headers:{"content-type":"application/json", Authorization:`Bearer ${token}`}, body:JSON.stringify({workspace:next}) });
   if (!response.ok) throw new Error("Cloud save failed");
   setCloudConnected(true);
   setStorageStatus("CLOUD SYNC · CLOUDFLARE D1");
  } catch {
   setCloudConnected(false);
   setStorageStatus("LOCAL CACHE · BELUM TERSINKRON");
  }
 };
 const project = workspace.projects.find(p=>p.id==="putri-tujuh") ?? workspace.projects[0];
 const counts = useMemo(()=>({projects:workspace.projects.length,assets:workspace.assets.length}),[workspace]);
 const go = (p:Page) => {setPage(p);setMenu(false);};
 const createProject = () => {
  if(!newTitle.trim()) return;
  const item:Project={id:"project-"+Date.now(),title:newTitle.trim(),description:newDescription.trim(),episode:2,episodeTitle:"Pinangan dari Negeri Seberang",created:new Date().toISOString()};
  save({...workspace,projects:[...workspace.projects,item]});setShowCreate(false);setPage("projects");setToast("Proyek dibuat. Episode 2 ditetapkan sebagai episode produksi pertama.");setTimeout(()=>setToast(""),3500);
 };
 const exportData = () => {
  const blob=new Blob([JSON.stringify({app:"Lehan Studio",version:2,workspace,policy:{continuityStartEpisode:2,excludedEpisodes:[1],masterReference:"Master Character Sheet Revisi 02"}},null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="lehan-studio-workspace.json";a.click();URL.revokeObjectURL(url);
 };
 const filteredAssets=workspace.assets.filter(a=>(a.name+" "+a.role+" "+a.costume).toLowerCase().includes(query.toLowerCase()));
 if (authLoading) return <div style={{minHeight:"100vh",display:"grid",placeItems:"center",background:"#0b0d12",color:"#e8eaf0"}}>Memeriksa sesi Google…</div>;
 if (!user) return <div style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:24,background:"radial-gradient(circle at 50% 20%,#25213c,#0b0d12 55%)",color:"#f4f3fa",fontFamily:"Inter,system-ui,sans-serif"}}><section style={{width:"min(100%,420px)",padding:30,border:"1px solid #343344",borderRadius:22,background:"#151620",boxShadow:"0 24px 80px #0008"}}><div style={{fontSize:12,letterSpacing:2,color:"#b9a4ff",fontWeight:700}}>LEHAN AI FILM STUDIO</div><h1 style={{fontSize:30,margin:"14px 0 8px"}}>Selamat datang</h1><p style={{color:"#a9a8b8",lineHeight:1.6}}>Masuk dengan akun Google untuk membuka workspace dan menyinkronkan data produksi Anda.</p><button onClick={loginWithGoogle} style={{width:"100%",marginTop:20,padding:14,border:0,borderRadius:12,background:"#f4f2fb",color:"#171520",fontWeight:700,fontSize:15}}>Lanjutkan dengan Google</button>{authError&&<p style={{color:"#ff9c9c",fontSize:13}}>{authError}</p>}<p style={{fontSize:12,color:"#777789",marginTop:18}}>Akses workspace dilindungi Firebase Authentication.</p></section></div>;
 return <div className="app-shell">
  <aside className={`sidebar ${menu?"sidebar-open":""}`}>
   <div className="brand"><div className="brand-mark"><Film size={21}/></div><div><strong>LEHAN<span> STUDIO</span></strong><small>AI FILM PRODUCTION</small></div><button className="icon-button mobile-close" onClick={()=>setMenu(false)}><X size={19}/></button></div>
   <div className="workspace-switch"><div className="workspace-avatar">LS</div><div><b>Lehan Workspace</b><small>Personal studio</small></div><span className="chevron">⌄</span></div>
   <nav>{(["WORKSPACE","PRODUCTION","SYSTEM"] as const).map(group=><div className="nav-group" key={group}><p className="nav-label">{group}</p>{nav.filter(n=>n.group===group).map(n=>{const I=n.icon;return <button key={n.id} className={`nav-item ${page===n.id?"active":""}`} onClick={()=>go(n.id)}><I size={18}/><span>{n.label}</span></button>})}</div>)}</nav>
   <div className="sidebar-bottom"><div className="storage-label"><span>Storage status</span><b>{cloudConnected?"Cloud database":"Local cache"}</b></div><div className="storage-track"><i style={{width:cloudConnected?"100%":"15%"}}/></div><small>{storageStatus}</small></div>
  </aside>
  {menu&&<button className="scrim" onClick={()=>setMenu(false)} aria-label="Tutup menu"/>}
  <main className="main-area">
   <header className="topbar"><button className="icon-button mobile-menu" onClick={()=>setMenu(true)}><Menu size={21}/></button><div className="breadcrumbs">Workspace <span>/</span> <b>{pageText[page][0]}</b></div><div className="top-actions"><button className="search-button" onClick={()=>go("library")}><Search size={17}/><span>Search library</span></button><button className="avatar" title={user.email || "Google account"} onClick={logout} style={{border:0,cursor:"pointer"}}>{(user.displayName||user.email||"LP").slice(0,2).toUpperCase()}</button></div></header>
   <section className="page-content">
    <div className="page-heading"><div><div className="eyebrow"><Sparkles size={14}/> AI FILM PRODUCTION WORKSPACE</div><h1>{pageText[page][0]}</h1><p>{pageText[page][1]}</p></div><button className="primary-button" onClick={()=>{setNewTitle("PUTRI TUJUH");setShowCreate(true)}}><Plus size={17}/> New project</button></div>
    {page==="overview"&&<><div className="welcome-banner"><div className="welcome-copy"><span className="status-pill"><span/> FOUNDATION V2 · LOCAL WORKSPACE</span><h2>Your film production,<br/>organized in one studio.</h2><p>Workspace produksi film dengan pengelolaan cerita, referensi karakter, prompt, dan konsistensi visual.</p><button className="banner-button" onClick={()=>go("projects")}>Open film project <span>→</span></button></div><div className="banner-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="art-core"><Clapperboard size={48}/></div><div className="art-chip chip-a"><Sparkles size={15}/></div><div className="art-chip chip-b"><Film size={16}/></div><div className="art-chip chip-c"><AudioLines size={16}/></div></div></div>
    <div className="section-title"><div><h3>Workspace at a glance</h3><p>Ringkasan kondisi workspace</p></div><span className="muted-tag">INITIALIZED</span></div>
    <div className="stats-grid"><article className="stat-card"><div className="stat-icon purple"><FolderKanban size={19}/></div><span>Projects</span><strong>{counts.projects}</strong><small>Proyek tersimpan di workspace</small></article><article className="stat-card"><div className="stat-icon blue"><Boxes size={19}/></div><span>Master assets</span><strong>{counts.assets}</strong><small>Referensi karakter awal</small></article><article className="stat-card"><div className="stat-icon amber"><Clapperboard size={19}/></div><span>Active episode</span><strong>{project?.episode??2}</strong><small>Pinangan dari Negeri Seberang</small></article><article className="stat-card"><div className="stat-icon green"><ShieldCheck size={19}/></div><span>Continuity rule</span><strong>V2</strong><small>Master Character Sheet Revisi 02</small></article></div>
    <div className="content-grid"><section className="panel project-panel"><div className="panel-heading"><div><h3>Active film project</h3><p>Proyek utama dalam workspace</p></div><button className="text-button" onClick={()=>go("projects")}>Open <span>→</span></button></div>{project?<div className="project-feature"><div className="project-poster"><Film size={36}/><span>FILM PROJECT</span></div><div className="project-info"><span className="status-pill"><span/> ACTIVE FOUNDATION</span><h2>{project.title}</h2><p>{project.description}</p><b>Episode {project.episode} · {project.episodeTitle}</b><small>Episode produksi pertama · Baseline kontinuitas baru</small><button className="outline-button" onClick={()=>go("story")}>Open storyboard <ChevronRight size={15}/></button></div></div>:<p>Belum ada proyek.</p>}</section>
    <section className="panel setup-panel"><div className="panel-heading"><div><h3>Production rules</h3><p>Aturan dasar yang sudah ditetapkan</p></div><ShieldCheck size={18} color="#9bdbb2"/></div><div className="setup-list"><div><span className="setup-number">01</span><span><b>Start from Episode 2</b><small>Episode 1 dikecualikan dari kontinuitas baru</small></span><span className="todo">LOCKED</span></div><div><span className="setup-number">02</span><span><b>Character identity locked</b><small>Master Character Sheet Revisi 02</small></span><span className="todo">LOCKED</span></div><div><span className="setup-number">03</span><span><b>Utusan · dark green</b><small>Kostum Episode 2</small></span><span className="todo">LOCKED</span></div><div><span className="setup-number">04</span><span><b>Narration separated</b><small>Narasi ditambahkan saat editing</small></span><span className="todo">LOCKED</span></div></div></section></div></>}
    {page==="projects"&&<section className="panel"><div className="panel-heading"><div><h3>Film projects</h3><p>Episode tetap menggunakan nomor kanonis, tidak dinomori ulang.</p></div><button className="primary-button" onClick={()=>setShowCreate(true)}><Plus size={16}/> Create project</button></div><div className="project-list">{workspace.projects.map(p=><article className="project-row" key={p.id}><div className="project-mini"><Film size={23}/></div><div className="project-row-main"><b>{p.title}</b><small>{p.description}</small><strong>Episode {p.episode} · {p.episodeTitle}</strong></div><span className="status-label">ACTIVE</span><ChevronRight size={17}/></article>)}</div><div className="policy-note"><Lock size={17}/><div><b>Kontinuitas PUTRI TUJUH dimulai dari Episode 2.</b><p>Episode 1 tidak diimpor, tidak dijadikan referensi prompt, dan tidak menjadi bagian dari proyek produksi baru.</p></div></div></section>}
    {page==="library"&&<><div className="library-toolbar"><div className="search-field"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Cari karakter, kostum, atau referensi..."/></div><span className="muted-tag">MASTER SHEET REV. 02</span></div><div className="asset-grid">{filteredAssets.map(a=><article className="asset-card" key={a.id}><div className="asset-card-top"><div className="asset-avatar"><Library size={22}/></div><span className="locked-tag"><Lock size={12}/> LOCKED</span></div><h3>{a.name}</h3><small>{a.role}</small><div className="costume-label">COSTUME / VISUAL</div><b className="costume-text">{a.costume}</b><p>{a.note}</p><div className="asset-footer"><span>Master reference</span><span><Check size={13}/> Identity protected</span></div></article>)}</div><div className="policy-note"><CircleAlert size={17}/><div><b>Referensi awal perlu dicocokkan dengan berkas Master Character Sheet Revisi 02.</b><p>Identitas visual tidak boleh diganti. Gambar master final dapat ditautkan saat aset sumber dimasukkan.</p></div></div></>}
    {page==="story"&&<><div className="episode-banner"><div><span className="status-pill"><span/> OFFICIAL PRODUCTION BASELINE</span><h2>Episode 2 — Pinangan dari Negeri Seberang</h2><p>Episode produksi pertama untuk kontinuitas baru PUTRI TUJUH.</p></div><div className="episode-number">02</div></div><div className="stats-grid compact-stats"><article className="stat-card"><span>Format visual</span><strong>16:9</strong><small>Cinematic photorealistic</small></article><article className="stat-card"><span>Target klip</span><strong>20</strong><small>10 detik per klip</small></article><article className="stat-card"><span>Total durasi</span><strong>03:20</strong><small>200 detik</small></article><article className="stat-card"><span>Flow model</span><strong>Omni 1.1</strong><small>Preferensi biaya produksi</small></article></div><section className="panel storyline-panel"><div className="panel-heading"><div><h3>Storyline & storyboard</h3><p>Master Storyline Episode 2 menjadi sumber tunggal urutan cerita.</p></div><span className="todo">SOURCE REQUIRED</span></div><div className="empty-state"><div className="empty-icon"><BookOpen size={25}/></div><b>Struktur episode sudah disiapkan</b><p>Rincian judul dan isi 20 klip akan dimasukkan dari Master Storyline yang telah disepakati. Sistem tidak akan mengarang atau mengubah alur cerita.</p><button className="outline-button" onClick={()=>go("prompts")}>Open Prompt Studio <ChevronRight size={15}/></button></div></section><div className="policy-note"><ShieldCheck size={17}/><div><b>Aturan produksi aktif</b><p>Dialog menggunakan Melayu Pesisir klasik. Narasi tidak dimasukkan ke Google Flow; ambience, efek suara, musik, dan mixing tetap disiapkan pada prompt.</p></div></div></>}
    {page==="prompts"&&<section className="panel"><div className="panel-heading"><div><h3>Prompt Studio · Episode 2</h3><p>Generator prompt mengikuti master reference dan aturan kontinuitas.</p></div><span className="todo">VALIDATION REQUIRED</span></div><div className="prompt-rules">{["Visual prompt lengkap dan photorealistic 16:9","Camera movement dan komposisi shot","Metode Ingredient atau Frame-to-frame disebutkan","Referensi karakter dan kostum harus disetujui","Dialog hanya jika diperlukan · Melayu Pesisir klasik","Sound effects, ambience, musik, mixing, transisi","Tidak menyertakan audio narator pada Google Flow"].map((s,i)=><div key={s}><span>{String(i+1).padStart(2,"0")}</span><p>{s}</p><Check size={16}/></div>)}</div><div className="policy-note"><CircleAlert size={17}/><div><b>Prompt belum dapat dibuat sebelum sumber storyline dan gambar master terpasang.</b><p>Ini mencegah prompt salah karakter, salah kostum, atau menyimpang dari alur resmi.</p></div></div></section>}
    {page==="production"&&<section className="panel module-placeholder"><div className="empty-icon"><Film size={25}/></div><h2>Production Hub</h2><p>Panel antrean render, hasil video, review, dan versi akan diaktifkan setelah koneksi penyimpanan dan provider render disiapkan.</p><span className="muted-tag">PRODUCTION PIPELINE · NOT CONNECTED</span></section>}
    {page==="audio"&&<section className="panel"><div className="panel-heading"><div><h3>Audio production rules</h3><p>Pengelolaan audio terpisah dari generasi visual.</p></div><AudioLines size={20}/></div><div className="prompt-rules">{["Narasi Bahasa Indonesia baku dengan nuansa Melayu Riau · ditambahkan di CapCut","Dialog karakter Bahasa Melayu klasik / Melayu Pesisir","Voice mapping mengikuti Master Character Sheet","Ambience dan efek aksi dapat dimasukkan ke prompt Flow","Musik latar, level mixing, dan transisi diperiksa per klip"].map((s,i)=><div key={s}><span>{String(i+1).padStart(2,"0")}</span><p>{s}</p><Check size={16}/></div>)}</div></section>}
    {page==="settings"&&<section className="panel"><div className="panel-heading"><div><h3>Workspace & backup</h3><p>Versi awal menyimpan data proyek pada browser perangkat ini.</p></div><Settings2 size={20}/></div><div className="settings-row"><div><b>Export workspace JSON</b><small>Unduh proyek dan master asset metadata untuk backup.</small></div><button className="outline-button" onClick={exportData}><FileJson size={15}/> Export JSON</button></div><div className="settings-row"><div><b>Storage status</b><small>{storageStatus}. Data cloud memerlukan Cloudflare Worker dan D1 aktif. Login menggunakan Google melalui Firebase.</small></div><span className="todo">{cloudConnected?"CLOUD SYNC":"LOCAL CACHE"}</span></div><div className="policy-note"><CircleAlert size={17}/><div><b>Catatan keamanan dan persistensi</b><p>Jangan masukkan API key atau kata sandi ke data lokal. Sinkronisasi lintas perangkat memerlukan backend dan autentikasi.</p></div></div></section>}
    <footer className="app-footer"><span>LEHAN STUDIO V2.0 · FOUNDATION BUILD</span><span>Mobile-first film production workspace</span></footer>
   </section>
  </main>
  {showCreate&&<div className="modal-backdrop" onClick={()=>setShowCreate(false)}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><div><h2>Create film project</h2><p>Proyek baru dimulai dengan Episode 2 sebagai baseline.</p></div><button className="icon-button" onClick={()=>setShowCreate(false)}><X size={19}/></button></div><label>Project title<input value={newTitle} onChange={e=>setNewTitle(e.target.value)}/></label><label>Project description<input value={newDescription} onChange={e=>setNewDescription(e.target.value)}/></label><div className="modal-policy"><Lock size={15}/> Episode 1 tidak akan dibuat atau diimpor. Episode 2 tetap bernomor Episode 2.</div><div className="modal-actions"><button className="outline-button" onClick={()=>setShowCreate(false)}>Cancel</button><button className="primary-button" onClick={createProject}>Create project</button></div></div></div>}
  {toast&&<div className="toast"><Check size={16}/>{toast}</div>}
 </div>;
}
