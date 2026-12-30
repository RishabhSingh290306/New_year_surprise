// Layer moving bands of reflected light with softly defocused sun glints.
const updateWater = (() => {
  let canvas = document.getElementById('water')
  let ctx = canvas.getContext('2d',{alpha:false})
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const grid = Float32Array.from({length:65536},()=>Math.random()-.5)
  const smooth = x => x*x*(3-2*x)
  const mix = (a,b,t) => a+(b-a)*t
  function noise(x,y) {
    const i = Math.floor(x), j = Math.floor(y)
    const k = (i+j*256)&65535
    const u = smooth(x-i)
    return mix(mix(grid[k],grid[(k+1)&65535],u),
      mix(grid[(k+256)&65535],grid[(k+257)&65535],u),smooth(y-j))
  }
  const lights = Array.from({length:105},(_,i)=>({
    x:Math.random(),y:Math.random()**1.4,r:.003+Math.random()**3*.022,
    phase:Math.random()*6.28, speed:.45+Math.random(), bright:i%8===0
  }))
  let pixels, frame, last
  const bubbles = Array.from({length:44},()=>({
    x:Math.random(), y:Math.random(), radius:1.2+Math.random()**3*6
  }))
  function paintPool(time) {
    const {width:w,height:h,data} = pixels
    const t=time*.00024
    // Moving bands of concentrated light across the pool floor.
    for(let y=0;y<h;y++) {
      const v=y/h
      for(let x=0;x<w;x++) {
        const a=x/31, b=y/27
        const warp=noise(a*.8+t,b*.7-t)
        const surface=noise(a+warp,b+t+warp)+.48*noise(a*2-t,b*2+warp)
        const glint=1/(1+550*surface*surface)
        const light=glint*52+warp*36+surface*19
        const k=(y*w+x)*4
        data[k]=63-55*v+light
        data[k+1]=194-79*v+light
        data[k+2]=202-49*v+light*.8
        data[k+3]=255
      }
    }
    ctx.putImageData(pixels,0,0)
    for(const drop of bubbles) {
      const r=drop.radius
      const x=drop.x*w+Math.sin(t*3+drop.y*47)*5
      const y=(1-(drop.y+t*.12*(1+r*.14))%1)*(h+16)-8
      const glow=ctx.createRadialGradient(x,y,0,x,y,r)
      glow.addColorStop(0,'#bfffff09')
      glow.addColorStop(.72,'#adfaff22')
      glow.addColorStop(.92,'#ecffffaa')
      glow.addColorStop(1,'#ffffff00')
      ctx.fillStyle=glow
      ctx.fillRect(x-r,y-r,r*2,r*2)
      ctx.beginPath()
      ctx.arc(x-r*.34,y-r*.45,r*.2,0,Math.PI*2)
      ctx.fillStyle='#ffffffd9'
      ctx.fill()
    }
  }
  function paint(time) {
    if(canvas.id==='pool') return paintPool(time)
    const w=canvas.width, h=canvas.height, t=time*.00019
    const data=pixels.data
    for(let y=0;y<h;y++) {
      const v=y/h
      const deep=smooth(Math.min(1,v*1.35))
      for(let x=0;x<w;x++) {
        const u=x/h
        const swell=noise(u*3+t,v*6-t)
        const wave=v*25+1.8*swell+noise(u*5-t,v*12+t)
        const ripple=noise(u*3+t,wave+t)+.64*noise(u*6-t,wave*2-t)+.35*noise(u*11+t,wave*5)
        const pink=noise(u*2+t,v*4)+swell*.6
        const light=(1-deep*.93)*ripple*64+swell*15+pink*16
        const k=(x+y*w)*4
        data[k]=123-65*v+light+pink*36
        data[k+1]=153-10*v+light*.83
        data[k+2]=169-12*v+light*.66+pink*14
        data[k+3]=255
      }
    }
    ctx.putImageData(pixels,0,0)
    for(const a of lights) {
      const phase=a.phase+t*a.speed*6
      const x=w*a.x+7*Math.sin(phase*.5), y=h*a.y+3*Math.cos(phase)
      const r=a.r*h
      const glow=ctx.createRadialGradient(x,y,0,x,y,r*2)
      glow.addColorStop(0,a.bright?'#fffffa':'#ffd2ae')
      glow.addColorStop(.32,a.bright?'#fff2e8':'#ffae98ae')
      glow.addColorStop(.62,'#ff8b8635')
      glow.addColorStop(1,'#ff978200')
      ctx.globalAlpha=(.57+.43*Math.sin(phase))*(a.bright?1:.52)*(1-a.y*.55)
      ctx.fillStyle=glow
      ctx.fillRect(x-r*2,y-r*2,r*4,r*4)
    }
    ctx.globalAlpha=1
  }
  function animate(now) {
    if(now-last>=50) {
      paint(now)
      last=now
    }
    frame=requestAnimationFrame(animate)
  }
  function update() {
    cancelAnimationFrame(frame)
    const pool = document.body.classList.contains('poolside')
    if(document.hidden || (!pool && !document.body.classList.contains('opening'))) return
    canvas=document.getElementById(pool ? 'pool' : 'water')
    ctx=canvas.getContext('2d',{alpha:false})
    const scale=Math.min(1,360/Math.max(innerWidth,innerHeight))
    canvas.width=Math.round(innerWidth*scale)
    canvas.height=Math.round(innerHeight*scale)
    pixels=ctx.createImageData(canvas.width,canvas.height)
    last=performance.now()
    paint(last)
    if(!motion.matches) frame=requestAnimationFrame(animate)
  }
  window.addEventListener('resize',update)
  document.addEventListener('visibilitychange',update)
  motion.addEventListener('change',update)
  update()
  return update
})()
