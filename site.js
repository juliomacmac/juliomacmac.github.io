'use strict';
const $=(s,h=document)=>h.querySelector(s), $$=(s,h=document)=>Array.from(h.querySelectorAll(s));
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const showcase=$('.showcase');
if(showcase){
 const item=$('.object');
 showcase.addEventListener('pointermove',e=>{if(reduced.matches||e.pointerType==='touch')return;const b=showcase.getBoundingClientRect();item.style.setProperty('--tiltx',((e.clientX-b.left)/b.width-.5)*13+'deg');item.style.setProperty('--tilty',((e.clientY-b.top)/b.height-.5)*-13+'deg')});
 showcase.addEventListener('pointerleave',()=>item.removeAttribute('style'));
 const filters=$$('[data-filter]'), cards=$$('.card');
 filters.forEach(btn=>btn.addEventListener('click',()=>{
  const choice=btn.dataset.filter;
  filters.forEach(f=>f.setAttribute('aria-pressed',String(f===btn)));
  let shown=0;
  cards.forEach(card=>{card.hidden=!(choice==='All'||card.dataset.cat===choice);if(card.hidden)return;shown++;
   if(!reduced.matches)card.animate([{opacity:.08,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0px)'}],{duration:280,delay:shown*24,easing:'ease-out',fill:'backwards'})});
  $('.counter').textContent=String(shown).padStart(2,'0');
 }));
}
const viewer=$('.viewer');
if(viewer){
 const tabs=$$('[role=tab]'), hints={
 altium:'Drag to rotate in 3D. Switch to PCB for copper or SCH for schematics.',
 assembly:'Switch between the angled assembly and the original top view.',
 sch:'Choose a sheet and zoom in. Drag to pan the enlarged drawing.',
 layers:'Choose a copper layer to inspect the original routing.'};
 const cadOnly=viewer.hasAttribute('data-cad-only');
 if(cadOnly)hints.assembly='Populated CAD assembly views. Nominal package models are used where exact models are unavailable.';
 const webgl=cadOnly?true:(()=>{try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'))}catch{return false}})();
 if(!webgl)hints.altium='3D needs WebGL. Use Board or Schematics here if this browser can’t render it.';
 const instruct=()=>{$('.instruction').textContent=hints[$('[aria-selected=true]').getAttribute('aria-controls')]};instruct();
 function select(tab){
  tabs.forEach(t=>{const active=t===tab;t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;
   const panel=document.getElementById(t.getAttribute('aria-controls'));panel.hidden=!active;
   if(active&&!reduced.matches)panel.animate([{opacity:.4},{opacity:1}],{duration:210});
  });instruct();
 }
 tabs.forEach((tab,n)=>{tab.addEventListener('click',()=>select(tab));tab.addEventListener('keydown',e=>{
  const num={ArrowLeft:n-1,ArrowRight:n+1,Home:0,End:tabs.length-1}[e.key];if(num===undefined)return;
  e.preventDefault();const next=tabs[(num+tabs.length)%tabs.length];select(next);next.focus()})});
 if(!webgl&&!cadOnly){hints.assembly='WebGL is off. This is the board preview. Select Altium 365 to open the embedded viewer.';select($('#tab-assembly'))}
 const exp=$('.expand');
 function toggle(){
  const active=viewer.classList.toggle('expanded');document.body.classList.toggle('has-expanded',active);
  const name=active?'Exit expanded view':'Expand viewer';exp.setAttribute('aria-label',name);exp.title=name;exp.setAttribute('aria-pressed',String(active));
  for(let el=viewer;el&&el!==document.body;el=el.parentElement){for(const neighbor of el.parentElement.children){if(neighbor!==el)neighbor.inert=active}}
  exp.focus({preventScroll:true});window.dispatchEvent(new Event('resize'));
 }
 exp.addEventListener('click',toggle);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&viewer.classList.contains('expanded'))toggle()});
 const holder=$('.altium-ecad-viewer'),load=$('.loading');
 if(holder&&!cadOnly){
 function unavailable(){if(!$('#altium').hidden)select($('#tab-assembly'));hints.altium='Altium couldn’t connect. Board and Schematics are available here.';instruct();$('.loading span').textContent='Altium unavailable';}
 $('#altium-script').addEventListener('error',unavailable);
 const frameCheck=()=>{const f=$('iframe',holder);if(!f)return false;f.title=$('h1').textContent+' in Altium 365';
 f.addEventListener('load',()=>{if(f.src&&f.src.startsWith('https://'))load.hidden=true});
 return true};
 if(!frameCheck()){const watch=new MutationObserver(()=>{if(frameCheck())watch.disconnect()});watch.observe(holder,{childList:true})}
 setTimeout(()=>{if(!$('iframe',holder))unavailable()},16000);
 }
 $$('.altgallery').forEach(panel=>{
 const choose=$('select',panel),v=$('.viewport',panel),inner=$('.zoom-inner',panel),img=$('img',panel);
 let scale=1;
 function zoom(n){const x=(v.scrollLeft+v.clientWidth/2)/scale,y=(v.scrollTop+v.clientHeight/2)/scale;
  scale=n===0?1:Math.min(8,Math.max(1,scale*(n===1?1.5:1/1.5)));
  inner.style.width=inner.style.height=scale*100+'%';v.classList.toggle('pan',scale>1);v.scrollLeft=x*scale-v.clientWidth/2;v.scrollTop=y*scale-v.clientHeight/2;
 }
 $$('[data-zoom]',panel).forEach(b=>b.addEventListener('click',()=>zoom(Number(b.dataset.zoom)||0)));
 choose.addEventListener('change',()=>{img.src=choose.value;img.alt=choose.selectedOptions[0].textContent;$('.open-orig',panel).href=choose.value;zoom(0)});
 let drag;
 v.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||scale<=1)return;v.setPointerCapture(e.pointerId);v.classList.add('dragging');drag=[v.scrollLeft+e.clientX,v.scrollTop+e.clientY]});
 v.addEventListener('pointermove',e=>{if(drag){v.scrollLeft=drag[0]-e.clientX;v.scrollTop=drag[1]-e.clientY}});
 v.addEventListener('lostpointercapture',()=>{drag=null;v.classList.remove('dragging')});
 });
}
