'use strict';
const menu=document.querySelector('#menu'),nav=document.querySelector('#navigation');
menu.onclick=()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))};
const motion=document.querySelector('#motion');
let reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
try{const saved=localStorage.getItem('yg-motion');if(saved!=null)reduce=saved==='off'}catch{}
function setMotion(){document.documentElement.classList.toggle('reduced-motion',reduce);motion.setAttribute('aria-pressed',String(reduce));motion.innerHTML='<span class="signal"></span> Motion '+(reduce?'off':'on');try{localStorage.setItem('yg-motion',reduce?'off':'on')}catch{}}
motion.onclick=()=>{reduce=!reduce;setMotion()};setMotion();
