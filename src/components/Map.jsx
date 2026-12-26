import { motion } from 'framer-motion'

const photos = import.meta.glob('../media/photos/*.jpg', { eager: true, query: '?url', import: 'default' })
const cover = (name) => photos[`../media/photos/${name}.jpg`] ?? Object.values(photos)[0]

export const ROOMS = [
  { id: 'story', name: 'Our Story', inside: 'Seven chapters and every month', cover: '04-mirror-pout' },
  { id: 'gallery', name: 'The Gallery', inside: 'Photos and little videos', cover: '00-us' },
  { id: 'letters', name: 'The Letter Room', inside: 'Letters to open when you need them', cover: '12-cafe-hands' },
  { id: 'tales', name: 'The Library', inside: 'Fairytales about a princess', cover: '01-birthday-pink' },
  { id: 'words', name: 'Our Words', inside: 'Real messages and our numbers', cover: '10-hands-and-flowers' },
  { id: 'you', name: 'All About You', inside: 'Your world and 19 reasons', cover: '07-that-smile' },
  { id: 'games', name: 'The Quiz Room', inside: 'How well do you remember?', cover: '05-game-day' },
  { id: 'wishes', name: 'The Birthday Room', inside: 'Your cake and nineteen candles', cover: '02-birthday-laugh' },
  { id: 'lanterns', name: 'Lantern Night', inside: 'Release your wishes', cover: '13-night-walk' },
  { id: 'letter', name: 'A Letter For You', inside: 'Save this one for last', cover: '08-by-your-side' },
]

export default function Map({ visited, onEnter }) {
  return (
    <div className="map">
      <header className="map-head">
        <p className="eyebrow">Chapter 19</p>
        <h1 className="script map-title">Happy Birthday</h1>
        <h2 className="hero-name">Sikuka Nyirenda Libimba</h2>
        <p className="map-note">Here is your map. Step into any room, stay as long as you like, then come back for the next one.</p>
      </header>
      <ol className="rooms">
        {ROOMS.map((r, i) => (
          <motion.li key={r.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
            <button className="room" onClick={() => onEnter(r.id)}>
              <img src={cover(r.cover)} alt="" />
              <span className="room-text">
                <small>{visited.includes(r.id) ? 'Visited' : `Room ${i + 1}`}</small>
                <strong>{r.name}</strong>
                <span>{r.inside}</span>
              </span>
            </button>
          </motion.li>
        ))}
      </ol>
    </div>
  )
}
