const deck = (() => {
  const tracks = [
    ['Call It What You Want','Taylor Swift','call-it.mp3','#399890'],
    ['Stupid Song','Olivia Rodrigo','stupid-song.mp3','#ed5934'],
    ['Purple (Happy Version)','Olivia Rodrigo','purple.mp3','#9564b8'],
    ['Cigarette Smoke','Olivia Rodrigo','cigarette-smoke.mp3','#557698'],
    ['U Me ♡ (Instrumental)','Olivia Rodrigo · Djancarlo Shatunov','u-me.mp3','#ab5c80']
  ]
  const tape = $('tape')
  tape.volume = .32
  const notes = [
    'For two “just friends” who flirt an awful lot.',
    'For the stupid grin I get when you text me.',
    'For the days you make brighter just by showing up.',
    'For our late-night conversations.',
    'You sing, I’ll play guitar. Deal?',
    'A private concert for one. Sorry, Conrad.',
    'I’d learn your favourite song just to hear you sing along.',
    'If you’re smiling right now, I’m counting this as a successful gig.'
  ]
  let note = 0
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  $('guitar').onclick = () => {
    note = (note+1)%notes.length
    $('dedication').textContent = notes[note]
    if (!reduced.matches) $('guitar').animate([{rotate:'-7deg'},{rotate:'6deg'},{rotate:'0deg'}],350)
  }

  const meter = $('meter').getContext('2d')
  let context, analyser, bins, animation
  function drawLevel() {
    cancelAnimationFrame(animation)
    meter.clearRect(0,0,320,36)
    if (analyser) analyser.getByteFrequencyData(bins)
    for (let i=0;i<32;i++) {
      const level = tape.paused ? 1 : Math.max(1,Math.round((bins?.[1+Math.floor(i*i/12)] || 0)/26))
      for (let j=0;j<level;j++) {
        meter.fillStyle = j>7 ? '#ff7353' : j>5 ? '#ffd279' : '#92e0ad'
        meter.fillRect(i*10,33-j*3.5,7,2.5)
      }
    }
    if (!tape.paused && !reduced.matches) animation=requestAnimationFrame(drawLevel)
  }
  function prepareMeter() {
    if (!window.AudioContext) return
    if (!context) {
      context = new AudioContext()
      analyser = context.createAnalyser()
      analyser.fftSize = 512
      bins = new Uint8Array(analyser.frequencyBinCount)
      context.createMediaElementSource(tape).connect(analyser).connect(context.destination)
    }
    if (context.state==='suspended') context.resume()
  }
  let selected = 0
  let resumeTheme = false

  function time(seconds) {
    return Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0')
  }
  function sync() {
    const playing = !tape.paused
    $('cassette').classList.toggle('playing',playing)
    $('playTape').textContent = playing ? 'Ⅱ' : '▶︎'
    $('playTape').setAttribute('aria-label',playing ? 'Pause' : 'Play')
    $('elapsed').textContent = time(tape.currentTime)
    $('length').textContent = tape.duration ? time(tape.duration) : '–:––'
    $('seek').disabled = !tape.duration
    $('seek').value = tape.duration ? 100*tape.currentTime/tape.duration : 0
  }
  async function play() {
    $('tapeStatus').textContent = ''
    try { prepareMeter() } catch { /* Native playback still works without metering. */ }
    try {
      await tape.play()
    } catch (error) {
      if (error.name !== 'AbortError') $('tapeStatus').textContent = 'Press play to retry this tape.'
    }
  }
  function select(index,autoplay=true) {
    selected = (index+tracks.length)%tracks.length
    const [title,artist,file,color] = tracks[selected]
    note = selected
    $('dedication').textContent = notes[note]
    $('handwriting').textContent = title
    if (autoplay && !reduced.matches) {
      $('cassette').animate([
        {transform:'translateY(-12px) rotate(-3deg) scale(.85)',opacity:.15},
        {transform:'translateY(4px) scale(1.01)',opacity:1,offset:.8},
        {transform:'none'}
      ],{duration:420,easing:'ease-out'})
    }
    $('cassette').style.setProperty('--stripe',color)
    Array.from($('tapes').children).forEach((item,i)=>item.setAttribute('aria-current',i===selected?'true':'false'))
    tape.src = file
    tape.setAttribute('aria-label',title+' — '+artist)
    sync()
    if (autoplay) play()
  }
  tracks.forEach(([title,artist,file,color],i)=>{
    const item = document.createElement('button')
    item.style.setProperty('--stripe',color)
    item.innerHTML = '<span class="mini" aria-hidden="true"></span><strong>'+title+'</strong><span>'+artist+'</span>'
    item.onclick = () => i === selected ? $('playTape').click() : select(i)
    $('tapes').append(item)
  })
  $('seek').oninput = () => {
    if (tape.duration) tape.currentTime = tape.duration*$('seek').value/100
  }
  $('previousTape').onclick = () => select(selected-1)
  $('nextTape').onclick = () => select(selected+1)
  $('playTape').onclick = () => tape.paused ? play() : tape.pause()
  $('loopTape').onclick = () => {
    tape.loop = !tape.loop
    $('loopTape').setAttribute('aria-pressed',String(tape.loop))
  }
  $('cassette').onclick = () => $('playTape').click()
  $('cassette').onkeydown = event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      $('playTape').click()
    }
  }
  tape.onplay = tape.onpause = () => {
    sync()
    $('transportState').textContent = tape.paused ? 'PAUSE' : 'PLAY'
    drawLevel()
  }
  tape.ontimeupdate = tape.onloadedmetadata = sync
  tape.onended = () => {
    if (!$('deck').hidden) select(selected+1)
  }
  return {
    enter() {
      resumeTheme = !song.paused
      song.pause()
      $('deck').querySelector('.cta').hidden = !!shortcutFrom
      if (!tape.src) select(0,false)
      drawLevel()
    },
    leave() {
      tape.pause()
      if (resumeTheme) startMusic()
    }
  }
})()
