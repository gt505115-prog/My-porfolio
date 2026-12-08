// Mobile navigation
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav-links');
menuToggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
});
document.querySelectorAll('.nav-links a').forEach(link => link.addEventListener('click', () => nav.classList.remove('open')));

// Typewriter
const typewriter = document.getElementById('typewriter');
const phrases = ['AI Engineer in the making.', 'I build. I learn. I improve.', 'Exploring ML & Deep Learning.'];
let phraseIndex = 0, charIndex = 0, deleting = false;
function typeLoop() {
  const current = phrases[phraseIndex];
  typewriter.textContent = deleting ? current.slice(0, charIndex--) : current.slice(0, charIndex++);
  let delay = deleting ? 38 : 72;
  if (!deleting && charIndex > current.length) { deleting = true; delay = 1300; }
  if (deleting && charIndex < 0) { deleting = false; phraseIndex = (phraseIndex + 1) % phrases.length; charIndex = 0; delay = 350; }
  setTimeout(typeLoop, delay);
}
typeLoop();

// Reveal on scroll
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// Particle network
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');
let particles = [];
const mouse = { x: null, y: null };
function resizeCanvas() {
  canvas.width = window.innerWidth * devicePixelRatio;
  canvas.height = window.innerHeight * devicePixelRatio;
  canvas.style.width = window.innerWidth + 'px';
  canvas.style.height = window.innerHeight + 'px';
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  const count = Math.min(85, Math.floor(window.innerWidth / 18));
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * innerWidth, y: Math.random() * innerHeight,
    vx: (Math.random() - .5) * .22, vy: (Math.random() - .5) * .22,
    r: Math.random() * 1.4 + .4
  }));
}
window.addEventListener('resize', resizeCanvas);
window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
window.addEventListener('mouseleave', () => { mouse.x = mouse.y = null; });
function animateParticles() {
  ctx.clearRect(0,0,innerWidth,innerHeight);
  particles.forEach((p,i) => {
    p.x += p.vx; p.y += p.vy;
    if(p.x<0||p.x>innerWidth) p.vx*=-1;
    if(p.y<0||p.y>innerHeight) p.vy*=-1;
    ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
    ctx.fillStyle='rgba(124,216,255,.55)'; ctx.fill();
    for(let j=i+1;j<particles.length;j++){
      const q=particles[j], d=Math.hypot(p.x-q.x,p.y-q.y);
      if(d<115){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.strokeStyle=`rgba(100,180,255,${.09*(1-d/115)})`;ctx.stroke();}
    }
    if(mouse.x!==null){
      const d=Math.hypot(p.x-mouse.x,p.y-mouse.y);
      if(d<145){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(mouse.x,mouse.y);ctx.strokeStyle=`rgba(64,248,255,${.22*(1-d/145)})`;ctx.stroke();}
    }
  });
  requestAnimationFrame(animateParticles);
}
resizeCanvas(); animateParticles();

// Copy email
const toast = document.getElementById('toast');
function showToast(message){
  toast.textContent=message; toast.classList.add('show');
  clearTimeout(window.toastTimer); window.toastTimer=setTimeout(()=>toast.classList.remove('show'),2200);
}
document.getElementById('copyEmailBtn').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText('gt505115@gmail.com'); showToast('Đã copy email!'); }
  catch { showToast('Email: gt505115@gmail.com'); }
});

document.getElementById('year').textContent = new Date().getFullYear();

// Contact form via mailto
document.getElementById('contactForm').addEventListener('submit', e => {
  e.preventDefault();
  const data = new FormData(e.currentTarget);
  const subject = encodeURIComponent(`Portfolio contact from ${data.get('name')}`);
  const body = encodeURIComponent(`Tên: ${data.get('name')}\nEmail: ${data.get('email')}\n\n${data.get('message')}`);
  document.getElementById('formStatus').textContent = 'Đang mở ứng dụng email của bạn...';
  window.location.href = `mailto:gt505115@gmail.com?subject=${subject}&body=${body}`;
});

// Lightweight ambient "vibe mode" using Web Audio
let audioCtx, vibeOn = false, nodes = [];
const vibeBtn = document.getElementById('vibeBtn');
vibeBtn.addEventListener('click', async () => {
  if(!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if(vibeOn){
    nodes.forEach(n=>{try{n.stop()}catch{}}); nodes=[]; vibeOn=false;
    vibeBtn.textContent='♫'; vibeBtn.setAttribute('aria-label','Bật nhạc nền'); showToast('Vibe mode: OFF'); return;
  }
  await audioCtx.resume();
  const master=audioCtx.createGain(); master.gain.value=.035; master.connect(audioCtx.destination);
  [110,164.81,220].forEach((freq,index)=>{
    const osc=audioCtx.createOscillator(), gain=audioCtx.createGain();
    osc.type=index===0?'sine':'triangle'; osc.frequency.value=freq; gain.gain.value=index===0?.7:.25;
    osc.connect(gain).connect(master); osc.start(); nodes.push(osc);
  });
  vibeOn=true; vibeBtn.textContent='◼'; vibeBtn.setAttribute('aria-label','Tắt nhạc nền'); showToast('Vibe mode: ON');
});
