import"./modulepreload-polyfill-B5Qt9EMX.js";/* empty css            *//* empty css            */import{C as h}from"./Cursor-CVCd0eU-.js";const k=`
  <svg class="peek-svg" viewBox="0 0 288 192" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="288" height="192" fill="#10141a"/>
    <g stroke="rgba(238,236,230,0.08)" stroke-width="1">
      <line x1="0" y1="96" x2="288" y2="96"/>
      <line x1="144" y1="0" x2="144" y2="192"/>
      <circle cx="144" cy="96" r="64"/>
    </g>
    <g stroke="rgba(50,197,212,0.55)" stroke-width="1.2">
      <path d="M16 56 Q144 64 254 96"/>
      <path d="M16 76 Q144 80 254 96"/>
      <path d="M16 116 Q144 112 254 96"/>
      <path d="M16 136 Q144 128 254 96"/>
    </g>
    <circle cx="144" cy="96" r="18" fill="#080a0d" stroke="var(--accent)" stroke-width="1.4"/>
    <rect x="250" y="92" width="8" height="8" transform="rotate(45 254 96)" fill="#eeece6"/>
  </svg>`,y=`
  <svg class="peek-svg" viewBox="0 0 288 192" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="288" height="192" fill="#10141a"/>
    <g stroke="rgba(238,236,230,0.1)" stroke-width="1">
      <circle cx="144" cy="96" r="76"/>
      <circle cx="144" cy="96" r="54"/>
      <ellipse cx="144" cy="96" rx="106" ry="26" transform="rotate(-14 144 96)"/>
    </g>
    <circle cx="144" cy="96" r="34" fill="#080a0d" stroke="var(--accent)" stroke-width="1.5"/>
    <path d="M144 62 A34 34 0 0 1 178 96 L144 96 Z" fill="rgba(50,197,212,0.18)" stroke="rgba(238,236,230,0.35)" stroke-width="1"/>
  </svg>`,u=`
  <svg class="peek-svg" viewBox="0 0 288 192" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="288" height="192" fill="#FCF5E8"/>
    <g stroke="rgba(68,32,12,0.12)" stroke-width="1">
      <circle cx="144" cy="96" r="66" stroke-dasharray="3 5"/>
      <ellipse cx="144" cy="152" rx="68" ry="14" fill="#F4E5CA"/>
      <line x1="68" y1="36" x2="68" y2="152" stroke="rgba(240,138,22,0.55)"/>
      <line x1="62" y1="36" x2="74" y2="36" stroke="rgba(240,138,22,0.55)"/>
      <line x1="62" y1="94" x2="74" y2="94" stroke="rgba(240,138,22,0.55)"/>
      <line x1="62" y1="152" x2="74" y2="152" stroke="rgba(240,138,22,0.55)"/>
    </g>
    <ellipse cx="144" cy="108" rx="30" ry="24" fill="#FDDEC0" stroke="#44200C" stroke-width="2.5"/>
    <circle cx="133" cy="109" r="3" fill="#44200C"/>
    <circle cx="155" cy="109" r="3" fill="#44200C"/>
    <ellipse cx="123" cy="115" rx="5" ry="3.2" fill="#FDA7A0"/>
    <ellipse cx="165" cy="115" rx="5" ry="3.2" fill="#FDA7A0"/>
    <path d="M139 114 Q144 118 149 114" stroke="#44200C" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M108 82 C104 62 122 50 144 50 C166 50 184 62 180 82 C170 88 118 88 108 82 Z" fill="#FC990D" stroke="#44200C" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M126 52 Q132 58 134 65 M152 51 Q158 57 160 64" stroke="#44200C" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M119 60 C110 66 112 76 126 77" stroke="#FFFDF7" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`,m=[{href:"./range/",title:"Mini-Games",desc:"Playable physics puzzles with real rules to discover by hand: Resonance’s singing Chladni safe and Caustic’s gravitational lens forging.",tags:["Games","Chladni sand","Gravitational optics","Procedural audio"],year:"2026",status:"Active",peek:{svg:k}},{href:"./visions/",title:"Visions",desc:"Three photomanipulation plates suspended in a dark volume. Scroll dollies the camera cleanly through the depth surface of each image.",tags:["WebGL","Depth shader","Scroll rig"],year:"2026",status:"Live",peek:{image:"./visions/1.jpeg"}},{href:"./vows/",title:"Vows",desc:"Eight bespoke interactive wedding invitations — from a red-thread cinema scroll and explorable apartment to a backlit botanical folio and spellbook.",tags:["8 editions","Interaction design","Canvas & WebGL","Procedural audio"],year:"2026",status:"Live",peek:{image:"./vows/home/plates/landing.jpg"}},{href:"./lab/",title:"Lab",desc:"Interactive WebGL physics playground: two hundred thousand embers, fluid ink, kinetic type, a ray-traced gravastar, and sculptable magnetic ferrofluid.",tags:["GPGPU","Geodesics","Fluid sim","Signed distance"],year:"2026",status:"Growing",peek:{svg:y}},{href:"./atelier/",title:"Atelier",desc:"Interactive 2.5D character creation studio — spin Elise across 360° with spring hair physics, 15 expressions, 6 hairstyles, 4 outfits, 9 Cozy Bread Cookie poses, and layered SVG / PDF / EPS / PNG export.",tags:["Character studio","2.5D mesh rig","SVG / PDF / EPS","Spring physics"],year:"2026",status:"Active",peek:{svg:u}}];function v(){const p=document.getElementById("works"),t=document.getElementById("peek");m.forEach((e,a)=>{const s=document.createElement("a");s.className="work",s.href=e.href,s.dataset.index=a,s.innerHTML=`
      <span class="w-no">0${a+1}</span>
      <span class="w-main">
        <span class="w-title">${e.title}</span>
        <span class="w-desc">${e.desc}</span>
        <span class="w-tags">${e.tags.map(l=>`<span>${l}</span>`).join("")}</span>
      </span>
      <span class="w-side">
        <span>${e.year}</span>
        <span class="w-status ${["Live","Active"].includes(e.status)?"":"dim"}">${e.status}</span>
      </span>
    `,p.appendChild(s);const i=document.createElement("div");i.className="peek-pane",e.peek.image?i.style.backgroundImage=`url(${e.peek.image})`:e.peek.svg&&(i.innerHTML=e.peek.svg),t.appendChild(i),s.addEventListener("mouseenter",()=>{t.classList.add("on"),[...t.children].forEach((l,g)=>l.classList.toggle("show",g===a))}),s.addEventListener("mouseleave",()=>t.classList.remove("on")),setTimeout(()=>s.classList.add("in"),80+a*50)});let r=0,n=0,o=0,c=0;window.addEventListener("mousemove",e=>{o=e.clientX,c=e.clientY},{passive:!0}),function e(){r+=(o-r)*.14,n+=(c-n)*.14,t.style.left=`${r+28}px`,t.style.top=`${n-96}px`,requestAnimationFrame(e)}()}function d(){new h,v()}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",d):d();
