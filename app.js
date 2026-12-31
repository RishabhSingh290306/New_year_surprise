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
const message = text => $('guessStatus').textContent = text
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
      return message('Out of guesses. Try again!')
    }
    message('')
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

const pages = ['ocean','cover','lock','letter','album','deck','finale']
let current = 0
function openPage(page) {
  document.querySelector("video").pause()
  if (pages[current] === 'deck') deck.leave()
  document.body.classList.toggle('listening',page === 'deck')
  if (page === 'deck') deck.enter()
  if (pages[current] === "album") dive.leave()
  document.body.classList.toggle('diving',page === 'album')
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
  if (page === 'album') dive.enter()
  const heading = $(page).querySelector('h1,h2')
  heading.tabIndex = -1
  heading.focus({preventScroll:true})
  scrollTo(0,0)
}
document.querySelectorAll('[data-page]').forEach(btn => {
  btn.onclick = () => {
    openPage(btn.dataset.page)
  }
})
let shortcutFrom = null
$('library').onclick = () => {
  shortcutFrom = pages[current]
  openPage('deck')
}
$('back').onclick = () => {
  const previous = shortcutFrom || pages[current-1]
  shortcutFrom = null
  openPage(previous)
}

const song = $('song')
let waitingForGesture = false
song.volume = 0.128
function updateMusic() {
  $('music').textContent = song.paused ? '♫ Music off' : '♫ Music on'
  $('music').setAttribute('aria-pressed',String(!song.paused))
}
song.onplay = song.onpause = updateMusic
async function startMusic() {
  waitingForGesture = false
  try {
    await song.play()
  } catch (error) {
    if (error.name === 'AbortError' || !song.paused) return
    waitingForGesture = error.name === 'NotAllowedError'
    updateMusic()
    $('music').textContent = waitingForGesture ? '♫ Tap for music' : '♫ Tap to retry'
  }
}
$('music').onclick = () => {
  waitingForGesture = false
  if (song.paused) startMusic()
  else song.pause()
}

function unlockAudio(event) {
  if (pages[current] === 'deck' || !waitingForGesture || $('music').contains(event.target)) return
  startMusic()
}
document.addEventListener('click', unlockAudio)
document.addEventListener('keydown', unlockAudio)
startMusic()

// The shoreline stretches to fit the screen. Keep the rising sun circular.
new ResizeObserver(([entry]) => {
  const {width,height} = entry.contentRect
  if (!width || !height) return
  const aspect = (width/1440)/(height/540)
  $('sunShape').setAttribute('transform','scale('+1/Math.sqrt(aspect)+' '+Math.sqrt(aspect)+')')
}).observe($('coast'))
