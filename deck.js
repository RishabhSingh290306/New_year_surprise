const deck = (() => {
  const tracks = [
    ['The Summer I Turned Pretty','Main theme','soundtrack.m4a','#ed5934'],
    ['Call It What You Want','Taylor Swift','call-it.mp3','#399890'],
    ['Call It What You Want','Alternate recording','alternate.mp3','#ab5c80']
  ]
  const tape = $('tape')
  tape.volume = .32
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
    try {
      await tape.play()
    } catch (error) {
      if (error.name !== 'AbortError') $('tapeStatus').textContent = 'Press play to retry this tape.'
    }
  }
  function select(index,autoplay=true) {
    selected = (index+tracks.length)%tracks.length
    const [title,artist,file,color] = tracks[selected]
    $('handwriting').textContent = title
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
    item.innerHTML = '<span>0'+(i+1)+'</span><strong>'+title+'</strong><span>'+artist+'</span>'
    item.onclick = () => select(i)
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
  tape.onplay = tape.onpause = tape.ontimeupdate = tape.onloadedmetadata = sync
  tape.onended = () => {
    if (!$('deck').hidden) select(selected+1)
  }
  return {
    enter() {
      resumeTheme = !song.paused
      song.pause()
      $('deck').querySelector('.cta').hidden = !!shortcutFrom
      if (!tape.src) select(0,false)
    },
    leave() {
      tape.pause()
      if (resumeTheme) startMusic()
    }
  }
})()
