;(()=>{
 const nav=document.getElementById('nav')
 function position(){
  const item=nav.querySelector('.on')
  nav.classList.toggle('tracked',!!item)
  if(!item)return
  for(const [key,value] of Object.entries({x:item.offsetLeft,y:item.offsetTop,w:item.offsetWidth,h:item.offsetHeight}))
   nav.style.setProperty('--'+key,value+'px')
 }
 new MutationObserver(position).observe(nav,{childList:true})
 new ResizeObserver(position).observe(nav)
 document.fonts.ready.then(position)
 const visibility=()=>document.body.classList.toggle('atlasHidden',document.hidden)
 document.addEventListener('visibilitychange',visibility)
 visibility()
 // Animate the summary once, keeping its accessible text stable.
 const observer=new MutationObserver(()=>{
  const title=document.querySelector('#info7 strong')
  if(!title||!title.textContent.includes('inventory records'))return
  observer.disconnect()
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('lite8'))return
  const original=title.textContent
  title.setAttribute('aria-label',original)
  const span=document.createElement('span')
  span.setAttribute('aria-hidden','true')
  title.replaceChildren(span)
  let elapsed=0,previous=0
  function count(now){
   if(!span.isConnected)return
   if(!document.hidden&&previous)elapsed+=Math.min(50,now-previous)
   previous=now
   const fraction=1-(1-Math.min(1,elapsed/850))**3
   span.textContent=original.replace(/\d+/g,n=>Math.round(n*fraction))
   if(fraction<1)requestAnimationFrame(count)
  }
  requestAnimationFrame(count)
 })
 observer.observe(document.getElementById('app'),{childList:true,subtree:true})
})()
