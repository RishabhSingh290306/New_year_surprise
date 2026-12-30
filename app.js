const memories = [
  { url: "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661313/Screenshot_20261231_012946_Instagram_fdi6cz.jpg",
    caption: "My favourite plot twist of 2026." },
  { url: "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798666505/VID-20261127-WA0017_2_wqtl6i.jpg",
    caption: "Just friends? Yeah, sure." },
  { url: "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661308/Screenshot_20261231_012958_Instagram_psjpxc.jpg",
    caption: "The Summer I Turned Pretty? You, all year." },
  { url: "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661307/Screen_Recording_20261219_171220_WhatsApp_k11qeu.jpg",
    caption: "I said “Raanu” and chose violence. 😭" },
  { url: "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661306/Screenshot_20261231_013018_Instagram_lod60p.jpg",
    caption: "I’d know that smile in a crowded Janpath." },
  { url: "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661306/Screenshot_20261231_013032_Instagram_meqf3q.jpg",
    caption: "My favourite reason to check my phone." },
  { url: "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661307/Screenshot_20261231_013005_Instagram_vt85oc.jpg",
    caption: "Janpath called. They want their cover girl back." },
  { url: "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661309/VID-20261127-WA0017_1_ybhsfe.jpg",
    caption: "Looks like Conrad’s got a little competition 🤭" }
]
const wallPhotos = [memories[0].url, "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661309/20261223_161654_szetal.jpg", memories[2].url, memories[4].url, "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661306/Screenshot_20261231_013304_Instagram_uujejw.jpg", memories[5].url]
const $ = id => document.getElementById(id)
for (const [slot,url] of wallPhotos.entries()) {
  const print = document.createElement('div')
  const image = new Image()
  image.alt = ''
  image.onload = () => print.append(image)
  image.src = url
  print.textContent = ['☀','∞','✈','☾','✧','♫'][slot]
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
    if (/^[a-z]$/i.test(e.key) && e.target.tagName==='BUTTON') document.querySelector('#lock h2').focus({preventScroll:true})
    play(e.key.length===1 ? e.key.toUpperCase() : e.key)
  }
})
$('reset').onclick = resetLock

// Photos and runner share a single moving coordinate system.
const route = $('route')
const stops = [0]
const stride = 390
let path = 'M100 0'
memories.forEach(({url,caption},i) => {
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
  photo.querySelector("image").onerror = () => {
    photo.querySelector("image")?.remove()
    photo.querySelector("text:last-child").textContent = "Cousins Beach • 2027"
    photo.style.cursor = "default"
    photo.onclick = null
  }
  photo.onclick = () => {
    if (i !== index || moving) return
    $('full').src = url
    $('fullnote').textContent = caption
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
    $('note').textContent = memories[index].caption
    $('note').classList.toggle('left',!!(index%2))
    $('note').hidden = false
    $('count').textContent = (index+1)+' / '+memories.length
    $('prev').disabled = index===0
    $('next').disabled = false
    $('next').textContent = index===memories.length-1 ? 'Season finale ▶' : 'Next photo →'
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
$('next').onclick = () => index===memories.length-1 ? openPage('finale') : showPhoto(1)
$('prev').onclick = () => showPhoto(-1)
const pages = ['ocean','cover','lock','letter','album','finale']
let current = 0
function openPage(page) {
  document.querySelector("video").pause()
  cancelAnimationFrame(frame)
  moving = false
  document.body.classList.toggle('poolside',page === 'album')
  document.body.classList.toggle('night',page === 'finale')
  if (page === 'letter' && !unlocked) page = 'lock'
  if (page === 'lock') {
    if (unlocked) page = 'cover'
    else resetLock()
  }
  const sunrise = current === 0 && page === 'cover'
  document.body.classList.toggle('sunrise', sunrise)
  $(pages[current]).hidden = true
  current = pages.indexOf(page)
  $(page).hidden = false
  document.body.classList.toggle('opening',page === 'ocean')
  updateWater()
  $('back').hidden = !current
  if (page === 'album') showPhoto(0)
  const heading = $(page).querySelector('h1,h2')
  heading.tabIndex = -1
  heading.focus({preventScroll:true})
  scrollTo(0,0)
}
document.querySelectorAll('[data-page]').forEach(btn => {
  btn.onclick = () => {
    if (current === 0 && !musicChosen) startMusic()
    openPage(btn.dataset.page)
  }
})
$('back').onclick = () => openPage(pages[current-1])

const song = $('song')
let musicChosen = false
song.volume = .32
function updateMusic() {
  $('music').textContent = song.paused ? '♫ Music off' : '♫ Music on'
  $('music').setAttribute('aria-pressed',String(!song.paused))
}
song.onplay = song.onpause = updateMusic
async function startMusic() {
  musicChosen = true
  try {
    await song.play()
  } catch {
    updateMusic()
    $('music').textContent = '♫ Tap to retry'
  }
}
$('music').onclick = () => {
  musicChosen = true
  if (song.paused) startMusic()
  else song.pause()
}

// The shoreline stretches to fit the screen. Keep the rising sun circular.
new ResizeObserver(([entry]) => {
  const {width,height} = entry.contentRect
  if (!width || !height) return
  const aspect = (width/1440)/(height/540)
  $('sunShape').setAttribute('transform','scale('+1/Math.sqrt(aspect)+' '+Math.sqrt(aspect)+')')
}).observe($('coast'))
