import { useState, useEffect, useRef, useCallback } from "react";

// ══════════════════════════════════════════════════
// GLOBAL STYLES
// ══════════════════════════════════════════════════
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,600;0,9..144,700;0,9..144,800;1,9..144,600;1,9..144,700;1,9..144,800&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=DM+Serif+Display:ital@0;1&display=swap');
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
    :root{
      --blue:#2563EB;--blue-light:#3B82F6;--blue-dark:#1D4ED8;
      --cyan:#06B6D4;--cyan-light:#22D3EE;
      --bg:#F8FAFC;--white:#fff;
      --ink:#0F172A;--ink2:#334155;--ink3:#64748B;--ink4:#94A3B8;
      --border:#E2E8F0;--border2:#CBD5E1;
      --success:#10B981;--warn:#F59E0B;--danger:#EF4444;
      --nav-h:64px;
      --radius:12px;--radius-lg:16px;--radius-xl:20px;--radius-2xl:28px;
      --shadow-sm:0 1px 3px rgba(15,23,42,.06),0 1px 2px rgba(15,23,42,.04);
      --shadow:0 4px 16px rgba(15,23,42,.08),0 1px 4px rgba(15,23,42,.04);
      --shadow-md:0 8px 24px rgba(15,23,42,.10),0 2px 8px rgba(15,23,42,.06);
      --shadow-lg:0 20px 40px rgba(15,23,42,.12),0 4px 12px rgba(15,23,42,.06);
      --shadow-xl:0 32px 64px rgba(15,23,42,.16),0 8px 20px rgba(15,23,42,.08);
      --glow-blue:rgba(37,99,235,0.4);
      --glow-cyan:rgba(6,182,212,0.3);
    }
    html{scroll-behavior:smooth}
    html,body{overscroll-behavior-y:none}
    body{
      font-family:'Plus Jakarta Sans',sans-serif;
      background:var(--bg);color:var(--ink);
      font-size:14px;line-height:1.6;
      min-height:100vh;overflow-x:hidden;
      transition:background .4s ease,color .3s ease;
    }
    body.dark{
      --bg:#080d1a;--white:#0f1729;
      --ink:#f0f4ff;--ink2:#c8d3e8;--ink3:#7e8fa8;--ink4:#4a5568;
      --border:rgba(255,255,255,0.08);--border2:rgba(255,255,255,0.12);
      --shadow-sm:0 2px 8px rgba(0,0,0,0.4);
      --shadow:0 8px 32px rgba(0,0,0,0.5);
      --shadow-md:0 12px 40px rgba(0,0,0,0.55);
      --shadow-lg:0 24px 60px rgba(0,0,0,0.7);
      --shadow-xl:0 40px 80px rgba(0,0,0,0.8);
      background:#080d1a;color:#f0f4ff;
    }
    a{text-decoration:none;color:inherit;cursor:pointer}
    button{font-family:'Plus Jakarta Sans',sans-serif;cursor:pointer;border:none;outline:none}
    input,textarea,select{font-family:'Plus Jakarta Sans',sans-serif;outline:none}
    ::-webkit-scrollbar{width:5px;height:5px}
    ::-webkit-scrollbar-track{background:transparent}
    ::-webkit-scrollbar-thumb{background:var(--border2);border-radius:99px}

    /* Dark ambient orbs */
    .dark .app-shell::before{
      content:'';position:fixed;top:-20%;left:-10%;
      width:60vw;height:60vw;
      background:radial-gradient(circle,rgba(37,99,235,0.12) 0%,transparent 70%);
      border-radius:50%;pointer-events:none;z-index:0;
      animation:orbFloat1 18s ease-in-out infinite;
    }
    .dark .app-shell::after{
      content:'';position:fixed;bottom:-20%;right:-10%;
      width:50vw;height:50vw;
      background:radial-gradient(circle,rgba(6,182,212,0.09) 0%,transparent 70%);
      border-radius:50%;pointer-events:none;z-index:0;
      animation:orbFloat2 22s ease-in-out infinite;
    }
    @keyframes orbFloat1{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(5%,8%) scale(1.1)}}
    @keyframes orbFloat2{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(-6%,-5%) scale(1.08)}}
    .app-shell{display:flex;flex-direction:column;min-height:100vh;position:relative}

    /* Nav */
    nav{position:sticky;top:0;z-index:100;height:var(--nav-h);display:flex;align-items:center;padding:0 1.75rem;gap:1rem;background:rgba(248,250,252,0.88);backdrop-filter:blur(20px) saturate(180%);border-bottom:1px solid rgba(226,232,240,0.6);transition:box-shadow .3s,border-color .3s;}
    .dark nav{background:rgba(8,13,26,0.78)!important;backdrop-filter:blur(24px) saturate(180%)!important;border-bottom:1px solid rgba(255,255,255,0.06)!important;box-shadow:0 1px 0 rgba(255,255,255,.04),0 8px 32px rgba(0,0,0,0.3);}
    nav.scrolled{box-shadow:var(--shadow-md)}
    .logo{font-family:'Fraunces',serif;font-size:22px;font-weight:800;color:var(--blue);margin-right:.75rem;white-space:nowrap;cursor:pointer;letter-spacing:-0.03em;}
    .logo span{color:var(--cyan);font-style:italic}
    .nav-links{display:flex;gap:2px;flex:1}
    .nl{padding:6px 13px;border-radius:9px;cursor:pointer;font-size:13px;font-weight:500;color:var(--ink3);transition:all .2s cubic-bezier(.22,1,.36,1);white-space:nowrap;}
    .nl:hover{background:#EFF6FF;color:var(--blue)}
    .nl.active{background:#EFF6FF;color:var(--blue);font-weight:600}
    .dark .nl:hover{background:rgba(37,99,235,0.12);color:#93c5fd}
    .dark .nl.active{background:rgba(37,99,235,0.14);color:#93c5fd;box-shadow:0 0 12px rgba(37,99,235,0.2)}
    .nav-right{display:flex;align-items:center;gap:10px;margin-left:auto;position:relative}
    .notif-btn{width:36px;height:36px;border-radius:50%;background:transparent;border:1px solid var(--border);display:flex;align-items:center;justify-content:center;cursor:pointer;position:relative;transition:all .18s;color:var(--ink3);}
    .notif-btn:hover{background:var(--bg);color:var(--ink2)}
    .notif-dot{position:absolute;top:5px;right:5px;width:8px;height:8px;border-radius:50%;background:var(--danger);border:2px solid white;}
    .dark .notif-dot{border-color:#080d1a}
    .avatar-btn{width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,var(--blue),var(--cyan));display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;color:#fff;cursor:pointer;border:2px solid transparent;transition:all .25s;letter-spacing:0.02em;}
    .avatar-btn:hover{border-color:var(--blue);box-shadow:0 0 0 3px rgba(37,99,235,0.2)}
    .dark .avatar-btn{box-shadow:0 0 0 2px rgba(37,99,235,0.3),0 0 16px rgba(37,99,235,0.3)}

    /* Profile dropdown */
    .profile-dropdown{position:absolute;top:calc(100% + 10px);right:0;width:252px;background:#0d0d17;border:1px solid rgba(255,255,255,.1);border-radius:var(--radius-xl);padding:6px;box-shadow:0 24px 48px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.04);z-index:201;opacity:0;transform:translateY(-10px) scale(.96);transition:all .22s cubic-bezier(.34,1.56,.64,1);pointer-events:none;}
    .profile-dropdown.open{opacity:1;transform:translateY(0) scale(1);pointer-events:all}
    .pd-user{padding:12px 14px 14px;border-bottom:1px solid rgba(255,255,255,.08);margin-bottom:4px;display:flex;align-items:center;gap:10px;}
    .pd-avatar{width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,#e11d48,#f97316);display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0;font-weight:700;color:#fff;}
    .pd-name{font-size:13px;font-weight:700;color:#fff;letter-spacing:-0.01em}
    .pd-email{font-size:11px;color:rgba(255,255,255,.4);margin-top:1px}
    .pd-item{display:flex;align-items:center;gap:10px;padding:9px 13px;border-radius:9px;font-size:13px;color:rgba(255,255,255,.65);cursor:pointer;transition:background .15s;}
    .pd-item:hover{background:rgba(255,255,255,.08);color:#fff}
    .pd-item svg{width:15px;height:15px;opacity:.7;flex-shrink:0}
    .pd-item:hover svg{opacity:1}
    .pd-divider{height:1px;background:rgba(255,255,255,.07);margin:4px 0}
    .pd-signout{color:#f87171!important}
    .pd-signout:hover{background:rgba(239,68,68,.1)!important;color:#fca5a5!important}
    .pd-theme-row{margin-left:auto;display:flex;align-items:center;gap:6px}
    .pd-theme-toggle{width:38px;height:21px;border-radius:99px;background:rgba(255,255,255,.15);border:1px solid rgba(255,255,255,.2);position:relative;transition:background .25s;flex-shrink:0;pointer-events:none;}
    .pd-theme-toggle.on{background:rgba(37,99,235,.8);border-color:rgba(37,99,235,.6)}
    .pd-theme-knob{position:absolute;top:2px;left:2px;width:15px;height:15px;border-radius:50%;background:#fff;transition:transform .25s cubic-bezier(.34,1.56,.64,1);box-shadow:0 1px 3px rgba(0,0,0,.3);}
    .pd-theme-toggle.on .pd-theme-knob{transform:translateX(17px)}

    /* Toast */
    .toast{position:fixed;bottom:2rem;left:50%;transform:translateX(-50%) translateY(20px);background:#0f172a;color:#fff;padding:11px 22px;border-radius:10px;font-size:13px;font-weight:500;opacity:0;transition:all .3s cubic-bezier(.34,1.56,.64,1);z-index:999;pointer-events:none;box-shadow:0 8px 24px rgba(0,0,0,.25);border:1px solid rgba(255,255,255,.08);white-space:nowrap;}
    .toast.show{opacity:1;transform:translateX(-50%) translateY(0)}

    /* Page transitions */
    .page{display:none}
    .page.active{display:block;animation:pageReveal .5s cubic-bezier(.16,1,.3,1) both}
    @keyframes pageReveal{from{opacity:0;transform:translateY(16px);filter:blur(4px)}to{opacity:1;transform:translateY(0);filter:blur(0)}}

    /* Section tag */
    .section-tag{display:inline-block;font-size:11px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:var(--blue);background:#EFF6FF;padding:4px 12px;border-radius:99px;margin-bottom:.75rem;}
    .dark .section-tag{background:rgba(37,99,235,.15);color:#93c5fd}
    .section-title{font-family:'DM Serif Display','Fraunces',serif;font-size:clamp(28px,3.8vw,46px);font-weight:400;color:var(--ink);margin-bottom:.75rem;letter-spacing:-0.025em;line-height:1.12;}
    .dark .section-title{color:#f0f4ff}
    .section-sub{color:var(--ink3);font-size:15px;max-width:520px;line-height:1.8}

    /* Filter pill */
    .filter-pill{padding:7px 16px;border-radius:99px;font-size:12px;font-weight:600;white-space:nowrap;cursor:pointer;background:var(--bg);border:1px solid var(--border);color:var(--ink3);transition:all .18s;}
    .filter-pill:hover,.filter-pill.active{background:var(--blue);border-color:var(--blue);color:#fff;}
    .dark .filter-pill{background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.1);color:var(--ink3)}
    .dark .filter-pill:hover,.dark .filter-pill.active{background:var(--blue);border-color:var(--blue);color:#fff}

    /* Match card */
    .match-card{background:#fff;border:1px solid var(--border);border-radius:var(--radius-xl);overflow:hidden;transition:transform .55s cubic-bezier(.34,1.56,.64,1),box-shadow .55s cubic-bezier(.16,1,.3,1),border-color .3s ease;box-shadow:0 2px 8px rgba(15,23,42,.04);}
    .match-card:hover{transform:translateY(-6px);box-shadow:0 28px 52px rgba(15,23,42,.12),0 4px 16px rgba(37,99,235,.09);border-color:rgba(37,99,235,.16);}
    .dark .match-card{background:rgba(15,23,42,0.8)!important;border-color:rgba(255,255,255,0.07)!important;backdrop-filter:blur(16px);}
    .dark .match-card:hover{border-color:rgba(96,165,250,.2)!important;box-shadow:0 28px 56px rgba(0,0,0,.5),0 4px 16px rgba(37,99,235,.15)!important;}
    .card-photo{height:188px;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:50px;position:relative}
    .card-photo img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .5s ease}
    .match-card:hover .card-photo img{transform:scale(1.05)}
    .match-pct{position:absolute;top:12px;left:12px;background:linear-gradient(135deg,var(--blue),var(--cyan));color:#fff;font-size:11px;font-weight:700;padding:3px 10px;border-radius:99px;box-shadow:0 2px 8px rgba(37,99,235,.4);}
    .verified-badge{position:absolute;top:12px;right:12px;background:rgba(16,185,129,.15);color:var(--success);font-size:10px;font-weight:700;padding:3px 10px;border-radius:99px;border:1px solid rgba(16,185,129,.3);backdrop-filter:blur(4px);}
    .card-body{padding:1.1rem 1.25rem 1.25rem}
    .card-name-row{display:flex;align-items:center;gap:.75rem;margin-bottom:.75rem}
    .card-avatar{width:38px;height:38px;border-radius:50%;object-fit:cover;border:2px solid var(--border);flex-shrink:0}
    .card-name{font-size:14px;font-weight:700;color:var(--ink);letter-spacing:-0.01em}
    .dark .card-name{color:#f0f4ff}
    .card-dest{font-size:12px;color:var(--ink3)}
    .card-dest span{color:var(--blue);font-weight:600}
    .dark .card-dest span{color:#60a5fa}
    .card-meta{display:flex;gap:1rem;margin-bottom:.75rem}
    .meta-item{display:flex;flex-direction:column;font-size:11px;color:var(--ink4)}
    .meta-item strong{font-size:13px;color:var(--ink2);font-weight:600}
    .card-tags{display:flex;gap:.4rem;flex-wrap:wrap;margin-bottom:.85rem}
    .ctag{font-size:11px;font-weight:600;padding:3px 9px;border-radius:99px;background:var(--bg);border:1px solid var(--border);color:var(--ink3);}
    .dark .ctag{background:rgba(255,255,255,.07);border-color:rgba(255,255,255,.1);color:var(--ink3)}
    .card-btns{display:flex;gap:.5rem}
    .btn-view{flex:1;padding:9px 0;border-radius:9px;font-size:12px;font-weight:600;background:var(--bg);border:1px solid var(--border);color:var(--ink2);cursor:pointer;transition:all .18s;}
    .btn-view:hover{border-color:var(--blue-light);color:var(--blue);background:#EFF6FF}
    .dark .btn-view{background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.1);color:var(--ink2)}
    .btn-connect{flex:1;padding:9px 0;border-radius:9px;font-size:12px;font-weight:700;background:linear-gradient(135deg,var(--blue),var(--cyan));color:#fff;border:none;cursor:pointer;transition:all .18s;box-shadow:0 2px 8px rgba(37,99,235,.35);}
    .btn-connect:hover{transform:translateY(-1px);box-shadow:0 6px 16px rgba(37,99,235,.5)}

    /* Hero */
    .hero{min-height:90vh;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;background:linear-gradient(135deg,#04081a 0%,#081529 40%,#060e22 70%,#030811 100%);}
    .hero-mesh{position:absolute;inset:0;background:radial-gradient(ellipse 80% 70% at 50% 30%,rgba(37,99,235,.25) 0%,transparent 60%),radial-gradient(ellipse 50% 40% at 80% 70%,rgba(6,182,212,.15) 0%,transparent 55%),radial-gradient(ellipse 40% 40% at 15% 60%,rgba(99,102,241,.12) 0%,transparent 55%);pointer-events:none;}
    .hero-grid{position:absolute;inset:0;background-image:linear-gradient(rgba(37,99,235,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(37,99,235,.04) 1px,transparent 1px);background-size:40px 40px;pointer-events:none;mask-image:radial-gradient(ellipse 80% 70% at 50% 30%,black 30%,transparent 100%);}
    .hero-stars{position:absolute;inset:0;pointer-events:none}
    .hero-star{position:absolute;border-radius:50%;background:rgba(255,255,255,.7);animation:starTwinkle var(--d,3s) ease-in-out infinite var(--delay,0s);}
    @keyframes starTwinkle{0%,100%{opacity:.15;transform:scale(1)}50%{opacity:1;transform:scale(1.4)}}
    .hero-mountains{position:absolute;bottom:0;left:0;width:100%;pointer-events:none}
    .hero-nebula{position:absolute;top:10%;right:-10%;width:50vw;height:50vw;background:radial-gradient(ellipse,rgba(6,182,212,.06) 0%,transparent 65%);pointer-events:none;animation:nebulaPulse 8s ease-in-out infinite;}
    @keyframes nebulaPulse{0%,100%{opacity:.6;transform:scale(1)}50%{opacity:1;transform:scale(1.1)}}
    .hero-vignette{position:absolute;inset:0;background:radial-gradient(ellipse 100% 100% at 50% 50%,transparent 60%,rgba(3,8,17,.6) 100%);pointer-events:none}
    .hero-content{position:relative;z-index:2;text-align:center;padding:2rem;max-width:780px;margin:0 auto;}
    .hero-badge{display:inline-flex;align-items:center;gap:8px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);border-radius:99px;padding:6px 16px;font-size:12px;color:rgba(255,255,255,.7);font-weight:600;margin-bottom:1.5rem;letter-spacing:.04em;backdrop-filter:blur(8px);}
    .hero-badge-dot{width:7px;height:7px;border-radius:50%;background:var(--success);animation:pulse 2s ease-in-out infinite}
    @keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.7;transform:scale(1.2)}}
    .hero h1{font-family:'DM Serif Display','Fraunces',serif;font-size:clamp(32px,5.5vw,64px);font-weight:400;color:#fff;margin-bottom:1.25rem;line-height:1.08;letter-spacing:-0.035em;}
    .hero h1 em{color:#67e8f9;font-style:italic}
    .hero-sub{color:rgba(255,255,255,.55);font-size:17px;margin-bottom:2.25rem;max-width:520px;margin-left:auto;margin-right:auto;line-height:1.7;}
    .hero-btns{display:flex;gap:1rem;justify-content:center;flex-wrap:wrap;margin-bottom:2.5rem}
    .btn-hero{padding:14px 32px;border-radius:11px;font-size:14px;font-weight:700;cursor:pointer;background:linear-gradient(135deg,var(--blue),var(--cyan));color:#fff;border:none;box-shadow:0 4px 20px rgba(37,99,235,.45);transition:transform .4s cubic-bezier(.34,1.56,.64,1),box-shadow .4s cubic-bezier(.16,1,.3,1);position:relative;overflow:hidden;}
    .btn-hero::before{content:'';position:absolute;inset:0;background:linear-gradient(105deg,transparent 40%,rgba(255,255,255,.3) 50%,transparent 60%);transform:translateX(-100%);transition:transform .6s ease;}
    .btn-hero:hover{transform:translateY(-3px);box-shadow:0 12px 32px rgba(37,99,235,.6)}
    .btn-hero:hover::before{transform:translateX(100%)}
    .btn-hero2{padding:14px 32px;border-radius:11px;font-size:14px;font-weight:700;cursor:pointer;background:rgba(255,255,255,.08);color:rgba(255,255,255,.85);border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(8px);transition:all .3s cubic-bezier(.34,1.56,.64,1);}
    .btn-hero2:hover{background:rgba(255,255,255,.15);border-color:rgba(255,255,255,.3);transform:translateY(-2px)}
    .stats-row{display:flex;gap:2.5rem;justify-content:center;flex-wrap:wrap;margin-top:2rem}
    .stat-item{text-align:center}
    .stat-num{font-family:'Fraunces',serif;font-size:32px;font-weight:800;color:#fff;letter-spacing:-0.03em;line-height:1;}
    .stat-lbl{font-size:12px;color:rgba(255,255,255,.45);margin-top:3px;text-transform:uppercase;letter-spacing:.06em}

    /* How it works */
    .section{max-width:1100px;margin:0 auto;padding:5rem 1.5rem}
    .steps{display:grid;grid-template-columns:repeat(3,1fr);gap:1.5rem;margin-top:1rem}
    .step-card{background:var(--white);border:1px solid var(--border);border-radius:var(--radius-xl);padding:2rem 1.75rem;box-shadow:var(--shadow-sm);transition:transform .45s cubic-bezier(.34,1.56,.64,1),box-shadow .4s ease;}
    .step-card:hover{transform:translateY(-6px);box-shadow:var(--shadow-lg)}
    .dark .step-card{background:rgba(15,23,42,.8);border-color:rgba(255,255,255,.07);backdrop-filter:blur(16px)}
    .step-num{width:44px;height:44px;border-radius:12px;background:linear-gradient(135deg,var(--blue),var(--cyan));color:#fff;font-family:'Fraunces',serif;font-size:22px;font-weight:700;display:flex;align-items:center;justify-content:center;margin-bottom:1.25rem;box-shadow:0 4px 12px rgba(37,99,235,.35);}
    .step-card h3{font-size:16px;font-weight:700;color:var(--ink);margin-bottom:.6rem;letter-spacing:-0.01em}
    .dark .step-card h3{color:#f0f4ff}
    .step-card p{font-size:13.5px;color:var(--ink3);line-height:1.7}

    /* Features */
    .features-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:1.25rem}
    .feat{background:var(--white);border:1px solid var(--border);border-radius:var(--radius-xl);padding:1.75rem;box-shadow:var(--shadow-sm);transition:transform .45s cubic-bezier(.34,1.56,.64,1),box-shadow .4s ease;}
    .feat:hover{transform:translateY(-5px);box-shadow:var(--shadow-md)}
    .dark .feat{background:rgba(15,23,42,.8);border-color:rgba(255,255,255,.07);backdrop-filter:blur(16px)}
    .feat-ico{font-size:28px;margin-bottom:1rem;width:50px;height:50px;border-radius:12px;display:flex;align-items:center;justify-content:center}
    .feat-ico.blue{background:rgba(37,99,235,.1)}
    .feat-ico.cyan{background:rgba(6,182,212,.1)}
    .feat-ico.green{background:rgba(16,185,129,.1)}
    .feat h3{font-size:15px;font-weight:700;color:var(--ink);margin-bottom:.5rem;letter-spacing:-0.01em}
    .dark .feat h3{color:#f0f4ff}
    .feat p{font-size:13px;color:var(--ink3);line-height:1.7}

    /* Match preview scroll */
    .match-preview-section{background:#fff;border-top:1px solid var(--border);border-bottom:1px solid var(--border);padding:4rem 0;}
    .dark .match-preview-section{background:rgba(15,23,42,.5);border-color:rgba(255,255,255,.06)}
    .match-preview-inner{max-width:1100px;margin:0 auto;padding:0 1.5rem}
    .match-scroll-wrap{overflow-x:auto;margin-top:1.75rem;padding-bottom:1rem;cursor:grab}
    .match-scroll-wrap:active{cursor:grabbing}
    .match-scroll-row{display:flex;gap:1rem;width:max-content;padding:4px}
    .mpc{width:220px;flex-shrink:0;background:#fff;border:1px solid var(--border);border-radius:20px;overflow:hidden;box-shadow:0 2px 8px rgba(15,23,42,.04);transition:transform .35s cubic-bezier(.34,1.56,.64,1),box-shadow .35s ease;}
    .dark .mpc{background:rgba(15,23,42,.8);border-color:rgba(255,255,255,.07)}
    .mpc:hover{transform:translateY(-6px);box-shadow:0 20px 40px rgba(15,23,42,.12)}
    .mpc-photo{height:150px;overflow:hidden;position:relative;font-size:40px;display:flex;align-items:center;justify-content:center}
    .mpc-photo img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .5s ease}
    .mpc:hover .mpc-photo img{transform:scale(1.06)}
    .mpc-pct{position:absolute;top:8px;left:8px;background:linear-gradient(135deg,var(--blue),var(--cyan));color:#fff;font-size:10px;font-weight:700;padding:2px 8px;border-radius:99px}
    .mpc-body{padding:.9rem}
    .mpc-name{font-size:13px;font-weight:700;color:var(--ink);margin-bottom:3px;letter-spacing:-.01em}
    .dark .mpc-name{color:#f0f4ff}
    .mpc-dest{font-size:11px;color:var(--blue);font-weight:600;margin-bottom:.5rem}
    .dark .mpc-dest{color:#60a5fa}
    .mpc-tags{display:flex;gap:3px;flex-wrap:wrap}
    .mpc-tag{font-size:10px;font-weight:600;padding:2px 7px;border-radius:99px;background:var(--bg);border:1px solid var(--border);color:var(--ink3)}
    .dark .mpc-tag{background:rgba(255,255,255,.07);border-color:rgba(255,255,255,.1)}

    /* Destinations marquee */
    .destinations-section{padding:4rem 0;background:linear-gradient(180deg,var(--bg) 0%,var(--bg) 100%);overflow:hidden}
    .dest-head{text-align:center;margin-bottom:2.5rem;padding:0 1.5rem}
    .marquee-outer{position:relative;overflow:hidden}
    .marquee-track{overflow:hidden}
    .marquee-row{display:flex;gap:1rem;width:max-content;animation:marqueeScroll 40s linear infinite}
    .marquee-row:hover{animation-play-state:paused}
    @keyframes marqueeScroll{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}
    .marquee-fade-left,.marquee-fade-right{position:absolute;top:0;bottom:0;width:120px;z-index:1;pointer-events:none}
    .marquee-fade-left{left:0;background:linear-gradient(to right,var(--bg) 0%,transparent 100%)}
    .marquee-fade-right{right:0;background:linear-gradient(to left,var(--bg) 0%,transparent 100%)}
    .dark .marquee-fade-left{background:linear-gradient(to right,#080d1a 0%,transparent 100%)}
    .dark .marquee-fade-right{background:linear-gradient(to left,#080d1a 0%,transparent 100%)}
    .dest-card{position:relative;width:220px;height:295px;border-radius:22px;overflow:hidden;flex-shrink:0;cursor:pointer;box-shadow:0 8px 32px rgba(0,0,0,.32);transition:transform .45s cubic-bezier(.34,1.56,.64,1),box-shadow .4s ease;}
    .dest-card:hover{transform:translateY(-10px) scale(1.04);box-shadow:0 32px 60px rgba(0,0,0,.52)}
    .dest-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .6s ease;display:block}
    .dest-card:hover .dest-img{transform:scale(1.08)}
    .dest-overlay{position:absolute;inset:0;background:linear-gradient(to top,rgba(4,8,18,.9) 0%,rgba(4,8,18,.2) 50%,transparent 100%);z-index:1}
    .dest-info{position:absolute;bottom:0;left:0;right:0;padding:1.25rem 1.1rem;z-index:2;display:flex;flex-direction:column;gap:3px}
    .dest-flag{font-size:22px;line-height:1;margin-bottom:7px;display:block}
    .dest-name{font-family:'Fraunces',serif;font-size:23px;font-weight:700;color:#fff;line-height:1.1;letter-spacing:-0.025em;text-shadow:0 2px 8px rgba(0,0,0,.5)}
    .dest-country{font-size:10px;color:rgba(255,255,255,.6);font-weight:600;letter-spacing:.08em;text-transform:uppercase;margin-top:2px}

    /* CTA Band */
    .cta-band{background:linear-gradient(135deg,#08112a 0%,#112244 50%,#081929 100%);padding:6rem 2rem;text-align:center;position:relative;overflow:hidden;}
    .cta-band::before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse 60% 80% at 50% 50%,rgba(37,99,235,.28) 0%,transparent 60%);pointer-events:none;}
    .cta-band h2{font-family:'DM Serif Display','Fraunces',serif;font-size:clamp(28px,4.5vw,52px);font-weight:400;color:#fff;margin-bottom:1rem;position:relative;z-index:1;letter-spacing:-0.03em;line-height:1.1;}
    .cta-band h2 em{color:#67e8f9;font-style:italic}
    .cta-band p{color:rgba(255,255,255,.58);font-size:15px;margin-bottom:2.25rem;position:relative;z-index:1}
    .btn-white{padding:14px 36px;border-radius:11px;font-size:14px;font-weight:700;cursor:pointer;background:#fff;color:var(--blue);border:none;box-shadow:0 4px 20px rgba(0,0,0,.2);transition:transform .4s cubic-bezier(.34,1.56,.64,1),box-shadow .4s cubic-bezier(.16,1,.3,1);position:relative;z-index:1;overflow:hidden;}
    .btn-white:hover{transform:translateY(-3px);box-shadow:0 12px 32px rgba(0,0,0,.38)}

    /* Footer */
    footer{background:#050c1e;padding:3.5rem 1.5rem 1.75rem;position:relative;z-index:1}
    .dark footer{background:#040812!important;border-top:1px solid rgba(255,255,255,.05)}
    .footer-inner{max-width:1100px;margin:0 auto}
    .footer-grid{display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:2rem;margin-bottom:2.75rem}
    .footer-brand p{color:rgba(255,255,255,.38);font-size:13px;margin-top:.75rem;line-height:1.65}
    .social-links{display:flex;gap:.5rem;margin-top:1.1rem}
    .soc{width:35px;height:35px;border-radius:9px;background:rgba(255,255,255,.06);display:flex;align-items:center;justify-content:center;font-size:13px;color:rgba(255,255,255,.45);cursor:pointer;transition:all .18s;border:1px solid rgba(255,255,255,.08);}
    .soc:hover{background:rgba(255,255,255,.14);color:#fff;border-color:rgba(255,255,255,.18)}
    .footer-col h4{font-size:11px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:rgba(255,255,255,.4);margin-bottom:1.1rem}
    .footer-col a{display:block;font-size:13px;color:rgba(255,255,255,.38);margin-bottom:.65rem;transition:color .15s;cursor:pointer}
    .footer-col a:hover{color:#93c5fd}
    .footer-bottom{border-top:1px solid rgba(255,255,255,.07);padding-top:1.5rem;display:flex;justify-content:space-between;align-items:center;font-size:12px;color:rgba(255,255,255,.28)}

    /* Explore page */
    .explore-header{padding:2rem 1.5rem 1.25rem;background:#fff;border-bottom:1px solid var(--border);}
    .dark .explore-header{background:rgba(15,23,42,.6);border-color:rgba(255,255,255,.07)}
    .explore-header h2{font-family:'Fraunces',serif;font-size:28px;font-weight:700;color:var(--ink);letter-spacing:-0.02em}
    .dark .explore-header h2{color:#f0f4ff}
    .explore-header p{font-size:13px;color:var(--ink3);margin-top:.3rem}
    .explore-filters{display:flex;gap:.5rem;padding:1rem 1.5rem;overflow-x:auto;border-bottom:1px solid var(--border);background:#fff;}
    .dark .explore-filters{background:rgba(15,23,42,.6);border-color:rgba(255,255,255,.07)}
    .explore-search-bar{padding:1rem 1.5rem;background:#fff;border-bottom:1px solid var(--border);display:flex;gap:.75rem;align-items:center;}
    .dark .explore-search-bar{background:rgba(15,23,42,.6);border-color:rgba(255,255,255,.07)}
    .explore-search-input{flex:1;padding:9px 14px;border:1px solid var(--border);border-radius:9px;font-size:13px;background:var(--bg);transition:all .2s;color:var(--ink);}
    .explore-search-input:focus{border-color:var(--blue);background:#fff;box-shadow:0 0 0 3px rgba(37,99,235,.08)}
    .dark .explore-search-input{background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.1);color:#f0f4ff}
    .explore-sort{padding:9px 14px;border:1px solid var(--border);border-radius:9px;font-size:13px;background:var(--bg);color:var(--ink3);cursor:pointer;transition:all .2s;}
    .dark .explore-sort{background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.1);color:var(--ink3)}
    .cards-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:1.25rem;padding:1.5rem}

    /* My Trips page */
    .trips-page{padding:1.5rem;max-width:900px;margin:0 auto}
    .trips-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:1.5rem;}
    .trips-header h2{font-family:'Fraunces',serif;font-size:26px;font-weight:700;color:var(--ink);letter-spacing:-0.02em}
    .dark .trips-header h2{color:#f0f4ff}
    .trips-header p{font-size:13px;color:var(--ink3);margin-top:.2rem}
    .btn-add{padding:10px 20px;border-radius:9px;font-size:13px;font-weight:700;background:linear-gradient(135deg,var(--blue),var(--blue-light));color:#fff;border:none;cursor:pointer;transition:all .2s;box-shadow:0 2px 10px rgba(37,99,235,.3);white-space:nowrap;}
    .btn-add:hover{transform:translateY(-1px);box-shadow:0 6px 18px rgba(37,99,235,.45)}
    .trips-tabs{display:flex;gap:2px;margin-bottom:1.25rem}
    .trip-tab{padding:7px 16px;border-radius:8px;cursor:pointer;font-size:13px;font-weight:500;color:var(--ink3);transition:all .18s;}
    .trip-tab:hover{background:#EFF6FF;color:var(--blue)}
    .trip-tab.active{background:#EFF6FF;color:var(--blue);font-weight:600}
    .dark .trip-tab.active{background:rgba(37,99,235,.14);color:#93c5fd}
    .trips-list{display:flex;flex-direction:column;gap:1rem}
    .trip-card{background:#fff;border:1px solid var(--border);border-radius:var(--radius-xl);overflow:hidden;transition:box-shadow .25s,border-color .25s;box-shadow:0 2px 8px rgba(15,23,42,.04);}
    .trip-card:hover{box-shadow:var(--shadow-md);border-color:rgba(37,99,235,.15)}
    .dark .trip-card{background:rgba(15,23,42,.8);border-color:rgba(255,255,255,.07);backdrop-filter:blur(16px)}
    .trip-banner{height:110px;display:flex;align-items:flex-end;padding:1rem 1.25rem;position:relative;overflow:hidden;}
    .trip-banner-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:brightness(.65)}
    .tb1{background:linear-gradient(135deg,#1e3a5f,#2563eb)}
    .tb2{background:linear-gradient(135deg,#065f46,#059669)}
    .tb3{background:linear-gradient(135deg,#4c1d95,#7c3aed)}
    .tb4{background:linear-gradient(135deg,#92400e,#d97706)}
    .trip-status{position:absolute;top:12px;right:12px;font-size:10px;font-weight:700;padding:3px 10px;border-radius:99px;backdrop-filter:blur(8px);z-index:1;}
    .ts-planning{background:rgba(245,158,11,.25);color:#fde68a;border:1px solid rgba(245,158,11,.35)}
    .ts-confirmed{background:rgba(16,185,129,.25);color:#6ee7b7;border:1px solid rgba(16,185,129,.35)}
    .ts-upcoming{background:rgba(139,92,246,.25);color:#c4b5fd;border:1px solid rgba(139,92,246,.35)}
    .ts-completed{background:rgba(100,116,139,.25);color:#cbd5e1;border:1px solid rgba(100,116,139,.35)}
    .trip-title-banner{font-family:'Fraunces',serif;font-size:22px;font-weight:700;color:#fff;letter-spacing:-0.02em;text-shadow:0 2px 8px rgba(0,0,0,.4);position:relative;z-index:1;}
    .trip-body{padding:1.25rem}
    .trip-meta{display:flex;gap:1.5rem;margin-bottom:1rem;flex-wrap:wrap}
    .trip-meta-item{font-size:13px;color:var(--ink3)}
    .trip-meta-item strong{color:var(--ink2);font-weight:600}
    .trip-companions{display:flex;align-items:center;gap:.5rem;margin-bottom:.85rem}
    .companion-avatar{width:30px;height:30px;border-radius:50%;background:linear-gradient(135deg,var(--blue),var(--cyan));display:flex;align-items:center;justify-content:center;font-size:13px;border:2px solid var(--bg)}
    .dark .companion-avatar{border-color:#080d1a}
    .companions-label{font-size:12px;color:var(--ink3)}
    .trip-tags{display:flex;gap:.4rem;flex-wrap:wrap;margin-bottom:1rem}
    .trip-footer{display:flex;align-items:center;justify-content:space-between}
    .btn-open-trip{padding:8px 16px;border-radius:8px;font-size:12px;font-weight:600;background:var(--blue);color:#fff;border:none;cursor:pointer;transition:all .18s;}
    .btn-open-trip:hover{background:var(--blue-dark)}
    .btn-edit{padding:9px 18px;border-radius:9px;font-size:13px;font-weight:600;background:var(--bg);border:1px solid var(--border);color:var(--ink2);cursor:pointer;transition:all .18s;}
    .btn-edit:hover{border-color:var(--blue);color:var(--blue);background:#EFF6FF}
    .dark .btn-edit{background:rgba(255,255,255,.05)!important;border-color:rgba(255,255,255,.1)!important;color:var(--ink2)!important}

    /* Add Trip */
    .add-trip-page{padding:1.5rem;max-width:680px;margin:0 auto}
    .step-progress{display:flex;align-items:center;gap:0;margin-bottom:2rem;background:#fff;border:1px solid var(--border);border-radius:var(--radius-lg);padding:1.25rem 1.5rem;box-shadow:var(--shadow-sm);}
    .dark .step-progress{background:rgba(15,23,42,.8);border-color:rgba(255,255,255,.07)}
    .sp-step{display:flex;flex-direction:column;align-items:center;gap:5px}
    .sp-circle{width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;background:var(--bg);border:2px solid var(--border);color:var(--ink4);transition:all .3s cubic-bezier(.34,1.56,.64,1);}
    .sp-circle.active{background:var(--blue);border-color:var(--blue);color:#fff;box-shadow:0 0 0 4px rgba(37,99,235,.2)}
    .sp-circle.done{background:var(--success);border-color:var(--success);color:#fff}
    .sp-label{font-size:11px;font-weight:600;color:var(--ink4);transition:color .3s;white-space:nowrap}
    .sp-label.active{color:var(--blue)}
    .sp-label.done{color:var(--success)}
    .sp-line{flex:1;height:2px;background:var(--border);margin:0 .5rem;transition:background .3s;margin-bottom:20px}
    .sp-line.done{background:var(--success)}
    .step-panel{display:none}
    .step-panel.active{display:block;animation:pageReveal .3s ease both}
    .add-card{background:#fff;border:1px solid var(--border);border-radius:var(--radius-lg);padding:1.75rem;margin-bottom:1rem;box-shadow:var(--shadow-sm);}
    .dark .add-card{background:rgba(15,23,42,.8);border-color:rgba(255,255,255,.07)}
    .add-form-group{margin-bottom:1.5rem}
    .add-form-group label{display:block;font-size:13px;font-weight:600;color:var(--ink2);margin-bottom:.5rem}
    .add-input{width:100%;padding:10px 14px;border:1px solid var(--border);border-radius:9px;font-size:13px;color:var(--ink);background:var(--bg);transition:all .2s;}
    .add-input:focus{border-color:var(--blue);background:#fff;box-shadow:0 0 0 3px rgba(37,99,235,.08)}
    .dark .add-input{background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.1);color:#f0f4ff}
    .add-input-row{display:grid;grid-template-columns:1fr 1fr;gap:.75rem}
    .style-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:.5rem}
    .style-pill{padding:8px 6px;border-radius:9px;font-size:12px;font-weight:600;text-align:center;background:var(--bg);border:1px solid var(--border);color:var(--ink3);cursor:pointer;transition:all .18s;}
    .style-pill:hover,.style-pill.selected{background:#EFF6FF;border-color:rgba(37,99,235,.3);color:var(--blue)}
    .dark .style-pill{background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.1);color:var(--ink3)}
    .dark .style-pill.selected{background:rgba(37,99,235,.15);border-color:rgba(96,165,250,.3);color:#93c5fd}
    .interest-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:.5rem}
    .interest-pill{padding:8px 6px;border-radius:9px;font-size:11.5px;font-weight:600;text-align:center;background:var(--bg);border:1px solid var(--border);color:var(--ink3);cursor:pointer;transition:all .18s;}
    .interest-pill:hover,.interest-pill.selected{background:#EFF6FF;border-color:rgba(37,99,235,.3);color:var(--blue)}
    .dark .interest-pill.selected{background:rgba(37,99,235,.15);border-color:rgba(96,165,250,.3);color:#93c5fd}
    .budget-slider{width:100%;accent-color:var(--blue);margin:.75rem 0}
    .budget-display{font-family:'Fraunces',serif;font-size:28px;font-weight:700;color:var(--blue);text-align:center;margin-top:.25rem}
    .dark .budget-display{color:#60a5fa}
    .step-nav{display:flex;justify-content:space-between;align-items:center;margin-top:1rem}
    .btn-next{padding:11px 24px;border-radius:9px;font-size:13px;font-weight:700;background:linear-gradient(135deg,var(--blue),var(--blue-light));color:#fff;border:none;cursor:pointer;transition:all .2s;box-shadow:0 2px 10px rgba(37,99,235,.3);}
    .btn-next:hover{transform:translateY(-1px);box-shadow:0 6px 18px rgba(37,99,235,.45)}
    .btn-prev{padding:11px 24px;border-radius:9px;font-size:13px;font-weight:600;background:var(--bg);border:1px solid var(--border);color:var(--ink3);cursor:pointer;transition:all .18s;}
    .btn-prev:hover{border-color:var(--blue-light);color:var(--blue)}

    /* Matches page */
    .matches-page{padding:1.5rem}
    .matches-header{margin-bottom:1.5rem;display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:1rem}
    .matches-header h2{font-family:'Fraunces',serif;font-size:26px;font-weight:700;color:var(--ink);letter-spacing:-0.02em}
    .dark .matches-header h2{color:#f0f4ff}
    .matches-header p{color:var(--ink3);font-size:13px;margin-top:.3rem}
    .matches-tabs{display:flex;gap:2px;margin-bottom:1.5rem}
    .match-tab{padding:7px 16px;border-radius:8px;cursor:pointer;font-size:13px;font-weight:500;color:var(--ink3);transition:all .18s;}
    .match-tab.active{background:#EFF6FF;color:var(--blue);font-weight:600}
    .match-tab:hover{background:#EFF6FF;color:var(--blue)}
    .dark .match-tab.active{background:rgba(37,99,235,.14);color:#93c5fd}
    .dark .match-tab:hover{background:rgba(37,99,235,.1);color:#93c5fd}
    .matches-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:1rem}
    .match-req-card{background:#fff;border:1px solid var(--border);border-radius:var(--radius-lg);padding:1.35rem;transition:all .25s;box-shadow:0 2px 8px rgba(15,23,42,.04);}
    .match-req-card:hover{box-shadow:var(--shadow-md);border-color:rgba(37,99,235,.15)}
    .dark .match-req-card{background:rgba(15,23,42,.8);border-color:rgba(255,255,255,.07);backdrop-filter:blur(16px)}
    .mrc-top{display:flex;align-items:center;gap:.75rem;margin-bottom:1rem}
    .mrc-avatar{width:50px;height:50px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0;overflow:hidden;}
    .mrc-avatar img{width:100%;height:100%;object-fit:cover}
    .mrc-info h4{font-size:14px;font-weight:700;color:var(--ink);letter-spacing:-0.01em}
    .dark .mrc-info h4{color:#f0f4ff}
    .mrc-info p{font-size:12px;color:var(--ink3)}
    .mrc-match-pct{margin-left:auto;font-family:'Fraunces',serif;font-size:22px;font-weight:700;color:var(--success);letter-spacing:-0.02em}
    .mrc-dest{font-size:13px;color:var(--ink2);margin-bottom:.75rem;font-weight:500}
    .mrc-dest span{color:var(--blue);font-weight:600}
    .dark .mrc-dest span{color:#60a5fa}
    .mrc-tags{display:flex;gap:.4rem;flex-wrap:wrap;margin-bottom:1rem}
    .mrc-tag{font-size:11px;font-weight:600;padding:3px 9px;border-radius:99px;background:var(--bg);border:1px solid var(--border);color:var(--ink3)}
    .dark .mrc-tag{background:rgba(255,255,255,.07);border-color:rgba(255,255,255,.1)}
    .mrc-btns{display:flex;gap:.5rem}
    .btn-accept{flex:1;padding:9px 0;border-radius:9px;font-size:12px;font-weight:700;background:var(--success);color:#fff;border:none;cursor:pointer;transition:all .18s;}
    .btn-accept:hover{background:#059669;transform:translateY(-1px)}
    .btn-decline{flex:1;padding:9px 0;border-radius:9px;font-size:12px;font-weight:600;background:var(--bg);border:1px solid var(--border);color:var(--ink3);cursor:pointer;transition:all .18s;}
    .btn-decline:hover{border-color:var(--danger);color:var(--danger);background:rgba(239,68,68,.05)}
    .mrc-score-bar{height:4px;background:var(--border);border-radius:99px;margin-bottom:.75rem;overflow:hidden}
    .mrc-score-fill{height:100%;border-radius:99px;background:linear-gradient(90deg,var(--blue),var(--cyan));transition:width 1s cubic-bezier(.22,1,.36,1)}

    /* Messages page */
    .chat-shell{display:grid;grid-template-columns:300px 1fr;height:calc(100vh - var(--nav-h));overflow:hidden;}
    .dark .chat-shell{background:#080d1a}
    .chat-sidebar{background:#fff;border-right:1px solid var(--border);display:flex;flex-direction:column;overflow:hidden;}
    .dark .chat-sidebar{background:rgba(10,16,32,.95)!important;border-color:rgba(255,255,255,.07)!important}
    .chat-sidebar-header{padding:1rem 1.25rem;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;flex-shrink:0;}
    .dark .chat-sidebar-header{border-color:rgba(255,255,255,.07)}
    .chat-sidebar-header h3{font-size:15px;font-weight:700;color:var(--ink);letter-spacing:-0.01em}
    .dark .chat-sidebar-header h3{color:#f0f4ff}
    .chat-new-btn{font-size:12px;color:var(--blue);cursor:pointer;font-weight:600}
    .chat-search{padding:.75rem 1rem;border-bottom:1px solid var(--border);flex-shrink:0}
    .chat-search input{width:100%;padding:8px 12px;border:1px solid var(--border);border-radius:9px;font-size:13px;background:var(--bg);color:var(--ink);}
    .dark .chat-search input{background:rgba(255,255,255,.05)!important;border-color:rgba(255,255,255,.09)!important;color:#f0f4ff!important}
    .chat-list{overflow-y:auto;flex:1}
    .chat-item{display:flex;align-items:center;gap:.75rem;padding:.85rem 1rem;cursor:pointer;transition:background .15s;border-bottom:1px solid var(--border);}
    .dark .chat-item{border-color:rgba(255,255,255,.05)!important}
    .chat-item:hover{background:#f8fafc}
    .chat-item.active{background:#EFF6FF}
    .dark .chat-item:hover{background:rgba(96,165,250,.07)!important}
    .dark .chat-item.active{background:rgba(96,165,250,.1)!important}
    .chat-avatar{width:42px;height:42px;border-radius:50%;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:18px;position:relative;overflow:hidden;}
    .chat-avatar img{width:100%;height:100%;object-fit:cover}
    .ca{background:linear-gradient(135deg,#dbeafe,#93c5fd)}
    .cb{background:linear-gradient(135deg,#fce7f3,#f9a8d4)}
    .cc{background:linear-gradient(135deg,#d1fae5,#6ee7b7)}
    .cd{background:linear-gradient(135deg,#fef3c7,#fde68a)}
    .online-dot2{position:absolute;bottom:1px;right:1px;width:11px;height:11px;border-radius:50%;background:var(--success);border:2px solid #fff;}
    .dark .online-dot2{border-color:#080d1a}
    .chat-item-info{flex:1;min-width:0}
    .chat-item-name{font-size:13px;font-weight:700;color:var(--ink);margin-bottom:2px}
    .dark .chat-item-name{color:#f0f4ff}
    .chat-item-prev{font-size:12px;color:var(--ink4);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .chat-item-meta{display:flex;flex-direction:column;align-items:flex-end;gap:4px;flex-shrink:0}
    .chat-time{font-size:11px;color:var(--ink4)}
    .unread2{width:20px;height:20px;border-radius:50%;background:var(--blue);color:#fff;font-size:10px;font-weight:700;display:flex;align-items:center;justify-content:center;}
    .chat-main{display:flex;flex-direction:column;overflow:hidden;background:#fff;}
    .dark .chat-main{background:rgba(8,13,26,.7)!important;backdrop-filter:blur(16px)}
    .chat-top{padding:.85rem 1.25rem;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:.85rem;flex-shrink:0;background:#fff;}
    .dark .chat-top{background:rgba(10,16,32,.9)!important;border-color:rgba(255,255,255,.07)!important}
    .chat-top-name{font-size:14px;font-weight:700;color:var(--ink);letter-spacing:-0.01em}
    .dark .chat-top-name{color:#f0f4ff}
    .chat-top-status{font-size:12px;color:var(--success)}
    .chat-top-actions{display:flex;gap:.5rem;margin-left:auto}
    .chat-action-btn{width:34px;height:34px;border-radius:9px;background:var(--bg);border:1px solid var(--border);display:flex;align-items:center;justify-content:center;font-size:14px;cursor:pointer;transition:all .15s;}
    .chat-action-btn:hover{background:#EFF6FF;border-color:rgba(37,99,235,.3)}
    .messages-area{flex:1;overflow-y:auto;padding:1.25rem;display:flex;flex-direction:column;gap:.6rem;background:#f8fafc;}
    .dark .messages-area{background:rgba(5,9,18,.75)!important}
    .msg{max-width:68%;padding:10px 14px;border-radius:14px;font-size:13px;line-height:1.55;position:relative}
    .msg.me{align-self:flex-end;background:linear-gradient(135deg,var(--blue),var(--blue-light));color:#fff;border-bottom-right-radius:4px;}
    .msg.them{align-self:flex-start;background:#fff;color:var(--ink);border:1px solid var(--border);border-bottom-left-radius:4px;box-shadow:0 1px 4px rgba(15,23,42,.06);}
    .dark .msg.them{background:rgba(30,41,59,.9)!important;border-color:rgba(255,255,255,.08)!important;color:#f0f4ff!important}
    .msg-time{font-size:10px;opacity:.6;margin-top:3px;text-align:right}
    .msg-date-sep{text-align:center;font-size:11px;color:var(--ink4);font-weight:600;letter-spacing:.06em;padding:.4rem 0}
    .chat-input-bar{padding:.85rem 1.25rem;border-top:1px solid var(--border);background:#fff;display:flex;flex-direction:column;gap:.6rem;flex-shrink:0;}
    .dark .chat-input-bar{background:rgba(10,16,32,.9)!important;border-color:rgba(255,255,255,.07)!important}
    .chat-tools{display:flex;gap:.25rem}
    .chat-tool-btn{width:32px;height:32px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:15px;cursor:pointer;transition:background .15s;color:var(--ink3);}
    .chat-tool-btn:hover{background:var(--bg);color:var(--ink2)}
    .chat-input-row{display:flex;align-items:center;gap:.5rem}
    .msg-input{flex:1;padding:9px 14px;border:1px solid var(--border);border-radius:99px;font-size:13px;background:var(--bg);color:var(--ink);}
    .msg-input:focus{border-color:var(--blue);background:#fff;box-shadow:0 0 0 3px rgba(37,99,235,.08)}
    .dark .msg-input{background:rgba(255,255,255,.05)!important;border-color:rgba(255,255,255,.09)!important;color:#f0f4ff!important}
    .send-btn{width:38px;height:38px;border-radius:50%;background:var(--blue);border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:15px;color:#fff;flex-shrink:0;transition:all .18s;}
    .send-btn:hover{background:var(--blue-dark);transform:scale(1.08)}
    .chat-trip-banner{display:flex;align-items:center;gap:.75rem;padding:.65rem 1.25rem;background:rgba(37,99,235,.06);border-bottom:1px solid rgba(37,99,235,.12);font-size:12px;flex-shrink:0;}
    .dark .chat-trip-banner{background:rgba(37,99,235,.1);border-color:rgba(37,99,235,.2)}
    .chat-trip-banner span{color:var(--blue);font-weight:600}
    .dark .chat-trip-banner span{color:#93c5fd}

    /* Profile page */
    .profile-page{padding:1.5rem;max-width:900px;margin:0 auto}
    .profile-grid{display:grid;grid-template-columns:320px 1fr;gap:1.25rem;align-items:start}
    .profile-card-wrap{background:#fff;border:1px solid var(--border);border-radius:var(--radius-xl);overflow:hidden;box-shadow:var(--shadow-sm);}
    .dark .profile-card-wrap{background:rgba(15,23,42,.85)!important;border-color:rgba(255,255,255,.07)!important;backdrop-filter:blur(16px)}
    .profile-cover-body{padding:0 1.5rem 1.75rem;margin-top:-48px}
    .profile-avatar-lg{width:88px;height:88px;border-radius:50%;border:4px solid #fff;background:linear-gradient(135deg,var(--blue),var(--cyan));display:flex;align-items:center;justify-content:center;font-size:34px;box-shadow:0 4px 16px rgba(15,23,42,.15);flex-shrink:0;overflow:hidden;margin-bottom:1rem;}
    .dark .profile-avatar-lg{border-color:#0f1729}
    .profile-name-row{display:flex;align-items:center;gap:.5rem;margin-bottom:.25rem;flex-wrap:wrap}
    .profile-name{font-family:'Fraunces',serif;font-size:20px;font-weight:700;color:var(--ink);letter-spacing:-0.02em}
    .dark .profile-name{color:#f0f4ff!important}
    .verified-tag{background:#ECFDF5;color:var(--success);font-size:10px;font-weight:700;padding:2px 9px;border-radius:99px;border:1px solid rgba(16,185,129,.3)}
    .pro-tag{background:rgba(99,102,241,.12);color:#6366f1;font-size:10px;font-weight:700;padding:2px 9px;border-radius:99px;border:1px solid rgba(99,102,241,.25)}
    .profile-tagline{font-size:13px;color:var(--ink3)}
    .profile-stats2{display:grid;grid-template-columns:repeat(4,1fr);gap:1px;background:var(--border);border-top:1px solid var(--border);overflow:hidden;}
    .dark .profile-stats2{background:rgba(255,255,255,.07)!important;border-color:rgba(255,255,255,.07)!important}
    .ps2-item{background:#fff;padding:.85rem .5rem;text-align:center;overflow:hidden;min-width:0}
    .dark .ps2-item{background:transparent!important}
    .ps2-num{font-family:'Fraunces',serif;font-size:20px;font-weight:700;color:var(--ink);letter-spacing:-0.02em}
    .dark .ps2-num{color:#f0f4ff}
    .ps2-lbl{font-size:9px;color:var(--ink4);margin-top:2px;text-transform:uppercase;letter-spacing:.04em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .profile-sections{display:flex;flex-direction:column;gap:1rem}
    .profile-section-card{background:#fff;border:1px solid var(--border);border-radius:var(--radius-lg);padding:1.5rem;box-shadow:var(--shadow-sm);}
    .dark .profile-section-card{background:rgba(15,23,42,.8)!important;border-color:rgba(255,255,255,.07)!important;backdrop-filter:blur(16px)}
    .profile-section-card h3{font-size:14px;font-weight:700;color:var(--ink);margin-bottom:1rem;display:flex;align-items:center;gap:.5rem;}
    .dark .profile-section-card h3{color:#f0f4ff!important}
    .profile-bio-text{font-size:13.5px;color:var(--ink2);line-height:1.75;width:100%;border:1px solid var(--border);border-radius:9px;padding:10px 14px;resize:vertical;min-height:80px;background:var(--bg);transition:all .2s;}
    .profile-bio-text:focus{border-color:var(--blue);background:#fff;box-shadow:0 0 0 3px rgba(37,99,235,.08)}
    .dark .profile-bio-text{background:rgba(255,255,255,.04)!important;border-color:rgba(255,255,255,.09)!important;color:#c8d3e8!important}
    .interest-tags-profile{display:flex;flex-wrap:wrap;gap:.5rem}
    .int-tag-p{font-size:12px;font-weight:600;padding:5px 12px;border-radius:99px;background:var(--bg);border:1px solid var(--border);color:var(--ink3);cursor:pointer;transition:all .18s;}
    .int-tag-p.active{background:#EFF6FF;border-color:rgba(37,99,235,.3);color:var(--blue)}
    .dark .int-tag-p.active{background:rgba(37,99,235,.18);border-color:rgba(96,165,250,.3);color:#93c5fd}
    .travel-style-opts{display:grid;grid-template-columns:repeat(3,1fr);gap:.6rem}
    .ts-opt{padding:1rem;border-radius:11px;border:1.5px solid var(--border);text-align:center;cursor:pointer;transition:all .22s;background:var(--bg);}
    .ts-opt:hover{border-color:rgba(37,99,235,.3);background:#EFF6FF}
    .ts-opt.active{border-color:var(--blue);background:#EFF6FF;box-shadow:0 0 0 3px rgba(37,99,235,.1)}
    .dark .ts-opt{background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.1)}
    .dark .ts-opt.active{background:rgba(37,99,235,.15);border-color:#60a5fa}
    .ts-ico{font-size:22px;margin-bottom:5px}
    .ts-lbl{font-size:12px;font-weight:600;color:var(--ink3)}
    .ts-opt.active .ts-lbl{color:var(--blue)}
    .dark .ts-opt.active .ts-lbl{color:#93c5fd}
    .profile-actions-row{display:flex;gap:.75rem;flex-wrap:wrap}
    .btn-save{padding:9px 18px;border-radius:9px;font-size:13px;font-weight:700;background:linear-gradient(135deg,var(--blue),var(--blue-light));color:#fff;border:none;cursor:pointer;transition:all .2s;box-shadow:0 2px 10px rgba(37,99,235,.3);}
    .btn-save:hover{transform:translateY(-1px);box-shadow:0 6px 18px rgba(37,99,235,.45)}
    .safety-btn{display:flex;align-items:center;gap:.6rem;width:100%;padding:12px 16px;border-radius:10px;font-size:13px;font-weight:600;cursor:pointer;border:1px solid var(--border);background:#fff;color:var(--ink2);transition:all .18s;}
    .safety-btn:hover{border-color:var(--danger);color:var(--danger);background:rgba(239,68,68,.04)}
    .dark .safety-btn{background:rgba(255,255,255,.04)!important;border-color:rgba(255,255,255,.09)!important;color:var(--ink2)!important}
    .vbadge{background:#ECFDF5;color:var(--success);font-size:11px;font-weight:700;padding:2px 9px;border-radius:99px;border:1px solid rgba(16,185,129,.3);vertical-align:middle;margin-left:4px}
    .review-item{padding:1rem 0;border-bottom:1px solid var(--border)}
    .dark .review-item{border-color:rgba(255,255,255,.07)}
    .review-item:last-child{border-bottom:none;padding-bottom:0}
    .review-top{display:flex;align-items:center;gap:.6rem;margin-bottom:.4rem}
    .review-avatar{width:32px;height:32px;border-radius:50%;overflow:hidden;flex-shrink:0}
    .review-avatar img{width:100%;height:100%;object-fit:cover}
    .review-name{font-size:13px;font-weight:600;color:var(--ink)}
    .dark .review-name{color:#f0f4ff}
    .review-stars{color:var(--warn);font-size:12px;margin-left:auto}
    .review-text{font-size:12.5px;color:var(--ink3);line-height:1.6}

    /* Developer cards */
    .dev-card{display:flex;align-items:center;gap:1rem;background:var(--white);border:1px solid var(--border);border-radius:var(--radius-xl);padding:1.25rem 1.5rem;cursor:pointer;transition:all .3s cubic-bezier(.34,1.56,.64,1);position:relative;overflow:hidden;}
    .dev-card:hover{transform:translateY(-4px);box-shadow:0 20px 40px rgba(15,23,42,.1),0 0 0 1px rgba(37,99,235,.12);border-color:rgba(37,99,235,.2);}
    .dark .dev-card{background:rgba(15,23,42,.8);border-color:rgba(255,255,255,.08);backdrop-filter:blur(16px)}
    .dark .dev-card:hover{border-color:rgba(96,165,250,.25);box-shadow:0 20px 44px rgba(0,0,0,.5),0 0 0 1px rgba(96,165,250,.12);}
    .dev-avatar{width:56px;height:56px;border-radius:16px;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-family:'DM Serif Display','Fraunces',serif;font-size:18px;font-weight:400;color:#fff;letter-spacing:.02em;box-shadow:0 4px 12px rgba(0,0,0,.25);}
    .dev-info{flex:1;min-width:0}
    .dev-name{font-family:'DM Serif Display','Fraunces',serif;font-size:17px;font-weight:400;color:var(--ink);letter-spacing:-0.01em;margin-bottom:2px}
    .dark .dev-name{color:#f0f4ff}
    .dev-role{font-size:12px;color:var(--ink3);margin-bottom:.6rem}
    .dev-arrow{font-size:18px;color:var(--ink4);transition:transform .25s cubic-bezier(.34,1.56,.64,1),color .2s;flex-shrink:0}
    .dev-card:hover .dev-arrow{transform:translateX(5px);color:var(--blue)}

    /* Auth screen */
    #auth-screen{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;background:#030610;transition:opacity .6s cubic-bezier(.16,1,.3,1),transform .6s cubic-bezier(.16,1,.3,1);}
    #auth-screen.hiding{opacity:0;pointer-events:none;transform:scale(1.02)}
    .auth-bg{position:absolute;inset:0;overflow:hidden;pointer-events:none;background:radial-gradient(ellipse 70% 60% at 50% 20%,rgba(37,99,235,.22) 0%,transparent 65%),radial-gradient(ellipse 45% 45% at 85% 80%,rgba(6,182,212,.15) 0%,transparent 55%),radial-gradient(ellipse 35% 35% at 10% 70%,rgba(99,102,241,.12) 0%,transparent 55%);}
    .auth-star{position:absolute;border-radius:50%;background:rgba(255,255,255,.7);animation:starTwinkle var(--d,3s) ease-in-out infinite var(--delay,0s);}
    .auth-card{position:relative;z-index:1;width:100%;max-width:420px;margin:1rem;background:rgba(10,16,36,.85);border:1px solid rgba(255,255,255,.1);border-radius:24px;padding:2.5rem 2.25rem 2rem;box-shadow:0 32px 80px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.04);backdrop-filter:blur(24px);animation:authCardIn .7s cubic-bezier(.34,1.56,.64,1) both;}
    @keyframes authCardIn{from{opacity:0;transform:translateY(28px) scale(.96)}to{opacity:1;transform:translateY(0) scale(1)}}
    .auth-logo{font-family:'Fraunces',serif;font-size:26px;font-weight:700;color:#fff;text-align:center;margin-bottom:.4rem;letter-spacing:-0.03em}
    .auth-logo span{color:#06b6d4;font-style:italic}
    .auth-tagline{text-align:center;font-size:13px;color:rgba(255,255,255,.45);margin-bottom:2rem}
    .auth-tabs{display:flex;background:rgba(255,255,255,.06);border-radius:12px;padding:3px;margin-bottom:1.75rem;border:1px solid rgba(255,255,255,.08)}
    .auth-tab{flex:1;padding:9px 0;border-radius:9px;font-size:13px;font-weight:600;color:rgba(255,255,255,.45);cursor:pointer;text-align:center;transition:all .25s cubic-bezier(.34,1.56,.64,1);border:none;background:none;font-family:'Plus Jakarta Sans',sans-serif;}
    .auth-tab.active{background:rgba(37,99,235,.85);color:#fff;box-shadow:0 4px 16px rgba(37,99,235,.4)}
    .auth-form{display:none;flex-direction:column;gap:.9rem}
    .auth-form.active{display:flex;animation:authFormIn .35s ease both}
    @keyframes authFormIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
    .auth-label{font-size:11px;font-weight:700;color:rgba(255,255,255,.5);letter-spacing:.06em;text-transform:uppercase;margin-bottom:.35rem;display:block}
    .auth-input{width:100%;padding:11px 14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);border-radius:11px;color:#fff;font-size:14px;font-family:'Plus Jakarta Sans',sans-serif;transition:all .2s;outline:none;}
    .auth-input:focus{border-color:rgba(37,99,235,.6);background:rgba(37,99,235,.1);box-shadow:0 0 0 3px rgba(37,99,235,.15)}
    .auth-input::placeholder{color:rgba(255,255,255,.25)}
    .auth-btn{width:100%;padding:13px;border-radius:11px;font-size:14px;font-weight:700;cursor:pointer;border:none;background:linear-gradient(135deg,#2563eb,#06b6d4);color:#fff;font-family:'Plus Jakarta Sans',sans-serif;box-shadow:0 4px 20px rgba(37,99,235,.4);transition:all .2s cubic-bezier(.34,1.56,.64,1);margin-top:.35rem;}
    .auth-btn:hover{transform:translateY(-2px);box-shadow:0 8px 28px rgba(37,99,235,.55)}
    .auth-btn:disabled{opacity:.75;cursor:not-allowed;transform:none}
    .auth-divider{display:flex;align-items:center;gap:.75rem;color:rgba(255,255,255,.2);font-size:12px}
    .auth-divider::before,.auth-divider::after{content:'';flex:1;height:1px;background:rgba(255,255,255,.1)}
    .auth-social{display:flex;gap:.6rem}
    .auth-social-btn{flex:1;padding:10px;border-radius:10px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.05);color:rgba(255,255,255,.75);font-size:13px;font-weight:600;cursor:pointer;font-family:'Plus Jakarta Sans',sans-serif;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:6px;}
    .auth-social-btn:hover{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.2);color:#fff}
    .auth-footer-text{text-align:center;font-size:12px;color:rgba(255,255,255,.3);margin-top:.5rem}
    .auth-footer-text a{color:rgba(103,232,249,.7);cursor:pointer}
    .auth-error{font-size:12px;color:#f87171;background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.2);border-radius:8px;padding:8px 12px;display:none}
    .auth-error.show{display:block}
    .pwd-strength{height:3px;border-radius:99px;background:rgba(255,255,255,.08);overflow:hidden;margin-top:4px}
    .pwd-strength-bar{height:100%;border-radius:99px;width:0;transition:width .4s ease,background .4s ease}

    /* Responsive */
    @media(max-width:900px){.matches-grid{grid-template-columns:repeat(2,1fr)}.features-grid{grid-template-columns:repeat(2,1fr)}}
    @media(max-width:768px){.steps,.cards-grid{grid-template-columns:1fr}.footer-grid{grid-template-columns:1fr 1fr}.chat-shell{grid-template-columns:1fr}.chat-sidebar{display:none}.nl:not(.active){display:none}.profile-grid{grid-template-columns:1fr}.add-input-row{grid-template-columns:1fr}.style-grid{grid-template-columns:repeat(2,1fr)}.interest-grid{grid-template-columns:repeat(3,1fr)}.matches-grid{grid-template-columns:1fr}.features-grid{grid-template-columns:1fr}.hero-btns{flex-direction:column;align-items:center}}
    @media(max-width:480px){nav{padding:0 1rem}.logo{margin-right:0}.cards-grid{padding:.75rem}}
  `}</style>
);

// ══════════════════════════════════════════════════
// DATA
// ══════════════════════════════════════════════════
const destinations = [
  {img:"https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=600&q=85",name:"Manali",country:"Himachal Pradesh",flag:"🇮🇳"},
  {img:"https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=600&q=85",name:"Goa",country:"India",flag:"🇮🇳"},
  {img:"https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=600&q=85",name:"Tokyo",country:"Japan",flag:"🇯🇵"},
  {img:"https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600&q=85",name:"Bali",country:"Indonesia",flag:"🇮🇩"},
  {img:"https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=85",name:"Ladakh",country:"India",flag:"🇮🇳"},
  {img:"https://images.unsplash.com/photo-1583422409516-2895a77efded?w=600&q=85",name:"Barcelona",country:"Spain",flag:"🇪🇸"},
  {img:"https://images.unsplash.com/photo-1508009603885-50cf7c579365?w=600&q=85",name:"Bangkok",country:"Thailand",flag:"🇹🇭"},
  {img:"https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=600&q=85",name:"Maldives",country:"South Asia",flag:"🇲🇻"},
  {img:"https://images.unsplash.com/photo-1549180030-48bf079fb38a?w=600&q=85",name:"Sydney",country:"Australia",flag:"🇦🇺"},
  {img:"https://images.unsplash.com/photo-1548013146-72479768bada?w=600&q=85",name:"Agra",country:"India",flag:"🇮🇳"},
];

const matchCards = [
  {img:"https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=500&q=80",avatar:"https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=80&q=80",name:"Ansh M., 21",dest:"Manali, HP",budget:"₹8,000",dates:"Jun 10–15",spots:"2/2",tags:["🏔 Trekking","📸 Photography","❄️ Snow"],pct:"94%"},
  {img:"https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=500&q=80",avatar:"https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&q=80",name:"Sara K., 23",dest:"Goa, India",budget:"₹5,500",dates:"Jul 5–12",spots:"1/2",tags:["🏖 Beach","🍜 Food","🌅 Sunsets"],pct:"89%"},
  {img:"https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=500&q=80",avatar:"https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&q=80",name:"Rohan V., 25",dest:"Tokyo, Japan",budget:"₹35,000",dates:"Aug 2026",spots:"2/2",tags:["🎌 Culture","🍱 Foodie","🛍 Shopping"],pct:"82%"},
  {img:"https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=500&q=80",avatar:"https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=80&q=80",name:"Priya S., 22",dest:"Bali, Indonesia",budget:"₹22,000",dates:"Sep 2026",spots:"1/2",tags:["🌴 Nature","🎒 Backpacking","🧘 Wellness"],pct:"78%"},
  {img:"https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=500&q=80",avatar:"https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&q=80",name:"Dev R., 24",dest:"Ladakh, India",budget:"₹15,000",dates:"Jul 2026",spots:"2/3",tags:["🏔 Trek","🛺 Road Trip","📸 Photo"],pct:"75%"},
  {img:"https://images.unsplash.com/photo-1549180030-48bf079fb38a?w=500&q=80",avatar:"https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&q=80",name:"Nisha P., 26",dest:"Sydney, Australia",budget:"₹65,000",dates:"Oct 2026",spots:"1/2",tags:["🎨 Art","🏛 History","🌊 Coastal"],pct:"71%"},
];

const miniMatchCards = [
  {img:"https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=400&q=80",face:"https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=64&q=80",name:"Ansh M., 21",dest:"📍 Manali, HP · Jun 10–15",tags:["🏔 Trek","📸 Photo"],pct:"94%"},
  {img:"https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=400&q=80",face:"https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=64&q=80",name:"Sara K., 23",dest:"📍 Goa, India · Jul 5–12",tags:["🏖 Beach","🍜 Food"],pct:"89%"},
  {img:"https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400&q=80",face:"https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&q=80",name:"Rohan V., 25",dest:"📍 Tokyo, Japan · Aug 2026",tags:["🎌 Culture","🍱 Food"],pct:"82%"},
  {img:"https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&q=80",face:"https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=64&q=80",name:"Priya S., 22",dest:"📍 Bali, Indonesia · Sep",tags:["🌴 Nature","🎒 Pack"],pct:"78%"},
  {img:"https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&q=80",face:"https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=64&q=80",name:"Dev R., 24",dest:"📍 Ladakh, India · Jul",tags:["🏔 Trek","🛺 Road"],pct:"75%"},
  {img:"https://images.unsplash.com/photo-1549180030-48bf079fb38a?w=400&q=80",face:"https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=64&q=80",name:"Nisha P., 26",dest:"📍 Sydney, Australia · Oct",tags:["🎨 Art","🏛 History"],pct:"71%"},
  {img:"https://images.unsplash.com/photo-1583422409516-2895a77efded?w=400&q=80",face:"https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=64&q=80",name:"Arun T., 28",dest:"📍 Barcelona, Spain · Nov",tags:["🎭 Culture","🌅 Sun"],pct:"68%"},
];

// ══════════════════════════════════════════════════
// AUTH SCREEN
// ══════════════════════════════════════════════════
function AuthScreen({ onLogin }) {
  const [activeTab, setActiveTab] = useState("signin");
  const [signinEmail, setSigninEmail] = useState("");
  const [signinPwd, setSigninPwd] = useState("");
  const [signinError, setSigninError] = useState("");
  const [signupFname, setSignupFname] = useState("");
  const [signupLname, setSignupLname] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPwd, setSignupPwd] = useState("");
  const [signupError, setSignupError] = useState("");
  const [pwdStrength, setPwdStrength] = useState({ width: "0%", bg: "transparent" });
  const [loading, setLoading] = useState(false);
  const [hiding, setHiding] = useState(false);
  const starsRef = useRef(null);

  useEffect(() => {
    if (!starsRef.current) return;
    starsRef.current.innerHTML = "";
    for (let i = 0; i < 90; i++) {
      const s = document.createElement("div");
      s.className = "auth-star";
      const sz = Math.random() * 2 + 1;
      const isCyan = Math.random() > 0.6;
      const col = isCyan ? 'rgba(103,232,249,' : 'rgba(255,255,255,';
      const op = Math.random() * 0.6 + 0.15;
      s.style.cssText = `width:${sz}px;height:${sz}px;top:${Math.random()*100}%;left:${Math.random()*100}%;background:${col}${op});box-shadow:0 0 ${sz*3}px ${col}0.25);--d:${Math.random()*5+2}s;--delay:-${Math.random()*7}s`;
      starsRef.current.appendChild(s);
    }
  }, []);

  const updateStrength = (pwd) => {
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    const widths = ["0%","28%","52%","78%","100%"];
    const colors = ["transparent","#ef4444","#f59e0b","#10b981","#06b6d4"];
    setPwdStrength({ width: widths[score], bg: colors[score] });
  };

  const dismiss = (msg) => {
    setHiding(true);
    setTimeout(() => onLogin(msg), 580);
  };

  const doSignIn = () => {
    setSigninError("");
    if (!signinEmail) { setSigninError("Please enter your email address."); return; }
    if (!/^[^@]+@[^@]+\.[^@]+$/.test(signinEmail)) { setSigninError("Please enter a valid email address."); return; }
    if (!signinPwd) { setSigninError("Please enter your password."); return; }
    if (signinPwd.length < 6) { setSigninError("Password must be at least 6 characters."); return; }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      const name = signinEmail.split('@')[0];
      dismiss(`Welcome back, ${name.charAt(0).toUpperCase()+name.slice(1)}! 👋`);
    }, 950);
  };

  const doSignUp = () => {
    setSignupError("");
    if (!signupFname) { setSignupError("Please enter your first name."); return; }
    if (!signupEmail) { setSignupError("Please enter your email address."); return; }
    if (!/^[^@]+@[^@]+\.[^@]+$/.test(signupEmail)) { setSignupError("Please enter a valid email address."); return; }
    if (signupPwd.length < 8) { setSignupError("Password must be at least 8 characters."); return; }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      dismiss(`Account created! Welcome to TripMate, ${signupFname}! 🎉`);
    }, 1050);
  };

  const doSocial = (provider) => {
    setLoading(true);
    setTimeout(() => { setLoading(false); dismiss(`Signed in with ${provider}! 👋`); }, 1100);
  };

  return (
    <div id="auth-screen" className={hiding ? "hiding" : ""}>
      <div className="auth-bg" ref={starsRef}></div>
      <div className="auth-card">
        <div className="auth-logo">trip<span>mate</span></div>
        <div className="auth-tagline">Your smart travel companion matching platform</div>
        <div className="auth-tabs">
          <button className={`auth-tab ${activeTab==="signin"?"active":""}`} onClick={()=>setActiveTab("signin")}>Sign In</button>
          <button className={`auth-tab ${activeTab==="signup"?"active":""}`} onClick={()=>setActiveTab("signup")}>Sign Up</button>
        </div>

        {/* Sign In */}
        <div className={`auth-form ${activeTab==="signin"?"active":""}`}>
          {signinError && <div className="auth-error show">{signinError}</div>}
          <div>
            <label className="auth-label">Email</label>
            <input className="auth-input" type="email" placeholder="you@example.com" value={signinEmail} onChange={e=>setSigninEmail(e.target.value)} onKeyDown={e=>e.key==="Enter"&&doSignIn()} />
          </div>
          <div>
            <label className="auth-label">Password</label>
            <input className="auth-input" type="password" placeholder="••••••••" value={signinPwd} onChange={e=>setSigninPwd(e.target.value)} onKeyDown={e=>e.key==="Enter"&&doSignIn()} />
          </div>
          <div style={{textAlign:"right",marginTop:"-.3rem"}}>
            <a style={{fontSize:"12px",color:"rgba(103,232,249,.7)",cursor:"pointer"}} onClick={()=>{}}>Forgot password?</a>
          </div>
          <button className="auth-btn" disabled={loading} onClick={doSignIn}>{loading?"Signing in...":"Sign In →"}</button>
          <div className="auth-divider">or continue with</div>
          <div className="auth-social">
            <button className="auth-social-btn" onClick={()=>doSocial("Google")}>
              <svg width="16" height="16" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
              Google
            </button>
            <button className="auth-social-btn" onClick={()=>doSocial("GitHub")}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/></svg>
              GitHub
            </button>
          </div>
        </div>

        {/* Sign Up */}
        <div className={`auth-form ${activeTab==="signup"?"active":""}`}>
          {signupError && <div className="auth-error show">{signupError}</div>}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:".75rem"}}>
            <div><label className="auth-label">First Name</label><input className="auth-input" placeholder="Ansh" value={signupFname} onChange={e=>setSignupFname(e.target.value)} /></div>
            <div><label className="auth-label">Last Name</label><input className="auth-input" placeholder="Shukla" value={signupLname} onChange={e=>setSignupLname(e.target.value)} /></div>
          </div>
          <div><label className="auth-label">Email</label><input className="auth-input" type="email" placeholder="you@example.com" value={signupEmail} onChange={e=>setSignupEmail(e.target.value)} /></div>
          <div>
            <label className="auth-label">Password</label>
            <input className="auth-input" type="password" placeholder="Min 8 characters" value={signupPwd} onChange={e=>{setSignupPwd(e.target.value);updateStrength(e.target.value)}} />
            <div className="pwd-strength" style={{marginTop:"6px"}}><div className="pwd-strength-bar" style={{width:pwdStrength.width,background:pwdStrength.bg}}></div></div>
          </div>
          <button className="auth-btn" disabled={loading} onClick={doSignUp}>{loading?"Creating account...":"Create Account →"}</button>
          <div className="auth-divider">or continue with</div>
          <div className="auth-social">
            <button className="auth-social-btn" onClick={()=>doSocial("Google")}>
              <svg width="16" height="16" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
              Google
            </button>
            <button className="auth-social-btn" onClick={()=>doSocial("GitHub")}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/></svg>
              GitHub
            </button>
          </div>
          <p className="auth-footer-text">By signing up you agree to our <a>Terms</a> &amp; <a>Privacy Policy</a></p>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════
// NAVIGATION
// ══════════════════════════════════════════════════
function Nav({ activePage, onNav, darkMode, onToggleDark, onLogout, onToast }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const navItems = [
    {id:"home",label:"Home"},
    {id:"explore",label:"Explore Trips"},
    {id:"mytrips",label:"My Trips"},
    {id:"matches",label:"Matches"},
    {id:"chat",label:"Messages"},
    {id:"profile",label:"Profile"},
  ];

  return (
    <>
      <nav className={scrolled?"scrolled":""}>
        <div className="logo" onClick={()=>onNav("home")}>trip<span>mate</span></div>
        <div className="nav-links">
          {navItems.map(n=>(
            <div key={n.id} className={`nl ${activePage===n.id?"active":""}`} onClick={()=>onNav(n.id)}>{n.label}</div>
          ))}
        </div>
        <div className="nav-right">
          <button className="notif-btn" onClick={()=>onToast("3 new notifications")}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
            <div className="notif-dot"></div>
          </button>
          <div style={{position:"relative"}}>
            <div className="avatar-btn" onClick={()=>setDropdownOpen(!dropdownOpen)}>AS</div>
            {dropdownOpen && <div style={{position:"fixed",inset:0,zIndex:200}} onClick={()=>setDropdownOpen(false)}></div>}
            <div className={`profile-dropdown ${dropdownOpen?"open":""}`}>
              <div className="pd-user">
                <div className="pd-avatar" style={{fontSize:"16px"}}>🧑</div>
                <div><div className="pd-name">Ansh Shukla</div><div className="pd-email">ansh@tripmate.app</div></div>
              </div>
              <div className="pd-item" onClick={()=>{onNav("profile");setDropdownOpen(false)}}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>Profile
              </div>
              <div className="pd-item" onClick={()=>{onToast("Settings coming soon!");setDropdownOpen(false)}}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93l-1.41 1.41M5.34 18.66l-1.41 1.41M2 12h2M20 12h2M5.34 5.34l1.41 1.41M18.66 18.66l1.41-1.41M12 2v2M12 20v2"/></svg>Settings
              </div>
              <div className="pd-item" onClick={()=>{onToast("Help center loading...");setDropdownOpen(false)}}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>Help &amp; Support
              </div>
              <div className="pd-item" onClick={()=>{onToggleDark();setDropdownOpen(false)}}>
                {darkMode
                  ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
                  : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>}
                <span>{darkMode?"Light Mode":"Dark Mode"}</span>
                <div className="pd-theme-row">
                  <div className={`pd-theme-toggle ${darkMode?"on":""}`}><div className="pd-theme-knob"></div></div>
                </div>
              </div>
              <div className="pd-item" onClick={()=>{onNav("developers");setDropdownOpen(false)}} style={{color:"rgba(165,180,252,.85)"}}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{width:"15px",height:"15px",opacity:.8}}><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>Contact Developers
              </div>
              <div className="pd-divider"></div>
              <div className="pd-item pd-signout" onClick={()=>{setDropdownOpen(false);onLogout()}}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>Sign Out
              </div>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}

// ══════════════════════════════════════════════════
// HERO
// ══════════════════════════════════════════════════
function Hero({ onNav, onToast }) {
  const starsRef = useRef(null);
  const [counts, setCounts] = useState({travelers:0, destinations:0, rating:0, verified:0});

  useEffect(() => {
    if (!starsRef.current) return;
    starsRef.current.innerHTML = "";
    for (let i = 0; i < 120; i++) {
      const s = document.createElement("div");
      s.className = "hero-star";
      const sz = Math.random() * 2.5 + 0.5;
      s.style.cssText = `width:${sz}px;height:${sz}px;top:${Math.random()*100}%;left:${Math.random()*100}%;--d:${Math.random()*5+2}s;--delay:-${Math.random()*8}s`;
      starsRef.current.appendChild(s);
    }
    // Animate counters
    const targets = {travelers:12000, destinations:340, rating:4.9, verified:98};
    const duration = 2000;
    const start = performance.now();
    const tick = (now) => {
      const prog = Math.min((now-start)/duration, 1);
      const ease = 1-Math.pow(1-prog, 3);
      setCounts({
        travelers: Math.round(targets.travelers * ease),
        destinations: Math.round(targets.destinations * ease),
        rating: (targets.rating * ease).toFixed(1),
        verified: Math.round(targets.verified * ease),
      });
      if (prog < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, []);

  return (
    <div className="hero">
      <div className="hero-mesh"></div>
      <div className="hero-grid"></div>
      <div className="hero-stars" ref={starsRef}></div>
      <svg className="hero-mountains" viewBox="0 0 1400 120" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M0,120 L0,72 L140,18 L280,65 L460,8 L620,54 L780,0 L950,48 L1120,12 L1280,42 L1400,22 L1400,120 Z" fill="rgba(255,255,255,.03)"/>
        <path d="M0,120 L0,88 L175,48 L360,82 L560,30 L740,72 L930,24 L1100,64 L1280,36 L1400,55 L1400,120 Z" fill="rgba(255,255,255,.05)"/>
        <path d="M0,120 L0,100 L240,72 L480,94 L720,66 L960,88 L1200,60 L1400,82 L1400,120 Z" fill="rgba(255,255,255,.07)"/>
      </svg>
      <div className="hero-nebula"></div>
      <div className="hero-vignette"></div>
      <div className="hero-content">
        <div className="hero-badge"><span className="hero-badge-dot"></span>10,000+ Travelers Matched</div>
        <h1>Find Travel Companions for <em>Your Next Adventure</em></h1>
        <p className="hero-sub">Connect with verified, like-minded travelers. Split costs, share memories, and explore the world together.</p>
        <div className="hero-btns">
          <button className="btn-hero" onClick={()=>onNav("explore")}>Start Exploring ↗</button>
          <button className="btn-hero2" onClick={()=>onNav("mytrips")}>Add a Trip</button>
        </div>
        <div className="stats-row">
          <div className="stat-item"><div className="stat-num">{Number(counts.travelers).toLocaleString()}+</div><div className="stat-lbl">Travelers</div></div>
          <div className="stat-item"><div className="stat-num">{counts.destinations}+</div><div className="stat-lbl">Destinations</div></div>
          <div className="stat-item"><div className="stat-num">{counts.rating}★</div><div className="stat-lbl">Avg Rating</div></div>
          <div className="stat-item"><div className="stat-num">{counts.verified}%</div><div className="stat-lbl">Verified Users</div></div>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════
// HOME PAGE
// ══════════════════════════════════════════════════
function HomePage({ onNav, onToast }) {
  return (
    <div>
      <Hero onNav={onNav} onToast={onToast} />

      {/* How it works */}
      <div className="section">
        <div style={{textAlign:"center",marginBottom:"2.5rem"}}>
          <div className="section-tag">How it works</div>
          <div className="section-title">Three steps to your next adventure</div>
          <div className="section-sub" style={{margin:"0 auto"}}>No complexity. Create a profile, add your plan, and start connecting with travelers in minutes.</div>
        </div>
        <div className="steps">
          {[
            {n:1,title:"Create your profile",body:"Add your travel interests, budget range, and travel style so we can find your perfect match."},
            {n:2,title:"Add your travel plan",body:"Tell us where you're going, when, and what kind of experience you're looking for."},
            {n:3,title:"Find travel partners",body:"Browse matched companions, chat in real-time, and plan your perfect trip together."},
          ].map(s=>(
            <div key={s.n} className="step-card">
              <div className="step-num">{s.n}</div>
              <h3>{s.title}</h3><p>{s.body}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <div className="section" style={{paddingTop:0}}>
        <div style={{textAlign:"center",marginBottom:"2rem"}}>
          <div className="section-tag">Features</div>
          <div className="section-title">Everything you need to travel together</div>
          <div className="section-sub" style={{margin:"0 auto"}}>Built for the modern traveler — safe, smart, and social.</div>
        </div>
        <div className="features-grid">
          {[
            {ico:"🧭",color:"blue",title:"Smart Matching",body:"AI matches you on destination, dates, budget, travel style, and personality interests."},
            {ico:"💬",color:"cyan",title:"Real-time Chat",body:"Message instantly with emoji reactions, image sharing, and live location features."},
            {ico:"🗺️",color:"green",title:"Trip Planning",body:"Shared itineraries, interactive maps, and collaborative budget planning tools."},
            {ico:"🛡️",color:"blue",title:"Verified Profiles",body:"ID-verified users with community ratings, badges, and peer reviews you can trust."},
            {ico:"💸",color:"cyan",title:"Cost Splitting",body:"Save up to 40% on accommodation, transport, and activities with a matched companion."},
            {ico:"🚨",color:"green",title:"Safety First",body:"Emergency contacts, trusted companion check-ins, and instant report & block tools."},
          ].map((f,i)=>(
            <div key={i} className="feat">
              <div className={`feat-ico ${f.color}`}>{f.ico}</div>
              <h3>{f.title}</h3><p>{f.body}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Match Preview Scroll */}
      <div className="match-preview-section">
        <div className="match-preview-inner">
          <div style={{textAlign:"center",marginBottom:".5rem"}}>
            <div className="section-tag">Top Matches</div>
            <div className="section-title">Travelers looking for companions</div>
            <div className="section-sub" style={{margin:"0 auto"}}>Browse some of today's best matches. Scroll to explore more.</div>
          </div>
          <div className="match-scroll-wrap" style={{overflowX:"auto",marginTop:"1.75rem",paddingBottom:"1rem"}}>
            <div className="match-scroll-row">
              {miniMatchCards.map((c,i)=>(
                <div key={i} className="mpc">
                  <div className="mpc-photo">
                    <img src={c.img} alt={c.name} />
                    <div className="mpc-pct">{c.pct}</div>
                    <div style={{position:"absolute",bottom:"8px",left:"8px",width:"32px",height:"32px",borderRadius:"50%",border:"2px solid #fff",overflow:"hidden",boxShadow:"0 2px 6px rgba(0,0,0,.4)"}}>
                      <img src={c.face} style={{width:"100%",height:"100%",objectFit:"cover"}} alt="" />
                    </div>
                  </div>
                  <div className="mpc-body">
                    <div className="mpc-name">{c.name}</div>
                    <div className="mpc-dest">{c.dest}</div>
                    <div className="mpc-tags">{c.tags.map((t,j)=><span key={j} className="mpc-tag">{t}</span>)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div style={{textAlign:"center",marginTop:"1.75rem"}}>
            <button className="btn-hero" onClick={()=>onNav("explore")} style={{padding:"12px 28px",fontSize:"13px"}}>View All Travelers →</button>
          </div>
        </div>
      </div>

      {/* Destinations Marquee */}
      <div className="destinations-section">
        <div className="dest-head">
          <div className="section-tag">Destinations</div>
          <div className="section-title">Where will you go next?</div>
          <div className="section-sub" style={{margin:"0 auto"}}>From Himalayan peaks to Balinese beaches — find companions for every corner of the world.</div>
        </div>
        <div className="marquee-outer">
          <div className="marquee-track">
            <div className="marquee-row">
              {[...destinations,...destinations].map((d,i)=>(
                <div key={i} className="dest-card">
                  <img className="dest-img" src={d.img} alt={d.name} />
                  <div className="dest-overlay"></div>
                  <div className="dest-info">
                    <span className="dest-flag">{d.flag}</span>
                    <span className="dest-name">{d.name}</span>
                    <span className="dest-country">{d.country}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="marquee-fade-left"></div>
          <div className="marquee-fade-right"></div>
        </div>
      </div>

      {/* CTA */}
      <div className="cta-band">
        <h2>Ready to find your<br/><em>perfect travel companion?</em></h2>
        <p>Join 12,000+ verified travelers already using TripMate — completely free to start.</p>
        <button className="btn-white" onClick={()=>onNav("profile")}>Join now — it's free ✨</button>
      </div>

      {/* Footer */}
      <footer>
        <div className="footer-inner">
          <div className="footer-grid">
            <div className="footer-brand">
              <div className="logo" style={{color:"#fff",fontSize:"20px"}}>trip<span>mate</span></div>
              <p>Find travel companions who match your destination, budget, and vibe. Safe, smart, and social.</p>
              <div className="social-links">
                <div className="soc">𝕏</div><div className="soc">in</div><div className="soc">📷</div><div className="soc">▶</div>
              </div>
            </div>
            <div className="footer-col">
              <h4>Product</h4>
              <a onClick={()=>onNav("explore")}>Find Companions</a>
              <a onClick={()=>onNav("mytrips")}>Add a Trip</a>
              <a onClick={()=>onNav("matches")}>My Matches</a>
              <a onClick={()=>onNav("chat")}>Messages</a>
            </div>
            <div className="footer-col">
              <h4>Company</h4>
              <a>About</a><a>Blog</a><a>Careers</a><a>Contact</a>
            </div>
            <div className="footer-col">
              <h4>Legal</h4>
              <a>Privacy Policy</a><a>Terms of Use</a><a>Cookie Policy</a><a>Safety Guidelines</a>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© 2026 TripMate, Inc. All rights reserved.</span>
            <span>Made with ❤️ for solo travelers worldwide</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ══════════════════════════════════════════════════
// EXPLORE PAGE
// ══════════════════════════════════════════════════
function ExplorePage({ onToast }) {
  const [activeFilter, setActiveFilter] = useState("All");
  const filters = ["All","🏔 Adventure","🏖 Beach","🎒 Backpacking","🍜 Food & Culture","💼 Budget","✨ Luxury","🚗 Road Trip","🌿 Nature"];
  return (
    <div>
      <div className="explore-header">
        <h2>Explore Trips</h2>
        <p>Browse travelers looking for companions — find your perfect match today.</p>
      </div>
      <div className="explore-search-bar">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{color:"var(--ink4)",flexShrink:0}}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input className="explore-search-input" placeholder="Search by destination, traveler, or interest..." />
        <select className="explore-sort">
          <option>Sort: Best Match</option>
          <option>Sort: Newest</option>
          <option>Sort: Budget ↑</option>
          <option>Sort: Departure Date</option>
        </select>
      </div>
      <div className="explore-filters">
        {filters.map(f=>(
          <div key={f} className={`filter-pill ${activeFilter===f?"active":""}`} onClick={()=>setActiveFilter(f)}>{f}</div>
        ))}
      </div>
      <div className="cards-grid">
        {matchCards.map((c,i)=>(
          <div key={i} className="match-card">
            <div className="card-photo" style={{padding:0}}>
              <img src={c.img} alt={c.name} />
              <div className="match-pct">{c.pct}</div>
              <div className="verified-badge">✓ Verified</div>
            </div>
            <div className="card-body">
              <div className="card-name-row">
                <img src={c.avatar} className="card-avatar" alt={c.name} />
                <div><div className="card-name">{c.name}</div><div className="card-dest">Going to <span>{c.dest}</span></div></div>
              </div>
              <div className="card-meta">
                <div className="meta-item"><strong>{c.budget}</strong>Budget</div>
                <div className="meta-item"><strong>{c.dates}</strong>Dates</div>
                <div className="meta-item"><strong>{c.spots}</strong>Spots</div>
              </div>
              <div className="card-tags">{c.tags.map((t,j)=><span key={j} className="ctag">{t}</span>)}</div>
              <div className="card-btns">
                <button className="btn-view" onClick={()=>onToast(`Viewing ${c.name.split(",")[0]}'s profile...`)}>View Profile</button>
                <button className="btn-connect" onClick={()=>onToast(`Connection request sent to ${c.name.split(",")[0]}! 🎉`)}>Connect</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════
// MY TRIPS PAGE
// ══════════════════════════════════════════════════
function MyTripsPage({ onNav, onToast }) {
  const [view, setView] = useState("list");
  const [activeTab, setActiveTab] = useState("All");
  const [tripStep, setTripStep] = useState(1);
  const [budget, setBudget] = useState(8000);
  const [selectedStyles, setSelectedStyles] = useState(["🎒 Backpacking"]);
  const [selectedInterests, setSelectedInterests] = useState(["🏔 Trekking","❄️ Snow Sports"]);
  const [budgetIncludes, setBudgetIncludes] = useState(["🏨 Accommodation","🚌 Transport"]);

  const trips = [
    {banner:"tb1",img:"https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=800&q=80",status:"ts-planning",statusTxt:"Planning 🗓",title:"Manali, HP",meta:["📅 Jun 10–15, 2026","💰 ₹8,000 budget/person","👤 0/2 companions"],companions:[],companionLabel:"Looking for companions...",tags:["🏔 Trekking","📸 Photography","❄️ Snow Sports","🏕 Camping"]},
    {banner:"tb2",img:"https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800&q=80",status:"ts-confirmed",statusTxt:"Confirmed ✓",title:"Goa, India",meta:["📅 Jul 5–12, 2026","💰 ₹5,500 budget/person","👤 1/2 companions"],companions:[{img:"https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=60&q=80"}],companionLabel:"Sara K. is joining you! 🎉",companionColor:"var(--success)",tags:["🏖 Beaches","🍜 Food","🌅 Sunsets","🥤 Nightlife"]},
    {banner:"tb3",img:"https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&q=80",status:"ts-upcoming",statusTxt:"Upcoming",title:"Tokyo, Japan",meta:["📅 Aug 2026","💰 ₹45,000 budget/person","👤 0/2 companions"],companions:[],companionLabel:"Finding matches... ⏳",tags:["🎌 Culture","🍱 Foodie","🛍 Shopping","🗼 Sightseeing"]},
  ];

  const toggleStyle = (s) => setSelectedStyles(p=>p.includes(s)?p.filter(x=>x!==s):[...p,s]);
  const toggleInterest = (s) => setSelectedInterests(p=>p.includes(s)?p.filter(x=>x!==s):[...p,s]);
  const toggleBudget = (s) => setBudgetIncludes(p=>p.includes(s)?p.filter(x=>x!==s):[...p,s]);

  const goStep = (n) => setTripStep(n);

  if (view === "add") return (
    <div>
      <div className="add-trip-page">
        <div style={{display:"flex",alignItems:"center",gap:"1rem",marginBottom:"1.5rem"}}>
          <button onClick={()=>setView("list")} style={{width:"34px",height:"34px",borderRadius:"9px",border:"1px solid var(--border)",background:"var(--bg)",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:"var(--ink3)",flexShrink:0,fontSize:"16px"}}>←</button>
          <div>
            <h2 style={{fontFamily:"'Fraunces',serif",fontSize:"22px",fontWeight:700,color:"var(--ink)",letterSpacing:"-0.02em"}}>Add a New Trip</h2>
            <p style={{fontSize:"13px",color:"var(--ink3)",marginTop:"2px"}}>Tell us about your travel plans to find the perfect companion.</p>
          </div>
        </div>

        {/* Step progress */}
        <div className="step-progress">
          {[1,2,3,4].map((n,i)=>(
            <div key={n} style={{display:"flex",flex:n<4?"1":"auto",alignItems:"center"}}>
              <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:"5px"}}>
                <div className={`sp-circle ${tripStep===n?"active":""} ${tripStep>n?"done":""}`}>{tripStep>n?"✓":n}</div>
                <div className={`sp-label ${tripStep===n?"active":""} ${tripStep>n?"done":""}`}>{["Destination","Dates","Budget","Interests"][i]}</div>
              </div>
              {n<4 && <div className={`sp-line ${tripStep>n?"done":""}`}></div>}
            </div>
          ))}
        </div>

        {/* Step 1 */}
        {tripStep===1 && <div className="step-panel active">
          <div className="add-card">
            <div className="add-form-group"><label>Where are you going?</label><input type="text" className="add-input" defaultValue="Manali, HP" placeholder="e.g. Manali, Himachal Pradesh" /></div>
            <div className="add-form-group"><label>Trip title</label><input type="text" className="add-input" defaultValue="Himalayan Trek & Snow Adventure" /></div>
            <div className="add-form-group"><label>Travel style</label>
              <div className="style-grid">
                {["🎒 Backpacking","✨ Luxury","🏕 Camping","🏨 Hotel"].map(s=>(
                  <div key={s} className={`style-pill ${selectedStyles.includes(s)?"selected":""}`} onClick={()=>toggleStyle(s)}>{s}</div>
                ))}
              </div>
            </div>
            <div className="add-form-group" style={{marginBottom:0}}><label>Companions needed</label>
              <select className="add-input"><option>1 companion</option><option selected>2 companions</option><option>3 companions</option><option>4+ companions</option></select>
            </div>
          </div>
          <div className="step-nav"><div></div><button className="btn-next" onClick={()=>goStep(2)}>Next: Dates →</button></div>
        </div>}

        {/* Step 2 */}
        {tripStep===2 && <div className="step-panel active">
          <div className="add-card">
            <div className="add-form-group"><label>Travel dates</label>
              <div className="add-input-row">
                <div><div style={{fontSize:"11px",color:"var(--ink3)",marginBottom:"4px"}}>Start date</div><input type="date" className="add-input" defaultValue="2026-06-10" /></div>
                <div><div style={{fontSize:"11px",color:"var(--ink3)",marginBottom:"4px"}}>End date</div><input type="date" className="add-input" defaultValue="2026-06-15" /></div>
              </div>
            </div>
            <div className="add-form-group"><label>Trip duration</label><input type="text" className="add-input" defaultValue="6 days / 5 nights" /></div>
            <div className="add-form-group" style={{marginBottom:0}}><label>Date flexibility</label>
              <select className="add-input"><option>Exact dates only</option><option selected>±2 days flexibility</option><option>±1 week flexibility</option><option>Very flexible</option></select>
            </div>
          </div>
          <div className="step-nav"><button className="btn-prev" onClick={()=>goStep(1)}>← Back</button><button className="btn-next" onClick={()=>goStep(3)}>Next: Budget →</button></div>
        </div>}

        {/* Step 3 */}
        {tripStep===3 && <div className="step-panel active">
          <div className="add-card">
            <div className="add-form-group"><label>Budget per person</label>
              <input type="range" className="budget-slider" min="1000" max="200000" value={budget} step="500" onChange={e=>setBudget(e.target.value)} />
              <div className="budget-display">₹{Number(budget).toLocaleString()}</div>
            </div>
            <div className="add-form-group" style={{marginBottom:0}}><label>Budget includes</label>
              <div className="style-grid">
                {["🏨 Accommodation","🚌 Transport","🍽 Food","🎟 Activities"].map(s=>(
                  <div key={s} className={`style-pill ${budgetIncludes.includes(s)?"selected":""}`} onClick={()=>toggleBudget(s)}>{s}</div>
                ))}
              </div>
            </div>
          </div>
          <div className="step-nav"><button className="btn-prev" onClick={()=>goStep(2)}>← Back</button><button className="btn-next" onClick={()=>goStep(4)}>Next: Interests →</button></div>
        </div>}

        {/* Step 4 */}
        {tripStep===4 && <div className="step-panel active">
          <div className="add-card">
            <div className="add-form-group"><label>Travel interests</label>
              <div className="interest-grid">
                {["🏔 Trekking","📸 Photography","❄️ Snow Sports","🍜 Local Food","🏕 Camping","🎭 Culture","🚗 Road Trip","🌅 Sunsets","🎵 Music","📚 History"].map(s=>(
                  <div key={s} className={`interest-pill ${selectedInterests.includes(s)?"selected":""}`} onClick={()=>toggleInterest(s)}>{s}</div>
                ))}
              </div>
            </div>
            <div className="add-form-group" style={{marginBottom:0}}><label>Additional notes</label>
              <textarea className="add-input" rows="3" defaultValue="Looking for someone who loves trekking and doesn't mind basic accommodation. Early morning person preferred!"></textarea>
            </div>
          </div>
          <div className="step-nav">
            <button className="btn-prev" onClick={()=>goStep(3)}>← Back</button>
            <button className="btn-next" onClick={()=>{onToast("Trip posted! Finding your matches... 🎉");setView("list");setTripStep(1)}}>Post Trip ✓</button>
          </div>
        </div>}
      </div>
    </div>
  );

  return (
    <div className="trips-page">
      <div className="trips-header">
        <div><h2>My Trips</h2><p>Manage your upcoming travel plans and companions.</p></div>
        <button className="btn-add" onClick={()=>setView("add")}>+ Add Trip</button>
      </div>
      <div className="trips-tabs">
        {["All","Planning","Confirmed","Completed"].map(t=>(
          <div key={t} className={`trip-tab ${activeTab===t?"active":""}`} onClick={()=>setActiveTab(t)}>{t}</div>
        ))}
      </div>
      <div className="trips-list">
        {trips.map((t,i)=>(
          <div key={i} className="trip-card">
            <div className={`trip-banner ${t.banner}`}>
              {t.img && <img className="trip-banner-img" src={t.img} alt={t.title} />}
              <div className={`trip-status ${t.status}`}>{t.statusTxt}</div>
              <div className="trip-title-banner">{t.title}</div>
            </div>
            <div className="trip-body">
              <div className="trip-meta">{t.meta.map((m,j)=><div key={j} className="trip-meta-item" dangerouslySetInnerHTML={{__html:m.replace(/\*\*(.*?)\*\*/g,"<strong>$1</strong>")}}></div>)}</div>
              <div className="trip-companions">
                {t.companions.map((c,j)=>(
                  <div key={j} className="companion-avatar" style={{overflow:"hidden",padding:0}}><img src={c.img} style={{width:"100%",height:"100%",objectFit:"cover"}} alt="" /></div>
                ))}
                <div className="companions-label" style={{color:t.companionColor||"var(--ink4)"}}>{t.companionLabel}</div>
              </div>
              <div className="trip-tags">{t.tags.map((tag,j)=><span key={j} className="ctag">{tag}</span>)}</div>
              <div className="trip-footer">
                <span style={{fontSize:"12px",color:"var(--ink3)"}}>Updated today</span>
                <div style={{display:"flex",gap:".5rem"}}>
                  <button className="btn-edit" onClick={()=>onToast("Edit trip opened")}>Edit</button>
                  <button className="btn-open-trip" onClick={()=>onToast("Opening trip details...")}>Open Trip →</button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════
// MATCHES PAGE
// ══════════════════════════════════════════════════
function MatchesPage({ onNav, onToast }) {
  const [activeTab, setActiveTab] = useState("All Matches (6)");
  const tabs = ["All Matches (6)","Pending (4)","Accepted (2)","Declined"];
  const [matchStates, setMatchStates] = useState({});

  const matches = [
    {img:"https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=100&q=80",name:"Ansh M., 21",sub:"Dehradun, UK · Backpacker 🎒",pct:"94%",trip:"Manali, HP · Jun 10–15",tags:["🏔 Trekking","📸 Photography","💰 Budget"]},
    {img:"https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80",name:"Sara K., 23",sub:"Mumbai, MH · Solo Traveler ✈️",pct:"89%",trip:"Goa, India · Jul 5–12",tags:["🏖 Beach","🍜 Food","🌅 Sunsets"]},
    {img:"https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80",name:"Rohan V., 25",sub:"Bangalore, KA · Verified ✓",pct:"82%",trip:"Tokyo, Japan · Aug 2026",tags:["🎌 Culture","🍱 Foodie","✨ Mid-range"]},
    {img:"https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=100&q=80",name:"Priya S., 22",sub:"Chennai, TN · Nature Lover 🌿",pct:"77%",trip:"Bali, Indonesia · Sep 2026",tags:["🌴 Nature","🎒 Backpacking","🧘 Wellness"]},
    {img:"https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=80",name:"Dev R., 24",sub:"Jaipur, RJ · Adventure Seeker 🏔",pct:"74%",trip:"Ladakh, India · Jul 2026",tags:["🏔 Trekking","🛺 Road Trip","💰 Budget"]},
    {img:"https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&q=80",name:"Nisha P., 26",sub:"Pune, MH · Art Enthusiast 🎨",pct:"71%",trip:"Barcelona, Spain · Oct 2026",tags:["🎨 Art","🏛 History","🌊 Coastal"]},
  ];

  return (
    <div className="matches-page">
      <div className="matches-header">
        <div><h2>Matches</h2><p>Travelers who match your upcoming trips — accept or decline to connect.</p></div>
        <div style={{display:"flex",alignItems:"center",gap:".5rem",background:"rgba(16,185,129,.1)",border:"1px solid rgba(16,185,129,.25)",borderRadius:"99px",padding:"6px 14px"}}>
          <div style={{width:"8px",height:"8px",borderRadius:"50%",background:"var(--success)",animation:"pulse 2s ease-in-out infinite"}}></div>
          <span style={{fontSize:"12px",fontWeight:600,color:"var(--success)"}}>6 new matches today</span>
        </div>
      </div>
      <div className="matches-tabs">
        {tabs.map(t=><div key={t} className={`match-tab ${activeTab===t?"active":""}`} onClick={()=>setActiveTab(t)}>{t}</div>)}
      </div>
      <div className="matches-grid">
        {matches.map((m,i)=>{
          const state = matchStates[i];
          return (
            <div key={i} className="match-req-card" style={{opacity:state==="declined"?.4:1}}>
              <div className="mrc-top">
                <div className="mrc-avatar"><img src={m.img} alt={m.name} /></div>
                <div className="mrc-info"><h4>{m.name}</h4><p>{m.sub}</p></div>
                <div className="mrc-match-pct">{m.pct}</div>
              </div>
              <div className="mrc-score-bar"><div className="mrc-score-fill" style={{width:m.pct}}></div></div>
              <div className="mrc-dest">Trip to <span>{m.trip.split("·")[0].trim()}</span> · {m.trip.split("·")[1]?.trim()}</div>
              <div className="mrc-tags">{m.tags.map((t,j)=><span key={j} className="mrc-tag">{t}</span>)}</div>
              <div className="mrc-btns">
                <button className="btn-accept" disabled={state==="accepted"} onClick={()=>{setMatchStates(p=>({...p,[i]:"accepted"}));onToast(`Matched with ${m.name.split(",")[0]}! 🎉`)}}>
                  {state==="accepted"?"✓ Accepted":"Accept"}
                </button>
                <button className="btn-decline" onClick={()=>{setMatchStates(p=>({...p,[i]:"declined"}));onToast("Request declined")}}>Decline</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════
// MESSAGES PAGE
// ══════════════════════════════════════════════════
function MessagesPage({ onNav, onToast }) {
  const [activeChat, setActiveChat] = useState(0);
  const [messages, setMessages] = useState([
    {type:"sep",text:"Today, March 22"},
    {type:"them",text:"Hey! Saw we matched for the Manali trip 🏔",time:"10:38 AM"},
    {type:"me",text:"Yes! Really excited. Have you been before?",time:"10:40 AM"},
    {type:"them",text:"First time! Planning to trek Hampta Pass. You in?",time:"10:41 AM"},
    {type:"me",text:"100%! I've heard it's incredible in June. 😍",time:"10:41 AM"},
    {type:"them",text:"When are you leaving? We could share a cab from Delhi 🚗",time:"10:42 AM"},
  ]);
  const [inputVal, setInputVal] = useState("");
  const msgsRef = useRef(null);

  useEffect(() => {
    if (msgsRef.current) msgsRef.current.scrollTop = msgsRef.current.scrollHeight;
  }, [messages]);

  const chats = [
    {cls:"ca",img:"https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=80&q=80",name:"Arjun T.",prev:"When are you planning to leave?",time:"10:42",unread:2,online:true,trip:"Manali trip · Jun 10"},
    {cls:"cb",img:"https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&q=80",name:"Sara K.",prev:"I was thinking we could share a cab...",time:"9:15",online:false,trip:"Goa trip · Jul 5"},
    {cls:"cc",img:"https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&q=80",name:"Rohan V.",prev:"Are you a light packer? 😄",time:"Yesterday",online:true,trip:"Tokyo trip · Aug"},
    {cls:"cd",img:"https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=80&q=80",name:"Priya S.",prev:"Found a great airbnb for both of us!",time:"Mon",unread:1,online:false,trip:"Bali trip · Sep"},
  ];

  const sendMsg = () => {
    if (!inputVal.trim()) return;
    const now = new Date();
    const time = now.toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"});
    setMessages(p=>[...p, {type:"me",text:inputVal.trim(),time}]);
    setInputVal("");
  };

  const activeC = chats[activeChat];

  return (
    <div className="chat-shell">
      <div className="chat-sidebar">
        <div className="chat-sidebar-header">
          <h3>Messages</h3>
          <span className="chat-new-btn" onClick={()=>onToast("New conversation started!")}>+ New</span>
        </div>
        <div className="chat-search"><input placeholder="🔍 Search messages..." /></div>
        <div className="chat-list">
          {chats.map((c,i)=>(
            <div key={i} className={`chat-item ${activeChat===i?"active":""}`} onClick={()=>setActiveChat(i)}>
              <div className={`chat-avatar ${c.cls}`}>
                <img src={c.img} alt={c.name} />
                {c.online && <div className="online-dot2"></div>}
              </div>
              <div className="chat-item-info">
                <div className="chat-item-name">{c.name}</div>
                <div className="chat-item-prev">{c.prev}</div>
              </div>
              <div className="chat-item-meta">
                <div className="chat-time">{c.time}</div>
                {c.unread && <div className="unread2">{c.unread}</div>}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="chat-main">
        <div className="chat-top">
          <div className={`chat-avatar ${activeC.cls}`} style={{width:"40px",height:"40px"}}>
            <img src={activeC.img} alt={activeC.name} />
          </div>
          <div>
            <div className="chat-top-name">{activeC.name}</div>
            <div className="chat-top-status">{activeC.online?"● Online":"○ Offline"} · {activeC.trip}</div>
          </div>
          <div className="chat-top-actions">
            <div className="chat-action-btn" onClick={()=>onNav("profile")}>👤</div>
            <div className="chat-action-btn" onClick={()=>onToast("Trip map loading...")}>🗺️</div>
            <div className="chat-action-btn" onClick={()=>onToast("More options...")}>⋯</div>
          </div>
        </div>
        <div className="chat-trip-banner">
          <span>🏔 Manali, HP</span>&nbsp;·&nbsp;Jun 10–15&nbsp;·&nbsp;₹8,000/person&nbsp;·&nbsp;
          <span style={{cursor:"pointer"}} onClick={()=>onToast("Opening trip planner...")}>View Trip →</span>
        </div>
        <div className="messages-area" ref={msgsRef}>
          {messages.map((m,i)=>(
            m.type==="sep"
              ? <div key={i} className="msg-date-sep">{m.text}</div>
              : <div key={i} className={`msg ${m.type}`}>{m.text}<div className="msg-time">{m.time}</div></div>
          ))}
        </div>
        <div className="chat-input-bar">
          <div className="chat-tools">
            {["😊","📷","📍","🗺️"].map((t,i)=><div key={i} className="chat-tool-btn" onClick={()=>onToast("Feature coming soon!")}>{t}</div>)}
          </div>
          <div className="chat-input-row">
            <input className="msg-input" placeholder="Type a message..." value={inputVal} onChange={e=>setInputVal(e.target.value)} onKeyDown={e=>e.key==="Enter"&&sendMsg()} />
            <div className="send-btn" onClick={sendMsg}>➤</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════
// PROFILE PAGE
// ══════════════════════════════════════════════════
function ProfilePage({ onToast }) {
  const [interests, setInterests] = useState(["🏔 Trekking","📸 Photography","🍜 Food","🌅 Sunsets","🎵 Music","🏕 Camping"]);
  const allInterests = ["🏔 Trekking","📸 Photography","🍜 Food","🌅 Sunsets","🎵 Music","🏕 Camping","🎭 Culture","🏖 Beach","🌴 Nature","🚗 Road Trip","🏛 History","🧘 Wellness"];
  const [travelStyle, setTravelStyle] = useState("🎒 Backpacker");

  return (
    <div className="profile-page">
      <div className="profile-grid">
        <div>
          <div className="profile-card-wrap">
            <div style={{height:"130px",overflow:"hidden",position:"relative",borderRadius:"var(--radius-xl) var(--radius-xl) 0 0"}}>
              <img src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=700&q=85" alt="cover" style={{width:"100%",height:"100%",objectFit:"cover",display:"block",filter:"brightness(.75)"}} />
            </div>
            <div className="profile-cover-body">
              <div className="profile-avatar-lg" style={{cursor:"pointer"}} onClick={()=>onToast("Click to change photo")}>
                <span style={{fontSize:"34px"}}>🧑</span>
              </div>
              <div className="profile-name-row">
                <div className="profile-name">Ansh Shukla</div>
                <span className="verified-tag">✓ Verified</span>
                <span className="pro-tag">Pro</span>
              </div>
              <div className="profile-tagline">Adventure seeker · Dehradun, India 🇮🇳</div>
            </div>
            <div className="profile-stats2">
              {[{n:"12",l:"Trips"},{n:"48",l:"Matches"},{n:"4.9★",l:"Rating"},{n:"28",l:"Reviews"}].map((s,i)=>(
                <div key={i} className="ps2-item"><div className="ps2-num">{s.n}</div><div className="ps2-lbl">{s.l}</div></div>
              ))}
            </div>
          </div>
        </div>

        <div className="profile-sections">
          <div className="profile-section-card">
            <h3>✍️ About Me</h3>
            <textarea className="profile-bio-text" rows="4" defaultValue="Adventure seeker and photography enthusiast. I love trekking in the Himalayas, exploring new cuisines, and connecting with fellow travelers. Always looking for meaningful experiences over tourist traps. Prefer budget-conscious travel but don't compromise on safety." />
            <div className="profile-actions-row" style={{marginTop:"1rem"}}>
              <button className="btn-save" onClick={()=>onToast("Profile saved! 💾")}>Save Changes</button>
              <button className="btn-edit" onClick={()=>onToast("Editing mode active")}>Edit Profile</button>
            </div>
          </div>

          <div className="profile-section-card">
            <h3>🎯 Travel Interests</h3>
            <div className="interest-tags-profile">
              {allInterests.map((t,i)=>(
                <div key={i} className={`int-tag-p ${interests.includes(t)?"active":""}`} onClick={()=>setInterests(p=>p.includes(t)?p.filter(x=>x!==t):[...p,t])}>{t}</div>
              ))}
            </div>
          </div>

          <div className="profile-section-card">
            <h3>🎒 Travel Style</h3>
            <div className="travel-style-opts">
              {[{ico:"🎒",lbl:"Backpacker"},{ico:"✨",lbl:"Comfort"},{ico:"🏨",lbl:"Luxury"},{ico:"🏕",lbl:"Camping"},{ico:"🌍",lbl:"Explorer"},{ico:"🏃",lbl:"Adventure"}].map((s,i)=>(
                <div key={i} className={`ts-opt ${travelStyle===`${s.ico} ${s.lbl}`?"active":""}`} onClick={()=>setTravelStyle(`${s.ico} ${s.lbl}`)}>
                  <div className="ts-ico">{s.ico}</div><div className="ts-lbl">{s.lbl}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="profile-section-card">
            <h3>🛡️ Safety & Verification <span className="vbadge">ID Verified</span></h3>
            <div style={{display:"flex",flexDirection:"column",gap:".6rem"}}>
              {[
                {ico:"📧",txt:"Email Verified",sub:"ansh@tripmate.app"},
                {ico:"📱",txt:"Phone Verified",sub:"+91 98765 43210"},
                {ico:"🪪",txt:"ID Verification",sub:"Government ID verified"},
                {ico:"🚨",txt:"Emergency Contact",sub:"Add an emergency contact"},
              ].map((s,i)=>(
                <button key={i} className="safety-btn" onClick={()=>onToast("Opening safety settings...")}>
                  <span style={{fontSize:"16px"}}>{s.ico}</span>
                  <div><div style={{fontWeight:600,fontSize:"13px"}}>{s.txt}</div><div style={{fontSize:"11px",color:"var(--ink4)",marginTop:"1px"}}>{s.sub}</div></div>
                  <span style={{marginLeft:"auto",fontSize:"12px",color:"var(--blue)"}}>→</span>
                </button>
              ))}
            </div>
          </div>

          <div className="profile-section-card">
            <h3>⭐ Reviews (4)</h3>
            {[
              {img:"https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=60&q=80",name:"Sara K.",stars:"★★★★★",text:"Amazing travel companion! Very organized and considerate. Made our Goa trip unforgettable. Highly recommend!"},
              {img:"https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&q=80",name:"Rohan V.",stars:"★★★★★",text:"Ansh is a great person to travel with. Knows the best local spots, very budget-conscious and safety-aware."},
            ].map((r,i)=>(
              <div key={i} className="review-item">
                <div className="review-top">
                  <div className="review-avatar"><img src={r.img} alt={r.name} /></div>
                  <div className="review-name">{r.name}</div>
                  <div className="review-stars">{r.stars}</div>
                </div>
                <div className="review-text">{r.text}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════
// DEVELOPERS PAGE
// ══════════════════════════════════════════════════
function DevelopersPage({ onToast }) {
  const devs = [
    {initials:"AS",grad:"linear-gradient(135deg,#1e3a5f,#2563eb,#06b6d4)",name:"Ansh Shukla",role:"UI/UX Developer"},
    {initials:"SK",grad:"linear-gradient(135deg,#064e3b,#059669,#34d399)",name:"Saurav Kumar",role:"Database Engineer"},
    {initials:"VM",grad:"linear-gradient(135deg,#4c1d95,#7c3aed,#a78bfa)",name:"Vedant Manori",role:"Backend Engineer"},
    {initials:"RS",grad:"linear-gradient(135deg,#7f1d1d,#dc2626,#f87171)",name:"Rajat Sisodia",role:"Authentication & API"},
  ];
  return (
    <div style={{padding:"2rem 1.5rem",maxWidth:"780px",margin:"0 auto"}}>
      <div style={{textAlign:"center",marginBottom:"4rem"}}>
        <div style={{display:"inline-flex",alignItems:"center",gap:"8px",background:"rgba(37,99,235,.1)",border:"1px solid rgba(37,99,235,.2)",color:"var(--blue)",fontSize:"11px",fontWeight:700,padding:"6px 16px",borderRadius:"99px",letterSpacing:".08em",textTransform:"uppercase",marginBottom:"1.5rem"}}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
          Built with ❤️ in India
        </div>
        <h1 style={{fontFamily:"'DM Serif Display','Fraunces',serif",fontSize:"clamp(32px,5vw,52px)",fontWeight:400,color:"var(--ink)",letterSpacing:"-0.03em",lineHeight:1.1,marginBottom:"1rem"}}>Meet the Team</h1>
        <p style={{fontSize:"16px",color:"var(--ink3)",maxWidth:"480px",margin:"0 auto",lineHeight:1.75}}>The four engineers who dreamed up, designed, and shipped TripMate from scratch.</p>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:"1.25rem",marginBottom:"3rem"}}>
        {devs.map((d,i)=>(
          <div key={i} className="dev-card" onClick={()=>onToast(`Message sent to ${d.name.split(" ")[0]}! 📩`)}>
            <div className="dev-avatar" style={{background:d.grad}}>{d.initials}</div>
            <div className="dev-info"><div className="dev-name">{d.name}</div><div className="dev-role">{d.role}</div></div>
            <div className="dev-arrow">→</div>
          </div>
        ))}
      </div>
      <div style={{background:"var(--white)",border:"1px solid var(--border)",borderRadius:"var(--radius-xl)",padding:"2.5rem",textAlign:"center",boxShadow:"var(--shadow-sm)"}}>
        <div style={{fontSize:"28px",marginBottom:"1rem"}}>✉️</div>
        <h3 style={{fontFamily:"'DM Serif Display','Fraunces',serif",fontSize:"22px",fontWeight:400,color:"var(--ink)",marginBottom:".5rem",letterSpacing:"-0.02em"}}>Have a bug or idea?</h3>
        <p style={{fontSize:"14px",color:"var(--ink3)",marginBottom:"1.5rem",maxWidth:"380px",marginLeft:"auto",marginRight:"auto"}}>We'd love to hear from you. Drop us a message and we'll get back within 24 hours.</p>
        <div style={{display:"flex",gap:".75rem",justifyContent:"center",flexWrap:"wrap"}}>
          <button onClick={()=>onToast("Email client opened! 📧")} style={{padding:"11px 24px",borderRadius:"10px",fontSize:"13px",fontWeight:700,cursor:"pointer",background:"linear-gradient(135deg,#2563eb,#06b6d4)",color:"#fff",border:"none",transition:"all .2s",boxShadow:"0 4px 14px rgba(37,99,235,.3)",fontFamily:"'Plus Jakarta Sans',sans-serif"}}>📧 Send us an Email</button>
          <button onClick={()=>onToast("GitHub opening... 🐙")} style={{padding:"11px 24px",borderRadius:"10px",fontSize:"13px",fontWeight:700,cursor:"pointer",background:"var(--bg)",border:"1px solid var(--border)",color:"var(--ink2)",transition:"all .2s",fontFamily:"'Plus Jakarta Sans',sans-serif"}}>🐙 View on GitHub</button>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════
// MAIN APP
// ══════════════════════════════════════════════════
export default function TripMate() {
  const [authed, setAuthed] = useState(false);
  const [welcomeMsg, setWelcomeMsg] = useState("");
  const [activePage, setActivePage] = useState("home");
  const [darkMode, setDarkMode] = useState(true);
  const [toastMsg, setToastMsg] = useState("");
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimer = useRef(null);

  useEffect(() => {
    if (darkMode) {
      document.body.classList.add("dark");
    } else {
      document.body.classList.remove("dark");
    }
  }, [darkMode]);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setToastVisible(true);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastVisible(false), 2800);
  }, []);

  const handleLogin = (msg) => {
    setAuthed(true);
    setWelcomeMsg(msg);
    setTimeout(() => showToast(msg), 100);
  };

  const handleLogout = () => {
    showToast("Signed out successfully. See you soon! 👋");
    setTimeout(() => setAuthed(false), 900);
  };

  const navTo = (page) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const pages = {
    home: <HomePage onNav={navTo} onToast={showToast} />,
    explore: <ExplorePage onToast={showToast} />,
    mytrips: <MyTripsPage onNav={navTo} onToast={showToast} />,
    matches: <MatchesPage onNav={navTo} onToast={showToast} />,
    chat: <MessagesPage onNav={navTo} onToast={showToast} />,
    profile: <ProfilePage onToast={showToast} />,
    developers: <DevelopersPage onToast={showToast} />,
  };

  return (
    <>
      <GlobalStyles />
      {!authed && <AuthScreen onLogin={handleLogin} />}
      {authed && (
        <div className="app-shell">
          <Nav
            activePage={activePage}
            onNav={navTo}
            darkMode={darkMode}
            onToggleDark={() => setDarkMode(d => !d)}
            onLogout={handleLogout}
            onToast={showToast}
          />
          <div className={`page active`} key={activePage}>
            {pages[activePage]}
          </div>
          <div className={`toast ${toastVisible ? "show" : ""}`}>{toastMsg}</div>
        </div>
      )}
    </>
  );
}
