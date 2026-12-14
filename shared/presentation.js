
const slides = Array.from(document.querySelectorAll('.slide'));
const el = id => document.getElementById(id);
let index = 0;
function fit() { const view=el('viewport'); document.documentElement.style.setProperty('--scale',Math.min(view.clientWidth/1280,view.clientHeight/720)); }
function draw() {
  const num=Number(location.hash.slice(1)); index=Number.isInteger(num)&&num>=1&&num<=slides.length?num-1:0;
  slides.forEach((s,i)=>s.classList.toggle('active',i===index));
  el('jump').value=String(index+1);
  el('counter').textContent=(index+1)+' / '+slides.length;el('prev').disabled=index===0;el('next').disabled=index===slides.length-1;

}
function go(i) {location.hash=String(Math.max(0,Math.min(slides.length-1,i))+1);draw();}
function full() {if(document.fullscreenElement)document.exitFullscreen();else if(document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(()=>{});}
el('jump').onchange=()=>{go(Number(el('jump').value)-1);el('jump').blur();};
el('prev').onclick=()=>go(index-1);el('next').onclick=()=>go(index+1);el('full').onclick=full;
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey||e.target.tagName==='SELECT')return;const k=e.key;if(k===' '&&e.target.tagName==='BUTTON')return;if(['ArrowRight','ArrowDown','PageDown',' '].includes(k)){e.preventDefault();go(index+1);}else if(['ArrowLeft','ArrowUp','PageUp'].includes(k)){e.preventDefault();go(index-1);}else if(k==='Home')go(0);else if(k==='End')go(slides.length-1);else if(k.toLowerCase()==='f')full();});
let touchX,touchY;el('viewport').addEventListener('touchstart',e=>{touchX=e.touches[0].clientX;touchY=e.touches[0].clientY;},{passive:true});el('viewport').addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-touchX,dy=e.changedTouches[0].clientY-touchY;if(Math.abs(dx)>50&&Math.abs(dx)>1.3*Math.abs(dy))go(index+(dx<0?1:-1));},{passive:true});
addEventListener('hashchange',draw);addEventListener('resize',fit);fit();draw();
