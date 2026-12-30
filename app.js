const photos = [
  "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661313/Screenshot_20261231_012946_Instagram_fdi6cz.jpg",
  "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661309/Screenshot_20261216_220925_WhatsApp_z9ohfo.jpg",
  "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661309/Screenshot_20261216_183857_WhatsApp_ki2nns.jpg",
  "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661309/20261223_161654_szetal.jpg",
  "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661309/VID-20261127-WA0017_1_ybhsfe.jpg",
  "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661308/Screenshot_20261231_012958_Instagram_psjpxc.jpg",
  "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661308/Screenshot_20261216_153215_WhatsApp_ei8xh8.jpg",
  "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661307/Screen_Recording_20261219_171220_WhatsApp_k11qeu.jpg",
  "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661306/Screenshot_20261231_013028_Instagram_wxuax6.jpg",
  "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661306/Screenshot_20261231_013018_Instagram_lod60p.jpg",
  "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661306/Screenshot_20261231_013304_Instagram_uujejw.jpg",
  "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661306/Screenshot_20261231_013108_Instagram_ucup6g.jpg",
  "https://res.cloudinary.com/dxt4kt6b3/image/upload/v1798661306/Screenshot_20261231_013032_Instagram_meqf3q.jpg"
]
const notes = [
  'My favourite plot twist of 2026.',
  '“Just friends.” Sure, babu. ♡',
  'You make me smile at my phone.',
  'One beach date this year, please?',
  'Conrad has some competition.',
  'The Summer I Turned Pretty? You, all year.',
  'My favourite notification.',
  'How I Met Your Mother deserves a rewatch with you.',
  'You bring the playlist. I’ll bring the snacks.',
  'Call It What You Want. I call it luck.',
  'Yes, you’re getting pampered again.',
  'My shweetu, even on the grumpy days.',
  'Here’s to a whole album of us next year.'
]
const $ = id => document.getElementById(id)
let index = 0
function showPhoto(step) {
  index = (index + step + photos.length) % photos.length
  const img = $('photo')
  img.hidden = true
  $('placeholder').hidden = false
  img.onload = () => {
    img.hidden = false
    $('placeholder').hidden = true
  }
  img.src = photos[index]
  document.querySelector('figcaption').textContent = notes[index]
  $('count').textContent = (index + 1) + ' / ' + photos.length
}
$('next').onclick = () => showPhoto(1)
$('prev').onclick = () => showPhoto(-1)
const pages = ['cover','letter','album','wish']
let current = 0
function openPage(page) {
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
$('celebrate').onclick = () => {
  $('celebrate').textContent = 'I love you, Nandani ♥'
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  for (let n=0;n<70;n++) {
    const piece = document.createElement('i')
    piece.textContent = ['♥','✦','♡'][n%3]
    piece.setAttribute('aria-hidden','true')
    piece.style.left = Math.random()*98+'vw'
    piece.style.fontSize = 12+Math.random()*25+'px'
    document.body.append(piece)
    piece.animate({transform:['translateY(0)','translateY(115vh) rotate(360deg)']},
      {duration:2400+Math.random()*2200,delay:Math.random()*1400}).onfinish = () => piece.remove()
  }
}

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
