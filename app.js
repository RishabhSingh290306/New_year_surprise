const photos = [
  "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661313/Screenshot_20261231_012946_Instagram_fdi6cz.jpg",
  "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661309/Screenshot_20261216_220925_WhatsApp_z9ohfo.jpg",
  "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661309/Screenshot_20261216_183857_WhatsApp_ki2nns.jpg",
  "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661309/20261223_161654_szetal.jpg",
  "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661309/VID-20261127-WA0017_1_ybhsfe.jpg",
  "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661308/Screenshot_20261231_012958_Instagram_psjpxc.jpg",
  "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661307/Screen_Recording_20261219_171220_WhatsApp_k11qeu.jpg",
  "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661306/Screenshot_20261231_013018_Instagram_lod60p.jpg",
  "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661306/Screenshot_20261231_013304_Instagram_uujejw.jpg",
  "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661306/Screenshot_20261231_013108_Instagram_ucup6g.jpg",
  "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661306/Screenshot_20261231_013032_Instagram_meqf3q.jpg"
]
const notes = [
  'My favourite plot twist of 2026.',
  '“Just friends.” Sure. ♡',
  'You make me smile at my phone.',
  'One beach date this year, please?',
  'Conrad has some competition.',
  'The Summer I Turned Pretty? You, all year.',
  'How I Met Your Mother deserves a rewatch with you.',
  'Call It What You Want. I call it luck.',
  'Yes, you’re getting pampered again.',
  'My shweetu, even on the grumpy days.',
  'Here’s to a whole album of us next year.'
]
const $ = id => document.getElementById(id)
for (const [slot,i] of [0,3,5,7,8,10].entries()) {
  const print = document.createElement('div')
  const image = new Image()
  image.alt = ''
  image.onload = () => print.append(image)
  image.src = photos[i]
  print.textContent = ['☀','☂','✈','☾','✧','♫'][slot]
  $('wall').append(print)
}

let unlocked = false
const secret = 'RAANU'
let guess = ''
let row = 0
const message = text => $('hint').textContent = text
function paint() {
  Array.from($('board').children[row].children).forEach((tile,i) => {
    tile.textContent = guess[i] || ''
  })
}
function resetLock() {
  row = 0
  guess = ''
  $('board').innerHTML = ('<div>'+'<span></span>'.repeat(5)+'</div>').repeat(6)
  for (const key of $('keys').querySelectorAll('button')) key.className = ''
  message('Guess five letters, then press Enter.')
  $('reset').hidden = true
}
function play(key) {
  if (unlocked || row >= 6) return
  if (key === 'Enter') {
    if (guess.length !== 5) return message('Fill all five squares first.')
    const left = [...secret]
    const result = [...guess].map((c,i) => {
      if (c !== left[i]) return 'miss'
      left[i] = null
      return 'exact'
    })
    const rank = ['', 'miss','near','exact']
    result.forEach((state,i) => {
      const letter = guess[i]
      const pos = left.indexOf(letter)
      if (state === 'miss' && pos !== -1) {
        left[pos] = null
        result[i] = 'near'
      }
      const tile = $('board').children[row].children[i]
      tile.className = result[i]
      tile.setAttribute('aria-label',letter+' '+result[i])
      const button = $('key'+letter)
      if (rank.indexOf(button.className)<rank.indexOf(result[i])) button.className = result[i]
    })
    row++
    if (guess === secret) {
      unlocked = true
      message('🔥 Streak saved! You just made me smile again.')
      document.querySelector('#cover .cta').textContent = 'Read your letter'
      $('read').hidden = false
      $('read').focus()
      return
    }
    guess = ''
    if (row === 6) {
      $('reset').hidden = false
      return message('It’s Raanu. Try again, our streak is safe!')
    }
    message(row >= 4 ? 'R A A _ U  •  Just one letter left!' : 'It starts with R and has two A’s.')
  } else if (key === 'Backspace') guess = guess.slice(0,-1)
  else if (/^[A-Z]$/.test(key) && guess.length<5) guess += key
  paint()
}
for (const line of ['QWERTYUIOP','ASDFGHJKL','ZXCVBNM']) {
  const group = document.createElement('div')
  const letters = [...line]
  if (line.startsWith('Z')) {
    letters.unshift('Enter')
    letters.push('Backspace')
  }
  for (const letter of letters) {
    const key = document.createElement('button')
    key.textContent = letter === 'Backspace' ? '⌫' : letter
    key.id = 'key'+letter
    key.setAttribute('aria-label',letter)
    key.onclick = () => play(letter)
    group.append(key)
  }
  $('keys').append(group)
}
document.addEventListener('keydown',e => {
  if ($('lock').hidden || unlocked || row===6 || e.ctrlKey || e.metaKey || e.altKey) return
  if (e.key === 'Enter' && !$('keys').contains(e.target) && e.target.tagName==='BUTTON') return
  if (/^[a-z]$/i.test(e.key) || ['Enter','Backspace'].includes(e.key)) {
    e.preventDefault()
    play(e.key.length===1 ? e.key.toUpperCase() : e.key)
  }
})
$('reset').onclick = resetLock

// Photos and runner share a single moving coordinate system.
const route = $('route')
const stops = [0]
const stride = 390
let path = 'M100 0'
photos.forEach((url,i) => {
  const y = (i+1)*stride
  const right = i%2
  const x = right ? 194 : 226
  const bend = right ? 22 : 398
  path += ' C'+[bend,y-300,bend,y-80,x,y].join(' ')
  route.setAttribute('d',path)
  stops.push(route.getTotalLength())
  const photo = document.createElementNS(route.namespaceURI,'g')
  photo.setAttribute('transform','translate('+(right?235:15)+' '+(y-254)+') rotate('+(right?4:-4)+' 85 128)')
  photo.innerHTML = `
    <rect width="170" height="270" rx="4" fill="#fff9e9"/>
    <rect x="7" y="7" width="156" height="242" fill="#39345a"/>
    <text x="85" y="150" font-size="55" text-anchor="middle" fill="#ffcf83">✧</text>
    <image href="${url}" x="7" y="7" width="156" height="242" preserveAspectRatio="xMidYMid meet"/>
    <rect x="52" y="-8" width="66" height="20" fill="#f7ca82" opacity=".8"/>
    <text x="85" y="264" fill="#352944" font-size="12" text-anchor="middle">Tap to enlarge</text>`
  photo.onclick = () => {
    if (i !== index || moving) return
    $('full').src = url
    $('fullnote').textContent = notes[i]
    $('zoom').showModal()
  }
  $('prints').append(photo)
})
$('close').onclick = () => $('zoom').close()
let index = 0
let frame, moving
function showPhoto(step) {
  if (moving) return
  moving = true
  const start = step ? stops[index+1] : stops[index]
  index += step
  const end = stops[index+1]
  $('prev').disabled = $('next').disabled = true
  $('note').hidden = true
  $('count').textContent = 'Running…'
  const began = performance.now()
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  $('boy').classList.add('running')
  function move(time) {
    const t = still ? 1 : Math.min(1, Math.max(0,(time-began)/1450))
    const point = route.getPointAtLength(start+(end-start)*t*t*(3-2*t))
    $('track').setAttribute('transform','translate(0 '+(327-point.y)+')')
    $('runner').setAttribute('transform','translate('+point.x+' 327) scale('+(index%2?1.16:-1.16)+' 1.16)')
    if (t<1) {
      frame = requestAnimationFrame(move)
      return
    }
    moving = false
    $('boy').classList.remove('running')
    $('note').textContent = notes[index]
    $('note').classList.toggle('left',!!(index%2))
    $('note').hidden = false
    $('count').textContent = (index+1)+' / '+photos.length
    $('prev').disabled = index===0
    $('next').disabled = false
    $('next').textContent = index===photos.length-1 ? 'Midnight wish ✦' : 'Next photo →'
    if (!still) {
      for (let n=0;n<32;n++) {
        const spark = document.createElement('span')
        spark.className = 'spark'
        spark.style.left = index%2 ? '74%' : '26%'
        $('lane').append(spark)
        spark.animate([{transform:'scale(1)'},{transform:'translate('+Math.cos(n)*185+'px,'+Math.sin(n)*185+'px) scale(0)',opacity:0}],{duration:700+n*15}).onfinish=()=>spark.remove()
      }
    }
  }
  frame = requestAnimationFrame(move)
}
$('next').onclick = () => index===photos.length-1 ? openPage('wish') : showPhoto(1)
$('prev').onclick = () => showPhoto(-1)
const pages = ['cover','lock','letter','album','wish']
let current = 0
function openPage(page) {
  resetWish()
  cancelAnimationFrame(frame)
  moving = false
  document.body.classList.toggle("night",page==="album")
  if (page === 'letter' && !unlocked) page = 'lock'
  if (page === 'lock') {
    if (unlocked) page = 'cover'
    else resetLock()
  }
  $(pages[current]).hidden = true
  current = pages.indexOf(page)
  $(page).hidden = false
  $('back').hidden = !current
  if (page === 'album') showPhoto(0)
  const heading = $(page).querySelector('h1,h2')
  heading.tabIndex = -1
  heading.focus({preventScroll:true})
  scrollTo(0,0)
}
document.querySelectorAll('[data-page]').forEach(btn => {
  btn.onclick = () => openPage(btn.dataset.page)
})
$('back').onclick = () => openPage(pages[current-1])
const dreams = [
  'I pictured us squeezed under one yellow umbrella. I’d let my shoulder get soaked just to keep you dry.',
  'I pictured us barefoot on the beach at sunset, taking a blurry selfie you’d make me retake twelve times. I’d keep the first one.',
  'I pictured us on the same sofa, hiding our Wordle guesses from each other. That’s the streak I want to keep.'
]
let wishTimer
function resetWish() {
  clearTimeout(wishTimer)
  $('sky').hidden = true
  $('invitation').hidden = false
  document.querySelectorAll('.firework').forEach(piece => piece.remove())
}
function chooseStar() {
  resetWish()
  document.body.classList.add('night')
  $('invitation').hidden = $('launch').hidden = $('reveal').hidden = true
  $('sky').hidden = $('choose').hidden = false
  $('clock').textContent = '11:59 PM'
  $('sky').querySelector('small').firstChild.textContent = '31 December 2026  ✦  '
  $('choose').querySelector('h2').focus()
  scrollTo(0,0)
}
$('celebrate').onclick = $('again').onclick = chooseStar

function fireworks() {
  for (const [x,y,delay,color] of [[20,22,0,'#ffdf82'],[82,31,420,'#fda6cc'],[50,14,900,'#a0eaff'],[18,70,1400,'#fda6cc'],[85,74,1800,'#ffdf82']]) {
    for (let i=0;i<32;i++) {
      const dot = document.createElement('span')
      dot.className = 'firework'
      dot.style.cssText = 'left:'+x+'%;top:'+y+'%;color:'+color
      $('sky').append(dot)
      const angle = i*Math.PI/16
      const radius = i%2 ? 13 : 21
      const dx = Math.cos(angle)*radius
      const dy = Math.sin(angle)*radius
      dot.animate([
        {opacity:1,transform:'translate(0,0)'},
        {opacity:1,transform:'translate('+dx+'vmin,'+dy+'vmin)',offset:.55},
        {opacity:0,transform:'translate('+dx*1.2+'vmin,'+(dy*1.2+8)+'vmin)'}
      ],{duration:1600,delay,easing:'ease-out'}).onfinish = () => dot.remove()
    }
  }
}
document.querySelectorAll('#stars button').forEach((star,i) => {
  star.onclick = () => {
    $('choose').hidden = true
    $('launch').hidden = false
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let seconds = still ? 0 : 3
    function tick() {
      if (seconds > 0) {
        $('seconds').textContent = seconds--
        wishTimer = setTimeout(tick,1000)
        return
      }
      $('launch').hidden = true
      $('sky').querySelector('small').firstChild.textContent = '1 January 2027  ✦  '
      $('clock').textContent = '12:00 AM'
      $('dream').textContent = dreams[i]
      $('reveal').hidden = false
      $('reveal').querySelector('h2').focus()
      if (!still) fireworks()
    }
    tick()
  }
})

// Original music-box arpeggios
let audio, timer, beat = 0
const harmony = [[50,57,64,66,73],[47,54,62,69,71],[43,55,59,66,69],[45,52,61,64,71]]
function chime() {
  const chord = harmony[Math.floor(beat/8)%4]
  const note = chord[[0,2,3,1,4,3,2,1][beat++%8]]
  const voice = audio.createOscillator()
  const volume = audio.createGain()
  const now = audio.currentTime
  voice.frequency.value = 440*2**((note-69)/12)
  volume.gain.setValueAtTime(0,now)
  volume.gain.linearRampToValueAtTime(.07,now+.04)
  volume.gain.exponentialRampToValueAtTime(.0001,now+2.6)
  voice.connect(volume).connect(audio.destination)
  voice.start()
  voice.stop(now+2.7)
}
$('music').onclick = async () => {
  audio ||= new AudioContext()
  if (timer) {
    clearInterval(timer)
    timer = null
    await audio.suspend()
  } else {
    await audio.resume()
    chime()
    timer = setInterval(chime,440)
  }
  $('music').textContent = timer ? '♫   Music on' : '♫   Music off'
  $('music').setAttribute('aria-pressed',String(!!timer))
}
