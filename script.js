gsap.registerPlugin(ScrollTrigger);

const loader = document.querySelector(".loader");
const loaderBar = document.querySelector(".loader-line span");
const loaderCount = document.querySelector(".loader-count");
const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isCoarsePointer = window.matchMedia("(hover: none), (pointer: coarse)").matches;

function startSite(){
  const tl = gsap.timeline();
  tl.to(loaderBar,{width:"100%",duration:1.2,ease:"power2.inOut",onUpdate(){
    loaderCount.textContent = String(Math.round(this.progress()*100)).padStart(2,"0");
  }})
  .to(loader,{yPercent:-100,duration:.9,ease:"power4.inOut"})
  .from(".hero .reveal",{y:50,opacity:0,stagger:.08,duration:1,ease:"power4.out"},"-=.45")
  .from(".hero-topline,.hero-bottom",{opacity:0,duration:.8},"-=.5");
}
window.addEventListener("load",()=>prefersReduced ? loader.remove() : startSite());

const cursorDot = document.querySelector(".cursor-dot");
const cursorRing = document.querySelector(".cursor-ring");
let mx=innerWidth/2,my=innerHeight/2,rx=mx,ry=my;
window.addEventListener("pointermove",e=>{
  mx=e.clientX; my=e.clientY;
  cursorDot.style.left=mx+"px"; cursorDot.style.top=my+"px";
});
gsap.ticker.add(()=>{
  rx += (mx-rx)*.16; ry += (my-ry)*.16;
  cursorRing.style.left=rx+"px"; cursorRing.style.top=ry+"px";
});

document.querySelectorAll(".magnetic").forEach(el=>{
  el.addEventListener("pointerenter",()=>cursorRing.classList.add("hover"));
  el.addEventListener("pointerleave",()=>{
    cursorRing.classList.remove("hover");
    gsap.to(el,{x:0,y:0,duration:.45,ease:"elastic.out(1,.5)"});
  });
  el.addEventListener("pointermove",e=>{
    const r=el.getBoundingClientRect();
    gsap.to(el,{x:(e.clientX-r.left-r.width/2)*.16,y:(e.clientY-r.top-r.height/2)*.16,duration:.35});
  });
});

const clock = document.getElementById("clock");
function updateClock(){
  const d=new Date();
  clock.textContent=[d.getHours(),d.getMinutes(),d.getSeconds()].map(x=>String(x).padStart(2,"0")).join(":");
}
updateClock(); setInterval(updateClock,1000);

if(!prefersReduced){
  gsap.to(".hero-video",{scale:1.08,yPercent:8,ease:"none",scrollTrigger:{trigger:".hero",start:"top top",end:"bottom top",scrub:true}});
  gsap.to(".hero-title",{yPercent:-20,opacity:.45,ease:"none",scrollTrigger:{trigger:".hero",start:"top top",end:"bottom top",scrub:true}});
  gsap.utils.toArray(".giant-copy,.about h2,.contact-main p").forEach(el=>{
    gsap.from(el,{y:80,opacity:0,duration:1.2,ease:"power4.out",scrollTrigger:{trigger:el,start:"top 85%"}});
  });
  gsap.utils.toArray(".project").forEach((p,i)=>{
    gsap.from(p,{y:80,opacity:0,duration:1.1,ease:"power4.out",scrollTrigger:{trigger:p,start:"top 82%"}});
  });
  gsap.utils.toArray(".section-number").forEach(el=>{
    gsap.from(el,{opacity:0,x:-20,duration:.8,scrollTrigger:{trigger:el,start:"top 90%"}});
  });
}

document.querySelectorAll(".project").forEach(project=>{
  const video=project.querySelector("video");
  project.addEventListener("mouseenter",()=>video?.play());
});

document.querySelectorAll('a[href^="#"]').forEach(a=>{
  a.addEventListener("click",e=>{
    const target=document.querySelector(a.getAttribute("href"));
    if(!target)return;
    e.preventDefault();
    target.scrollIntoView({behavior:"smooth",block:"start"});
  });
});

/* PROJECT CASE STUDY MODAL */
const modal = document.getElementById("projectModal");
const modalVideo = document.getElementById("modalVideo");
const modalTitle = document.getElementById("modalTitle");
const modalType = document.getElementById("modalType");
const modalNumber = document.getElementById("modalNumber");
const modalDescription = document.getElementById("modalDescription");
const modalRole = document.getElementById("modalRole");
const modalSoftware = document.getElementById("modalSoftware");
const modalYear = document.getElementById("modalYear");
const modalYear2 = document.getElementById("modalYear2");
const modalProgress = document.getElementById("modalProgress");
const modalClose = document.getElementById("modalClose");
const prevProject = document.getElementById("prevProject");
const nextProject = document.getElementById("nextProject");

const projectEls = [...document.querySelectorAll(".project")];
let activeProject = 0;

function openProject(index){
  activeProject = (index + projectEls.length) % projectEls.length;
  const p = projectEls[activeProject];
  const video = p.querySelector("video");
  const source = video?.querySelector("source");

  modalNumber.textContent = p.dataset.project;
  modalType.textContent = p.dataset.type;
  modalTitle.innerHTML = p.dataset.title;
  modalDescription.textContent = p.dataset.description;
  modalRole.textContent = p.dataset.role;
  modalSoftware.textContent = p.dataset.software;
  modalYear.textContent = p.dataset.year;
  modalYear2.textContent = p.dataset.year;

  modalVideo.pause();
  modalVideo.removeAttribute("src");
  modalVideo.load();

  if(source?.src){
    modalVideo.src = source.src;
    modalVideo.load();
    modalVideo.play().catch(()=>{});
  }

  modal.classList.add("open");
  modal.setAttribute("aria-hidden","false");
  document.body.classList.add("modal-open");
  modal.scrollTop = 0;
  gsap.fromTo(".modal-media",{y:45,opacity:0},{y:0,opacity:1,duration:.8,ease:"power4.out"});
  gsap.fromTo(".modal-content > *",{y:25,opacity:0},{y:0,opacity:1,duration:.7,stagger:.08,ease:"power3.out",delay:.12});
}

function closeProject(){
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden","true");
  document.body.classList.remove("modal-open");
  modalVideo.pause();
}

projectEls.forEach((project,index)=>{
  project.addEventListener("click",()=>openProject(index));
});

modalClose.addEventListener("click",closeProject);
document.querySelector(".modal-backdrop").addEventListener("click",closeProject);
prevProject.addEventListener("click",()=>openProject(activeProject-1));
nextProject.addEventListener("click",()=>openProject(activeProject+1));

window.addEventListener("keydown",e=>{
  if(!modal.classList.contains("open")) return;
  if(e.key==="Escape") closeProject();
  if(e.key==="ArrowLeft") openProject(activeProject-1);
  if(e.key==="ArrowRight") openProject(activeProject+1);
});

modal.addEventListener("scroll",()=>{
  const max = modal.scrollHeight - modal.clientHeight;
  modalProgress.style.width = max > 0 ? `${(modal.scrollTop/max)*100}%` : "0%";
});

/* HERO REEL ORB */
const reelOrb = document.getElementById("reelOrb");
const heroVideo = document.querySelector(".hero-video");
if(reelOrb){
  reelOrb.addEventListener("click",()=>{
    document.querySelector(".reel")?.scrollIntoView({behavior:"smooth"});
    setTimeout(()=>document.querySelector(".reel video")?.play().catch(()=>{}),700);
  });
}

/* WORK CATEGORY FILTER */
const filterButtons=[...document.querySelectorAll(".category-strip button")];
filterButtons.forEach(btn=>{
  btn.addEventListener("click",()=>{
    filterButtons.forEach(b=>b.classList.remove("active"));
    btn.classList.add("active");
    const filter=btn.dataset.filter;
    projectEls.forEach(p=>{
      p.classList.toggle("hidden",filter!=="all" && p.dataset.type!==filter);
    });
    ScrollTrigger.refresh();
  });
});

/* Orbit responds to pointer position */
const orbit=document.querySelector(".hero-orbit");
window.addEventListener("pointermove",e=>{
  if(isCoarsePointer || prefersReduced)return;
  if(!orbit)return;
  const x=(e.clientX/innerWidth-.5)*18;
  const y=(e.clientY/innerHeight-.5)*18;
  gsap.to(orbit,{x,y,duration:1,ease:"power3.out"});
});

/* INTERACTIVE HERO FRAME */
const editStage = document.getElementById("editStage");
const filmFrame = document.getElementById("filmFrame");
const frameScreen = document.getElementById("frameScreen");
const frameMode = document.getElementById("frameMode");
const screenCopy = document.getElementById("screenCopy");
const scrubRange = document.getElementById("scrubRange");
const scrubFill = document.getElementById("scrubFill");
const scrubDot = document.getElementById("scrubDot");
const scrubValue = document.getElementById("scrubValue");
let frameRotX = 7, frameRotY = -18, frameRotZ = 4;
let draggingFrame = false, lastX = 0, lastY = 0;
if(isCoarsePointer){
  frameRotX = 5;
  frameRotY = -10;
  frameRotZ = 2;
}

const modes = {
  school:{label:"SCHOOL",copy:"MAKE<br>MEMORIES",bg:"linear-gradient(135deg,#19152c,#0b0b0b 48%,#35205a)"},
  motion:{label:"MOTION",copy:"TYPE<br>IN<br>MOTION",bg:"linear-gradient(135deg,#080808,#2b1452 52%,#111)"},
  trailer:{label:"TRAILER",copy:"BUILD<br>THE<br>TENSION",bg:"linear-gradient(135deg,#250d16,#080808 55%,#32101d)"},
  brand:{label:"BRAND",copy:"MAKE IT<br>STICK",bg:"linear-gradient(135deg,#111,#241f16 52%,#332814)"}
};

function updateFrame(){
  if(!filmFrame)return;
  filmFrame.style.transform=`translate(-50%,-50%) rotateX(${frameRotX}deg) rotateY(${frameRotY}deg) rotateZ(${frameRotZ}deg)`;
}
filmFrame?.addEventListener("pointerdown",e=>{
  draggingFrame=true; lastX=e.clientX; lastY=e.clientY; filmFrame.setPointerCapture(e.pointerId);
});
filmFrame?.addEventListener("pointermove",e=>{
  if(!draggingFrame)return;
  frameRotY += (e.clientX-lastX)*.35;
  frameRotX -= (e.clientY-lastY)*.25;
  frameRotX=Math.max(-35,Math.min(35,frameRotX));
  lastX=e.clientX; lastY=e.clientY; updateFrame();
});
filmFrame?.addEventListener("pointerup",()=>draggingFrame=false);
filmFrame?.addEventListener("pointercancel",()=>draggingFrame=false);
filmFrame?.addEventListener("lostpointercapture",()=>draggingFrame=false);

function setHeroMode(modeKey, tag){
  const mode=modes[modeKey];
  if(!mode || !frameMode || !screenCopy || !frameScreen)return;
  document.querySelectorAll(".float-tag").forEach(t=>t.classList.remove("active"));
  tag?.classList.add("active");
  frameMode.textContent=mode.label;
  screenCopy.innerHTML=mode.copy;
  frameScreen.style.background=mode.bg;
  gsap.fromTo(screenCopy,{scale:.72,opacity:.35,filter:"blur(7px)"},{scale:1,opacity:1,filter:"blur(0)",duration:.55,ease:"power3.out",overwrite:true});
}

document.querySelectorAll(".float-tag").forEach(tag=>{
  const activate=()=>setHeroMode(tag.dataset.mode,tag);
  tag.addEventListener("mouseenter",activate);
  tag.addEventListener("click",activate);
});

let mobileModeIndex=0;
const modeKeys=Object.keys(modes);
frameScreen?.addEventListener("click",()=>{
  if(!isCoarsePointer)return;
  mobileModeIndex=(mobileModeIndex+1)%modeKeys.length;
  const nextTag=document.querySelector(`.float-tag[data-mode="${modeKeys[mobileModeIndex]}"]`);
  setHeroMode(modeKeys[mobileModeIndex],nextTag);
});

if(!isCoarsePointer){
document.querySelectorAll(".float-tag").forEach(tag=>{
  tag.addEventListener("mouseenter",()=>{
    const mode=modes[tag.dataset.mode];
    document.querySelectorAll(".float-tag").forEach(t=>t.classList.remove("active"));
    tag.classList.add("active");
    frameMode.textContent=mode.label;
    screenCopy.innerHTML=mode.copy;
    frameScreen.style.background=mode.bg;
    gsap.fromTo(screenCopy,{scale:.65,opacity:.2,filter:"blur(8px)"},{scale:1,opacity:1,filter:"blur(0)",duration:.65,ease:"back.out(1.7)"});
  });
});
}

window.addEventListener("pointermove",e=>{
  if(isCoarsePointer || prefersReduced)return;
  if(!editStage || draggingFrame)return;
  const px=(e.clientX/innerWidth-.5);
  const py=(e.clientY/innerHeight-.5);
  gsap.to(".frame-small",{x:px*28,y:py*22,duration:1.2,ease:"power3.out"});
  gsap.to(".float-tag",{x:px*18,y:py*15,duration:1.3,ease:"power3.out"});
  gsap.to(".floating-type",{x:px*-22,y:py*-18,duration:1.3,ease:"power3.out"});
});

scrubRange?.addEventListener("input",()=>{
  const v=Number(scrubRange.value);
  document.body.classList.add("is-scrubbing");
  scrubFill.style.width=v+"%";
  scrubDot.style.left=v+"%";
  scrubValue.textContent=v+"%";
  frameRotY=-38+(v*.55);
  frameRotZ=-7+(v*.22);
  frameRotX=12-Math.abs(50-v)*.10;
  updateFrame();
  const scale=.9+(v/100)*.18;
  screenCopy.style.transform=`scale(${scale}) rotate(${(v-50)*.08}deg)`;
  frameScreen.style.filter=`contrast(${1+(v/100)*.25}) saturate(${.65+(v/100)*.5})`;
});
scrubRange?.addEventListener("pointerup",()=>document.body.classList.remove("is-scrubbing"));
scrubRange?.addEventListener("touchend",()=>document.body.classList.remove("is-scrubbing"));
scrubRange?.addEventListener("blur",()=>document.body.classList.remove("is-scrubbing"));

/* FINAL MOUSE-DRIVEN HERO DEPTH */
const hero = document.querySelector(".hero");
const heroSpotlight = document.getElementById("heroSpotlight");
const stage = document.querySelector(".edit-stage");
const frame = document.querySelector(".film-frame");
const profileVisual = document.getElementById("profileVisual");
const profileCard = document.querySelector(".profile-card");

let targetX=0,targetY=0,currentX=0,currentY=0;
const smoothHeroTo = {
  gridX: gsap.quickTo(".hero-grid","x",{duration:1.1,ease:"power3.out"}),
  gridY: gsap.quickTo(".hero-grid","y",{duration:1.1,ease:"power3.out"}),
  glowX: gsap.quickTo(".hero-glow","x",{duration:1.3,ease:"power3.out"}),
  glowY: gsap.quickTo(".hero-glow","y",{duration:1.3,ease:"power3.out"})
};
let heroPointerRaf=0;
window.addEventListener("pointermove",e=>{
  if(isCoarsePointer || prefersReduced)return;
  if(!hero)return;
  targetX=(e.clientX/innerWidth-.5);
  targetY=(e.clientY/innerHeight-.5);
  const heroBox=hero.getBoundingClientRect();
  const hx=((e.clientX-heroBox.left)/heroBox.width)*100;
  const hy=((e.clientY-heroBox.top)/heroBox.height)*100;
  if(heroPointerRaf)return;
  heroPointerRaf=requestAnimationFrame(()=>{
    heroPointerRaf=0;
    hero.style.setProperty("--hx",`${hx}%`);
    hero.style.setProperty("--hy",`${hy}%`);
    smoothHeroTo.gridX(targetX*-14);
    smoothHeroTo.gridY(targetY*-10);
    smoothHeroTo.glowX(targetX*45);
    smoothHeroTo.glowY(targetY*35);
    gsap.to(".floating-frame.frame-a",{x:targetX*46,y:targetY*34,rotation:targetX*6,duration:1,ease:"power3.out",overwrite:"auto"});
    gsap.to(".floating-frame.frame-b",{x:targetX*-38,y:targetY*-30,rotation:targetX*-7,duration:1.1,ease:"power3.out",overwrite:"auto"});
    gsap.to(".tag-school",{x:targetX*26,y:targetY*18,duration:1,ease:"power3.out",overwrite:"auto"});
    gsap.to(".tag-motion",{x:targetX*-22,y:targetY*24,duration:1.05,ease:"power3.out",overwrite:"auto"});
    gsap.to(".tag-trailer",{x:targetX*30,y:targetY*-20,duration:1.1,ease:"power3.out",overwrite:"auto"});
    gsap.to(".tag-brand",{x:targetX*-28,y:targetY*-18,duration:1.05,ease:"power3.out",overwrite:"auto"});
    gsap.to(".floating-type",{x:targetX*-32,y:targetY*-22,duration:1.2,ease:"power3.out",overwrite:"auto"});
    gsap.to(".hero-shards",{x:targetX*18,y:targetY*14,rotation:targetX*2,duration:1.3,ease:"power3.out",overwrite:"auto"});
    gsap.to(".hero-command",{x:targetX*-10,y:targetY*-8,duration:1.1,ease:"power3.out",overwrite:"auto"});
  });
});

if(profileVisual && profileCard){
  profileVisual.addEventListener("pointermove",e=>{
    const r=profileVisual.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width-.5;
    const y=(e.clientY-r.top)/r.height-.5;
    gsap.to(profileCard,{rotationY:-12+x*25,rotationX:5-y*20,rotationZ:-3+x*5,x:x*15,y:y*12,duration:.7,ease:"power3.out"});
    gsap.to(".profile-orbit",{x:x*18,y:y*10,duration:1,ease:"power3.out"});
    gsap.to(".profile-float",{x:x*10,y:y*8,duration:1,ease:"power3.out"});
  });
  profileVisual.addEventListener("pointerleave",()=>{
    gsap.to(profileCard,{rotationY:-12,rotationX:5,rotationZ:-3,x:0,y:0,duration:1,ease:"power3.out"});
    gsap.to(".profile-orbit,.profile-float",{x:0,y:0,duration:1,ease:"power3.out"});
  });
}

// Profile photo fallback: show the designed placeholder until assets/profile.jpg exists.
const profilePhoto=document.getElementById("profilePhoto");
const profilePlaceholder=document.getElementById("profilePlaceholder");
profilePhoto?.addEventListener("error",()=>{
  profilePhoto.style.display="none";
  profilePlaceholder?.classList.remove("hidden");
});
if(profilePhoto?.complete && profilePhoto.naturalWidth===0){
  profilePhoto.style.display="none";
  profilePlaceholder?.classList.remove("hidden");
}

/* SCROLL REVEALS */
if(!prefersReduced){
  gsap.utils.toArray(".about-kicker,.about-headline,.about-reveal-copy p,.skill-pills,.profile-card,.profile-float").forEach((el,i)=>{
    gsap.from(el,{
      y:45,
      opacity:0,
      duration:1,
      delay:i*.05,
      ease:"power4.out",
      scrollTrigger:{trigger:el,start:"top 86%",once:true}
    });
  });
  gsap.from(".profile-orbit",{
    scale:.7,opacity:0,duration:1.5,ease:"power3.out",
    scrollTrigger:{trigger:".profile-visual",start:"top 80%",once:true}
  });
}

/* Scroll-based section number / progress feel */
gsap.utils.toArray("section").forEach(section=>{
  const num=section.querySelector(".section-number");
  if(!num || prefersReduced)return;
  gsap.fromTo(num,{x:-20,opacity:.2},{x:0,opacity:1,duration:.8,ease:"power3.out",
    scrollTrigger:{trigger:section,start:"top 88%",once:true}});
});

/* V6 — CINEMATIC SCROLL / MOUSE MOTION ENGINE */
function splitTextElement(el){
  if(!el || el.dataset.splitDone)return;
  const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
  const nodes=[];
  while(walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(node=>{
    const frag=document.createDocumentFragment();
    [...node.textContent].forEach(ch=>{
      const s=document.createElement("span");
      s.className=ch===" " ? "split-space" : "split-char";
      if(ch!==" ")s.textContent=ch;
      frag.appendChild(s);
    });
    node.parentNode.replaceChild(frag,node);
  });
  el.dataset.splitDone="true";
}
document.querySelectorAll(".split-text").forEach(splitTextElement);

if(!prefersReduced){
  // Letter-by-letter scroll entrances.
  document.querySelectorAll(".split-text").forEach(el=>{
    const chars=el.querySelectorAll(".split-char");
    gsap.to(chars,{
      y:0,rotation:0,opacity:1,
      duration:.9,stagger:.025,ease:"power4.out",
      scrollTrigger:{trigger:el,start:"top 82%",once:true}
    });
  });

  // Every project behaves like a moving piece of film.
  document.querySelectorAll(".project").forEach((p,i)=>{
    const media=p.querySelector(".project-media");
    const info=p.querySelector(".project-info");
    gsap.fromTo(media,
      {y:90,scale:.9,rotationZ:i%2?2:-2,opacity:0},
      {y:0,scale:1,rotationZ:0,opacity:1,duration:1.25,ease:"power4.out",
       scrollTrigger:{trigger:p,start:"top 88%",once:true}});
    gsap.fromTo(info,
      {y:35,opacity:0},
      {y:0,opacity:1,duration:.8,delay:.12,ease:"power3.out",
       scrollTrigger:{trigger:p,start:"top 78%",once:true}});
  });

  // Kinetic break: two giant lines slide at different speeds with scroll.
  gsap.to(".line-a",{xPercent:25,ease:"none",
    scrollTrigger:{trigger:".kinetic-break",start:"top bottom",end:"bottom top",scrub:1}});
  gsap.to(".line-b",{xPercent:-35,ease:"none",
    scrollTrigger:{trigger:".kinetic-break",start:"top bottom",end:"bottom top",scrub:1}});

  // About photo enters as if a frame is being assembled.
  gsap.fromTo(".profile-card",
    {y:140,rotationY:-40,rotationZ:-8,scale:.75,opacity:0},
    {y:0,rotationY:-12,rotationZ:-3,scale:1,opacity:1,duration:1.5,ease:"power4.out",
     scrollTrigger:{trigger:".about-profile",start:"top 70%",once:true}});
  gsap.fromTo(".pf-one,.pf-two,.pf-three",
    {scale:0,opacity:0,rotation:45},
    {scale:1,opacity:1,rotation:0,duration:.8,stagger:.12,ease:"back.out(2)",
     scrollTrigger:{trigger:".profile-visual",start:"top 72%",once:true}});

  // Skills pop in with tiny overshoot.
  gsap.fromTo(".skill-pills span",
    {y:30,opacity:0,scale:.8},
    {y:0,opacity:1,scale:1,duration:.65,stagger:.06,ease:"back.out(1.7)",
     scrollTrigger:{trigger:".skill-pills",start:"top 86%",once:true}});

  // Process cards rise at different depths.
  gsap.utils.toArray(".process-card").forEach((card,i)=>{
    gsap.fromTo(card,
      {y:90,opacity:0,rotationX:8},
      {y:0,opacity:1,rotationX:0,duration:1,delay:i*.08,ease:"power4.out",
       scrollTrigger:{trigger:".process-grid",start:"top 82%",once:true}});
  });

  // Showreel section gets a perspective reveal.
  gsap.fromTo(".reel-frame",
    {scale:.82,rotationX:12,opacity:0},
    {scale:1,rotationX:0,opacity:1,duration:1.4,ease:"power4.out",
     scrollTrigger:{trigger:".reel-frame",start:"top 85%",once:true}});

  // Contact typography expands into view.
  gsap.fromTo(".contact-main .split-char",
    {y:90,opacity:0,rotation:-8},
    {y:0,opacity:1,rotation:0,duration:.9,stagger:.018,ease:"power4.out",
     scrollTrigger:{trigger:".contact-main",start:"top 80%",once:true}});

  // Scroll progress.
  const progressBar=document.querySelector(".scroll-progress span");
  ScrollTrigger.create({
    start:"top top",end:"max",
    onUpdate:self=>{if(progressBar)progressBar.style.height=(self.progress*100)+"%";}
  });

  // A subtle camera zoom follows scroll position in the hero.
  gsap.to(".hero .edit-stage",{
    scale:1.12, yPercent:12, ease:"none",
    scrollTrigger:{trigger:".hero",start:"top top",end:"bottom top",scrub:1}
  });

  // Scroll-driven color shift in the hero.
  gsap.to(".hero-glow",{opacity:.35,ease:"none",
    scrollTrigger:{trigger:".hero",start:"top top",end:"bottom top",scrub:1}});

  gsap.to(".hero-energy",{rotation:14,scale:1.18,ease:"none",
    scrollTrigger:{trigger:".hero",start:"top top",end:"bottom top",scrub:1}});

  gsap.to(".hero-timeline",{y:65,rotationX:8,opacity:.2,ease:"none",
    scrollTrigger:{trigger:".hero",start:"top top",end:"bottom top",scrub:1}});

  gsap.to(".hero-particles",{yPercent:-18,ease:"none",
    scrollTrigger:{trigger:".hero",start:"top top",end:"bottom top",scrub:1}});

  gsap.utils.toArray("section").forEach((section,i)=>{
    gsap.fromTo(section,
      {clipPath:"inset(8% 0% 0% 0%)"},
      {clipPath:"inset(0% 0% 0% 0%)",duration:1.2,ease:"power3.out",
       scrollTrigger:{trigger:section,start:"top 92%",once:true}});
    gsap.to(section,{backgroundPosition:`${i%2 ? 8 : -8}% 50%`,ease:"none",
      scrollTrigger:{trigger:section,start:"top bottom",end:"bottom top",scrub:1}});
  });
}

// Mouse "magnet" effect for important controls.
document.querySelectorAll(".category-strip button,.skill-pills span,.process-card").forEach(el=>{
  el.addEventListener("pointermove",e=>{
    const r=el.getBoundingClientRect();
    const x=e.clientX-r.left-r.width/2;
    const y=e.clientY-r.top-r.height/2;
    gsap.to(el,{x:x*.08,y:y*.08,scale:1.025,duration:.25,ease:"power2.out"});
  });
  el.addEventListener("pointerleave",()=>{
    gsap.to(el,{x:0,y:0,scale:1,duration:.45,ease:"elastic.out(1,.6)"});
  });
});

// When the pointer enters a project, make the image feel like a physical card.
document.querySelectorAll(".project-media").forEach(media=>{
  media.addEventListener("pointermove",e=>{
    if(isCoarsePointer || prefersReduced)return;
    const r=media.getBoundingClientRect();
    const x=e.clientX-r.left-r.width/2;
    const y=e.clientY-r.top-r.height/2;
    gsap.to(media,{rotationY:x/r.width*4,rotationX:-y/r.height*4,scale:1.015,duration:.5,ease:"power3.out",transformPerspective:900});
  });
  media.addEventListener("pointerleave",()=>{
    gsap.to(media,{rotationY:0,rotationX:0,scale:1,duration:.7,ease:"power3.out"});
  });
});

const heroTimeline=document.querySelector(".hero-timeline");
heroTimeline?.addEventListener("pointermove",e=>{
  if(isCoarsePointer || prefersReduced)return;
  const r=heroTimeline.getBoundingClientRect();
  const x=(e.clientX-r.left)/r.width-.5;
  const y=(e.clientY-r.top)/r.height-.5;
  gsap.to(heroTimeline,{rotationY:x*8,rotationX:-y*7,x:x*8,y:y*6,duration:.45,ease:"power3.out",transformPerspective:900});
});
heroTimeline?.addEventListener("pointerleave",()=>{
  gsap.to(heroTimeline,{rotationY:0,rotationX:0,x:0,y:0,duration:.75,ease:"power3.out"});
});

window.addEventListener("scroll",()=>{
  document.documentElement.style.setProperty("--scrollY",`${window.scrollY}px`);
},{passive:true});

// Tiny "cut" transition when clicking a project.
document.querySelectorAll(".project").forEach(project=>{
  project.addEventListener("click",()=>{
    const cut=document.querySelector(".page-cut");
    if(!cut)return;
    const spans=cut.querySelectorAll("span");
    gsap.set(cut,{opacity:1});
    gsap.fromTo(spans,{scaleY:0,transformOrigin:"top"},{scaleY:1,duration:.28,stagger:.04,ease:"power3.in",onComplete:()=>{
      gsap.to(spans,{scaleY:0,transformOrigin:"bottom",duration:.35,stagger:.04,ease:"power3.out",onComplete:()=>gsap.set(cut,{opacity:0})});
    }});
  });
});
