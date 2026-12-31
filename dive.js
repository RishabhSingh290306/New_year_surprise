// Each answer tier is hand-picked for this dive, not based on player statistics.
const dive = (() => {
  const prompts = [
    ['Name a drink that tastes like orange.', 'fanta|mirinda|orange juice|orange soda|juice|rasna', 'bacardi|bacardi orange|orange bacardi', 'tang'],
    ['Name a Delhi market where you’d put together a date outfit.', 'khan market|lajpat nagar|karol bagh|chandni chowk', 'sarojini|sarojini nagar|dilli haat', 'janpath|janpath market'],
    ['Name someone you’d pick for a beach date in Cousins.', 'belly|jeremiah|steven|taylor|cam', 'conrad|conrad fisher', 'rishabh|you|rishabh singh'],
    ['Name something from How I Met Your Mother.', 'ted|robin|lily|marshall|barney|tracy|maclarens', 'suit|umbrella|french horn|pineapple|blue horn', 'yellow umbrella|blue french horn'],
    ['Give me a nickname I call you.', 'baby|love|sweetheart|cutie', 'babu|jaan|shweetu|sweetu', 'raanu|ranu'],
    ['Name a Taylor Swift song you’d put on our playlist.', 'lover|august|style|love story|enchanted|cardigan', 'the way i loved you|the way i love you', 'call it what you want|ciwyw'],
    ['Finish the line we used to hide behind. “We’re just…”', 'talking|chatting|flirting', 'best friends|besties|good friends', 'friends|just friends|frnds']
  ]
  const canvas = $('oceanGame'), ctx = canvas.getContext('2d')
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const sprite = [
    '      pppppp','    pp      p','   p   pppp','  p  pp','   pp  pppp',
    '  pppphhhhprr','pppppkphhprppp','  rppppprpphhpr','    rrrr prpppr','    p p p rrprr',
    '   p p p pphhpr','         rpppr','  pp    pprrr','  phprrphhpr','   rpppprr','     rrr'
  ]
  const colors = {p:'#ff215b',r:'#b30d46',h:'#ff9894',k:'#0e1023'}
  const badge = document.createElement('canvas')
  badge.width=badge.height=16
  const badgeCtx=badge.getContext('2d')
  sprite.forEach((line,j)=>[...line].forEach((pixel,i)=>{
    if(!colors[pixel]) return
    badgeCtx.fillStyle=colors[pixel]
    badgeCtx.fillRect(i,j,1,1)
  }))
  $('catch').style.setProperty('--shrimp','url('+badge.toDataURL()+')')
  let stage='surface', index=0, score=0, depth=0, target=0, from=0
  let deadline, start, frame, last=0
  function rect(x,y,w,h,color) {
    ctx.fillStyle=color
    ctx.fillRect(Math.round(x),Math.round(y),w,h)
  }
  function draw(time) {
    const w=canvas.width,h=canvas.height,t=still.matches?0:time/1000
    const horizon=h*.61-Math.min(depth/400,1)*h*.72
    const sky=ctx.createLinearGradient(0,0,0,h)
    sky.addColorStop(0,'#89d2ef')
    sky.addColorStop(.62,'#f6fdff')
    sky.addColorStop(1,'#477faf')
    rect(0,0,w,h,sky)
    for(let i=-14;i<=14;i++){
      const half=Math.round(Math.sqrt(210-i*i))
      rect(w*.83-half,8+i,half*2,1,'#ffe9a2')
    }
    for(let i=0;i<6;i++){
      const x=(i*73+t*1.6)%(w+70)-55,y=10+i%3*16
      rect(x,y,50,3,'#ffffffbb')
      rect(x+12,y-4,27,4,'#ffffffcc')
      rect(x+20,y-7,12,4,'#ffffffcc')
    }
    const sea=ctx.createLinearGradient(0,horizon,0,h)
    sea.addColorStop(0,'#205c86')
    sea.addColorStop(.54,'#0c223e')
    sea.addColorStop(1,'#040b19')
    const wave=x=>horizon+Math.sin(x/15+t)*1.2+Math.sin(x/8-t)*.45
    for(let x=0;x<w;x++){
      const y=wave(x)
      rect(x,y,1,h,sea)
      rect(x,y,1,1,'#478aba')
    }
    const bx=Math.round(w*.26),by=wave(bx)
    rect(bx-14,by-4,30,4,'#102338')
    rect(bx-7,by-8,13,5,'#102338')
    rect(bx-3,by-7,3,2,'#88b8c6')
    rect(bx-4,by-20,1,14,'#102338')
    for(let j=1;j<8;j++) rect(bx-4-j,by-20+j/3,1,5-Math.floor(j/2),'#ff4274')
    if(depth>0) rect(0,0,w,h,'rgba(1,5,22,'+Math.min(.67,depth/8000)+')')
    for(let i=0;i<100;i++){
      const y=h-((i*43.31+t*(i%5+1)+depth*.24)%h)
      if(y<horizon+2) continue
      const x=(i*71.13+Math.sin(i+t)*2+w)%w
      rect(x,y,1,1,'#97edff62')
      if(i%13===0){
        rect(x-2,y-1,5,2,'#41668b88')
        rect(x+3,y-2,1,4,'#41668b88')
      }
    }
    for(let i=0;i<24;i++) rect(w-(i%5?3:6),i*h/22-depth*.04%(h/22),6,1,'#acebff55')
    const sinking=stage==='sinking'
    const x=w*(sinking ? .5 : stage==='surface' ? .72 : .13)+Math.sin(t)*4
    const y=h*(sinking ? .34+.35*(depth-from)/(target-from) : stage==='surface' ? .72 : .44)+Math.sin(t*2)*3
    if(stage!=='gold') ctx.drawImage(badge,Math.round(x)-8,Math.round(y)-8)
  }
  function resize(){
    canvas.width=Math.round(innerWidth/Math.max(2,innerHeight/205))
    canvas.height=Math.round(innerHeight/Math.max(2,innerHeight/205))
  }
  function tick(now){
    if(stage==='question'){
      $('clock').textContent=Math.max(0,Math.ceil((deadline-now)/1000))+'s'
      if(now>=deadline) submit('')
    }
    if(stage==='sinking'){
      const fraction=still.matches?1:Math.min(1,Math.max(0,(now-start)/1100))
      depth=Math.round(from+(target-from)*fraction*(2-fraction))
      $('depth').textContent=depth+' m'
      if(fraction===1) reveal()
    }
    if(now-last>42){
      draw(now)
      last=now
    }
    frame=requestAnimationFrame(tick)
  }
  function ask(){
    stage='question'
    $('surface').hidden=$('catch').hidden=true
    $('underwater').hidden=$('prompt').hidden=false
    $('clue').textContent=prompts[index][0]
    $('response').value=''
    $('round').textContent='Prompt '+(index+1)+' / 7'
    $('score').textContent=score
    $('depth').textContent=depth+' m'
    $('clock').textContent='15s'
    deadline=performance.now()+15000
    $('response').focus()
  }
  function submit(value){
    if(stage!=='question') return
    const answer=value.toLowerCase().replace(/[^a-z0-9]/g,'')
    const tier=prompts[index].slice(1).findIndex(group=>group.split('|').some(word=>word.replaceAll(' ','')===answer))+1
    const points=[0,25,60,100][tier]
    score+=points
    from=depth
    target=depth+100+points*10
    $('score').textContent=score
    $('rating').textContent=(tier?['','Classic','Rare','Deep cut'][tier]:answer?'Off the chart':'Drift')+'  +'+(target-depth)+' m'
    stage='sinking'
    start=performance.now()
    $('response').blur()
    $('prompt').hidden=true
  }
  function reveal(){
    if(index===memories.length){
      stage='gold'
      $('round').textContent='Dive complete'
      $('catch').classList.add('gold')
      $('catch').hidden=$('again').hidden=false
      showPhoto(memories[7].url, 'Rishabh and Nandani')
      $('rating').textContent='One in a Krillion'
      $('caption').textContent='Nandani, you’re my one in a krillion. ♡'
      $('deeper').textContent='Nandani’s mixtape ▶'
      $('deeper').focus()
      return
    }
    stage='memory'
    const final=index===memories.length-1
    const memory=memories[index]
    $('round').textContent='Memory '+(index+1)+' / '+memories.length
    $('catch').hidden=false
    showPhoto(memory.url, 'Nandani')
    $('caption').textContent=memory.caption
    if(final) $('rating').textContent='Final memory'
    $('deeper').textContent=final?'One last descent ↓':index===6?'Final memory ↓':'Dive deeper ↓'
    $('deeper').focus()
  }
  function showPhoto(url, alt){
    $('memory').hidden=$('snapshot').disabled=true
    $('fallback').hidden=false
    $('memory').alt=alt
    $('memory').src=url
  }
  $('memory').onload=()=>{
    $('memory').hidden=$('snapshot').disabled=false
    $('fallback').hidden=true
  }
  $('snapshot').onclick=()=>{
    $('full').src=$('memory').src
    $('full').alt=$('memory').alt
    $('fullnote').textContent=$('caption').textContent
    $('zoom').showModal()
  }
  $('close').onclick=()=>$('zoom').close()
  $('prompt').onsubmit=e=>{
    e.preventDefault()
    submit(performance.now()<deadline?$('response').value:'')
  }
  $('pass').onclick=()=>submit('')
  $('deeper').onclick=()=>{
    if(stage==='gold') return openPage('deck')
    if(stage!=='memory') return
    index++
    if(index===memories.length){
      $('catch').hidden=true
      $('round').textContent='Last descent'
      from=depth
      target=depth+1000
      start=performance.now()
      stage='sinking'
    } else if(index===memories.length-1) reveal()
    else ask()
  }
  $('begin').onclick=$('again').onclick=()=>{
    $('catch').classList.remove('gold')
    $('again').hidden=true
    index=score=depth=0
    ask()
  }
  window.addEventListener('resize',resize)
  return {
    enter(){
      resize()
      if(stage==='question') ask()
      draw(performance.now())
      frame=requestAnimationFrame(tick)
    },
    leave(){cancelAnimationFrame(frame)}
  }
})()
