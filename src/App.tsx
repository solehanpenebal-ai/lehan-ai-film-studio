import { useState } from "react";
import {
  AudioLines, BookOpen, Boxes, Clapperboard, CloudUpload, Film,
  FolderKanban, Gauge, Library, Menu, Plus, Search, Settings2,
  ShieldCheck, Sparkles, WandSparkles, X
} from "lucide-react";

type ModuleKey = "overview" | "projects" | "library" | "story" | "prompts" | "production" | "audio" | "settings";

const navItems: { id: ModuleKey; label: string; icon: typeof Gauge; group: string }[] = [
  { id: "overview", label: "Dashboard", icon: Gauge, group: "WORKSPACE" },
  { id: "projects", label: "Projects & Episodes", icon: FolderKanban, group: "WORKSPACE" },
  { id: "library", label: "Master Library", icon: Library, group: "PRODUCTION" },
  { id: "story", label: "Story & Storyboard", icon: Clapperboard, group: "PRODUCTION" },
  { id: "prompts", label: "Prompt Studio", icon: WandSparkles, group: "PRODUCTION" },
  { id: "production", label: "Production Hub", icon: Film, group: "PRODUCTION" },
  { id: "audio", label: "Audio Studio", icon: AudioLines, group: "PRODUCTION" },
  { id: "settings", label: "Settings", icon: Settings2, group: "SYSTEM" }
];

const moduleCopy: Record<ModuleKey, { title: string; subtitle: string }> = {
  overview: { title: "Production overview", subtitle: "Pantau proyek, kesiapan produksi, dan pekerjaan terbaru." },
  projects: { title: "Projects & Episodes", subtitle: "Kelola film, season, episode, dan status pengerjaan." },
  library: { title: "Master Library", subtitle: "Pusat referensi karakter, kostum, lokasi, properti, dan suara." },
  story: { title: "Story & Storyboard", subtitle: "Susun storyline, scene, shot, dan urutan klip." },
  prompts: { title: "Prompt Studio", subtitle: "Bangun prompt produksi dengan validasi terhadap Master Bible." },
  production: { title: "Production Hub", subtitle: "Kelola render, hasil video, versi, dan status review." },
  audio: { title: "Audio Studio", subtitle: "Kelola dialog, narasi terpisah, ambience, musik, dan sound effects." },
  settings: { title: "Workspace settings", subtitle: "Konfigurasi workspace, integrasi, backup, dan akses." }
};

function App() {
  const [active, setActive] = useState<ModuleKey>("overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const current = moduleCopy[active];

  const selectModule = (id: ModuleKey) => {
    setActive(id);
    setMenuOpen(false);
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><Film size={21} /></div>
          <div><strong>LEHAN<span> STUDIO</span></strong><small>AI FILM PRODUCTION</small></div>
          <button className="icon-button mobile-close" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={19}/></button>
        </div>
        <div className="workspace-switch"><div className="workspace-avatar">LS</div><div><b>Lehan Workspace</b><small>Personal studio</small></div><span className="chevron">⌄</span></div>
        <nav>
          {(["WORKSPACE", "PRODUCTION", "SYSTEM"] as const).map(group => (
            <div className="nav-group" key={group}>
              <p className="nav-label">{group}</p>
              {navItems.filter(item => item.group === group).map(item => {
                const Icon = item.icon;
                return <button key={item.id} className={`nav-item ${active === item.id ? "active" : ""}`} onClick={() => selectModule(item.id)}><Icon size={18}/><span>{item.label}</span></button>;
              })}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom"><div className="storage-label"><span>Workspace storage</span><b>Setup pending</b></div><div className="storage-track"><i/></div><small>Connect storage to enable asset uploads.</small></div>
      </aside>

      {menuOpen && <button className="scrim" onClick={() => setMenuOpen(false)} aria-label="Close navigation"/>}

      <main className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={21}/></button>
          <div className="breadcrumbs">Workspace <span>/</span> <b>{current.title}</b></div>
          <div className="top-actions"><button className="search-button"><Search size={17}/><span>Search workspace</span><kbd>⌘ K</kbd></button><div className="avatar">LP</div></div>
        </header>

        <section className="page-content">
          <div className="page-heading"><div><div className="eyebrow"><Sparkles size={14}/> AI FILM PRODUCTION WORKSPACE</div><h1>{current.title}</h1><p>{current.subtitle}</p></div><button className="primary-button" onClick={() => selectModule("projects")}><Plus size={17}/> New project</button></div>

          {active === "overview" ? <>
            <div className="welcome-banner"><div className="welcome-copy"><span className="status-pill"><span/> FOUNDATION V2</span><h2>Your film production,<br/>organized in one studio.</h2><p>Bangun cerita, jaga konsistensi aset, siapkan prompt, dan kelola produksi dalam satu workspace.</p><button className="banner-button" onClick={() => selectModule("projects")}>Explore workspace <span>→</span></button></div><div className="banner-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="art-core"><Clapperboard size={48}/></div><div className="art-chip chip-a"><Sparkles size={15}/></div><div className="art-chip chip-b"><Film size={16}/></div><div className="art-chip chip-c"><AudioLines size={16}/></div></div></div>

            <div className="section-title"><div><h3>Workspace at a glance</h3><p>Ringkasan kondisi workspace saat ini</p></div><span className="muted-tag">INITIAL SETUP</span></div>
            <div className="stats-grid">
              <article className="stat-card"><div className="stat-icon purple"><FolderKanban size={19}/></div><span>Projects</span><strong>0</strong><small>Belum ada proyek di workspace</small></article>
              <article className="stat-card"><div className="stat-icon blue"><Boxes size={19}/></div><span>Master assets</span><strong>0</strong><small>Library belum dihubungkan</small></article>
              <article className="stat-card"><div className="stat-icon amber"><Clapperboard size={19}/></div><span>Storyboard clips</span><strong>0</strong><small>Belum ada klip terdaftar</small></article>
              <article className="stat-card"><div className="stat-icon green"><ShieldCheck size={19}/></div><span>Validation</span><strong>—</strong><small>Menunggu data produksi</small></article>
            </div>

            <div className="content-grid">
              <section className="panel project-panel"><div className="panel-heading"><div><h3>Recent projects</h3><p>Proyek film dalam workspace</p></div><button className="text-button" onClick={() => selectModule("projects")}>View all <span>→</span></button></div><div className="empty-state"><div className="empty-icon"><BookOpen size={25}/></div><b>No projects yet</b><p>Mulai dengan membuat proyek film pertama Anda.</p><button className="outline-button" onClick={() => selectModule("projects")}><Plus size={16}/> Create first project</button></div></section>
              <section className="panel setup-panel"><div className="panel-heading"><div><h3>Studio setup</h3><p>Persiapan sebelum produksi</p></div><span className="setup-count">0/4</span></div><div className="setup-list"><div><span className="setup-number">01</span><span><b>Project workspace</b><small>Create your first film project</small></span><span className="todo">TODO</span></div><div><span className="setup-number">02</span><span><b>Master library</b><small>Prepare characters and assets</small></span><span className="todo">TODO</span></div><div><span className="setup-number">03</span><span><b>AI integrations</b><small>Configure generation providers</small></span><span className="todo">TODO</span></div><div><span className="setup-number">04</span><span><b>Backup & storage</b><small>Connect persistent storage</small></span><span className="todo">TODO</span></div></div></section>
            </div>
          </> : <section className="panel module-placeholder"><div className="empty-icon"><Clapperboard size={25}/></div><h2>{current.title}</h2><p>Modul ini sudah disiapkan dalam navigasi V2. Implementasi data dan workflow akan dibangun bertahap setelah skema inti tervalidasi.</p><button className="outline-button" onClick={() => selectModule("overview")}>Back to dashboard</button></section>}

          <footer className="app-footer"><span>LEHAN STUDIO V2.0 · FOUNDATION BUILD</span><span>Designed for focused film production</span></footer>
        </section>
      </main>
    </div>
  );
}

export default App;