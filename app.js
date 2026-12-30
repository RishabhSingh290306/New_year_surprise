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
  'Cousins Beach, you, me, and one very long summer.',
  'Conrad has some competition.',
  'The Summer I Turned Pretty? You, all year.',
  'I’d bring you a blue French horn. Or fries. Probably both.',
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
  photo.querySelector("image").onerror = () => {
    photo.querySelector("image")?.remove()
    photo.querySelector("text:last-child").textContent = "Cousins Beach • 2027"
    photo.style.cursor = "default"
    photo.onclick = null
  }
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
    $('next').textContent = index===photos.length-1 ? 'Season finale ▶' : 'Next photo →'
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
$('next').onclick = () => index===photos.length-1 ? openPage('finale') : showPhoto(1)
$('prev').onclick = () => showPhoto(-1)
const pages = ['cover','lock','letter','quiz','album','finale']
let current = 0
function openPage(page) {
  document.querySelector("video").pause()
  cancelAnimationFrame(frame)
  moving = false
  document.body.classList.toggle("night",page==="album" || page==="finale")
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

const rounds = [
  ['What was your official explanation for all that flirting?',
    ['“It’s a group project.”','“We’re just friends.”','“Blame the weather.”'],1,
    'Just friends. With some very suspicious smiling at our phones.'],
  ['You say “Bacardi Orange.” What do I call it?',
    ['Fanta','Rasna','Tang'],2,
    'I’m never going to see a packet of Tang without thinking of you.'],
  ['We’re in Delhi and you’re styling me for our first date. Which market are we heading to?',
    ['Janpath','Sarojini Nagar','Khan Market'],0,
    'You pick my outfit. I’ll carry the bags and try to keep up.'],
  ['Who would I have to distract to get your full attention at Cousins Beach?',
    ['Conrad','Barney','Ted'],0,
    'Conrad gets the summer. Can I have the other three seasons?'],
  ['What’s our little daily ritual?',
    ['Trading playlists','A midnight movie','Krillion and Wordle'],2,
    'Even when the puzzles are terrible, I look forward to doing them with you.'],
  ['I need to train for a full day of carrying your shopping bags. Which of your hobbies should I join you for?',
    ['Painting','Working out','Pottery'],1,
    'Be gentle on my first gym day. I still need enough strength to open the door for you.'],
  ['Conrad wins favourite character. But which show gets your all-time number one spot?',
    ['The Summer I Turned Pretty','Friends','How I Met Your Mother'],2,
    'That’s why the story of how I met you starts with a yellow umbrella.'],
  ['Which pair belongs on your Taylor Swift playlist?',
    ['“Style” and “Lover”','“The Way I Loved You” and “Call It What You Want”','“August” and “Red”'],1,
    '“Call It What You Want” feels especially fitting for us.'],
  ['What did I hide your letter under?',
    ['A blue French horn','A beach towel','A yellow umbrella'],2,
    'Ted had his umbrella. I had the last little bit of 2026.'],
  ['What streak am I secretly hoping we keep all year?',
    ['Starting and ending 2027 together','Me never saying Raanu again','You going a year without mentioning Conrad'],0,
    'I want to be there next December, laughing about the year we had.']
]
let round, score, streak, best
function startQuiz() {
  round = score = streak = best = 0
  $('replay').hidden = true
  $('skip').hidden = false
  renderRound()
}
function renderRound() {
  const [prompt,answers,correct,note] = rounds[round]
  $('progress').textContent = 'Question '+(round+1)+' / '+rounds.length+'   •   🔥 '+streak+' in a row'
  $('question').textContent = prompt
  $('reaction').textContent = ''
  $('advance').hidden = true
  $('options').replaceChildren()
  answers.forEach((answer,i) => {
    const btn = document.createElement('button')
    btn.textContent = answer
    btn.onclick = () => {
      const hit = i === correct
      if (hit) score++
      streak = hit ? streak+1 : 0
      best = Math.max(streak,best)
      for (const option of $('options').children) option.disabled = true
      const right = $('options').children[correct]
      right.className = 'right'
      right.textContent = '✓ '+right.textContent
      if (!hit) btn.className = 'wrong'
      $('progress').textContent = score+' / '+(round+1)+' correct   •   🔥 '+streak+' in a row'
      $('reaction').textContent = (hit ? 'You got it! ' : 'My answer was “'+answers[correct]+'”. ')+note
      $('advance').textContent = round+1===rounds.length ? 'See our score →' : 'Next question →'
      $('advance').hidden = false
      $('advance').focus()
    }
    $('options').append(btn)
  })
}
$('advance').onclick = () => {
  if (round===rounds.length) return openPage('album')
  round++
  if (round < rounds.length) renderRound()
  else {
    $('progress').textContent = score+' / '+rounds.length+' correct • Best streak '+best
    $('question').textContent = 'Your prize? One date with me.'
    $('reaction').textContent = 'How about a Janpath date? You style me, I buy us fries, and we see how long we can keep a straight face saying “just friends.”'
    $('options').replaceChildren()
    $('advance').textContent = 'Run down Memory Lane →'
    $('skip').hidden = true
    $('replay').hidden = false
  }
  $('question').focus()
}
$('replay').onclick = () => {
  startQuiz()
  $('question').focus()
}
startQuiz()
