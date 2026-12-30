// Layer moving bands of reflected light with softly defocused sun glints.
const updateWater = (() => {
  const canvas = document.getElementById('water')
  const ctx = canvas.getContext('2d',{alpha:false})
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
  function paint(time) {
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
    if(document.hidden || !document.body.classList.contains('opening')) return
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
