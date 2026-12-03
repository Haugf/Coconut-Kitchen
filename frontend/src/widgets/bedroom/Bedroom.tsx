import '@fontsource-variable/figtree'
import '@fontsource/mountains-of-christmas/latin-700.css'
import { useEffect, useState } from 'react'
import { useWidgetData } from '../../lib/useWidgetData'
import { useNow } from '../../lib/useNow'
import { useMessages } from '../../lib/useMessages'
import { sceneFor } from '../../scenes'
import { describe } from '../weather/codes'
import type { CalendarData, CalendarEvent, WeatherData } from '../terrain/types'
import { eventsOn, clock } from '../terrain/day'
import { useNowPlaying } from '../kitchen/Playing'
import { moonOn, moonPath } from '../haunted/night'
import { Skyline } from './Skyline'
import { adventDay } from './manhattan'
import './bedroom.css'

/*
  The bedroom: an always-on clock. Big time, date and weather, the day's
  calendar, what the speaker is playing, the moon and the latest note from
  a phone, with a Manhattan advent calendar in the corner. From 10 pm (the
  night scene) it turns a dim warm red, shows tomorrow, and nothing moves.

  ?day=12 tries another December day, ?time=night the night look, and
  ?calm stops the city's motion, on this screen only.
*/

const W = 1280
const H = 720

/** Scale the 1280x720 design to whatever the window is. */
function useStageScale(): number {
  const fit = () => Math.min(window.innerWidth / W, window.innerHeight / H)
  const [k, setK] = useState(fit)
  useEffect(() => {
    const on = () => setK(fit())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return k
}

function whoLine(e: CalendarEvent): string {
  return (e.who ?? []).join(' & ')
}

function progress(pos: number, at: string, playing: boolean, now: Date, dur: number): number {
  let p = pos
  if (playing) p += Math.max(0, (now.getTime() - Date.parse(at)) / 1000)
  return dur > 0 ? Math.min(p, dur) : p
}

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

export function Bedroom() {
  const clockNow = useNow(1000)
  const cal = useWidgetData<CalendarData>('/api/calendar', 5 * 60 * 1000)
  const wx = useWidgetData<WeatherData>('/api/weather', 10 * 60 * 1000)
  const np = useNowPlaying()
  const message = useMessages()
  const k = useStageScale()

  const q = new URLSearchParams(window.location.search)
  const tryDay = Number(q.get('day'))
  const now = tryDay ? new Date(new Date(clockNow).setMonth(11, tryDay)) : clockNow
  const night = q.get('time') === 'night' || (q.get('time') !== 'day' && !!sceneFor(clockNow).dim)
  const still = night || q.has('calm')

  const hours = now.getHours() % 12 || 12
  const minutes = String(now.getMinutes()).padStart(2, '0')
  const date = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

  const listDay = new Date(now)
  if (night && now.getHours() >= 12) listDay.setDate(now.getDate() + 1)
  const events = eventsOn(cal.data?.events ?? [], listDay)
    .filter((e) => night || e.allDay || !e.end || new Date(e.end) > now)
    .slice(0, 3)
  const listHeading = listDay.getDate() === now.getDate() ? 'Today' : 'Tomorrow'

  const moon = moonOn(now)
  const day = adventDay(now)
  const caption = day === 0 ? 'Manhattan' : day >= 25 ? 'Merry Christmas' : `Manhattan · Day ${day} · ${25 - day} to go`

  const dur = np?.duration ?? 0
  const pos = np ? progress(np.position ?? 0, np.at, np.state === 'playing', clockNow, dur) : 0

  return (
    <div className={night ? 'bedroom is-night' : 'bedroom'}>
      <div className="bd-stage" style={{ transform: `scale(${k})` }}>
        <div className="bd-left">
          <p className="bd-clock bd-ink">
            {hours}:{minutes}
          </p>
          <p className="bd-date bd-soft">{date}</p>
          {wx.data && (
            <p className="bd-weather bd-soft">
              <span className="bd-ink">{Math.round(wx.data.temp)}°</span> {describe(wx.data.code)}
              {wx.data.days[0] && ` · H ${Math.round(wx.data.days[0].high)} · L ${Math.round(wx.data.days[0].low)}`}
            </p>
          )}

          <section className="bd-section bd-cal">
            <h2 className="bd-label">{listHeading}</h2>
            {events.length === 0 ? (
              <p className="bd-soft bd-row">Nothing on the calendar.</p>
            ) : (
              events.map((e, i) => (
                <p key={i} className="bd-row">
                  <span className="bd-when bd-soft">{e.allDay ? 'All day' : clock(new Date(e.start))}</span>
                  <span className="bd-what bd-ink">{e.title}</span>
                  {whoLine(e) && <span className="bd-who bd-label">{whoLine(e)}</span>}
                </p>
              ))
            )}
          </section>

          {np && (
            <section className="bd-section bd-music">
              <h2 className="bd-label">
                {np.speaker ? `On ${np.speaker}` : 'Playing'}
                {np.app ? ` · ${np.app}` : ''}
              </h2>
              <p className="bd-song bd-ink">{np.title}</p>
              {np.subtitle && <p className="bd-artist bd-soft">{np.subtitle}</p>}
              {dur > 0 && !np.live && (
                <div className="bd-progress">
                  <span className="bd-track">
                    <span className="bd-fill" style={{ width: `${(pos / dur) * 100}%` }} />
                  </span>
                  <span className="bd-label bd-time">
                    {mmss(pos)} of {mmss(dur)}
                  </span>
                </div>
              )}
            </section>
          )}
        </div>

        <div className="bd-right">
          <div className="bd-moon">
            <div>
              <p className="bd-label">Moon</p>
              <p className="bd-soft bd-moon-name">{moon.name}</p>
            </div>
            <svg width="96" height="96" viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="46" className="bd-moon-dark" />
              <path d={moonPath(moon.phase, 50, 50, 46)} className="bd-moon-lit" />
            </svg>
          </div>
          {message && (
            <div className="bd-note">
              <p className="bd-label">{message.source ? `Note · ${message.source}` : 'Note'}</p>
              <p className="bd-ink bd-note-text">{message.text}</p>
            </div>
          )}
        </div>

        <div className="bd-city">
          <Skyline day={day} still={still} />
          <p className="bd-caption">{caption}</p>
        </div>
      </div>
    </div>
  )
}
