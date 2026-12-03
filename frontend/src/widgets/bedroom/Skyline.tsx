import { useMemo } from 'react'
import { buildManhattan, ORDER } from './manhattan'

/*
  The Manhattan advent calendar: felt towers in CSS 3D, 24 windows that
  are the drawers. Opened days glow warm, today's window slides out with
  a gift hopping on it, the rest stay dark. The city sways slowly and a
  train and two cabs go by. When `still` is set (overnight, or ?calm)
  nothing moves.
*/

export function Skyline({ day, still }: { day: number; still: boolean }) {
  const scene = useMemo(() => buildManhattan(), [])

  return (
    <div className={still ? 'bd-sky is-still' : 'bd-sky'} aria-hidden="true">
      <div className="bd-scene">
        <div className="bd-pc bd-cotton bd-ground" />
        {scene.pieces.map((p, i) => (
          <div key={i} className={p.cls} style={p.style} />
        ))}
        {scene.movers.map((m, i) => (
          <div key={`m${i}`} className="bd-mover" style={{ animation: m.anim }}>
            {m.pieces.map((p, j) => (
              <div key={j} className={p.cls} style={p.style} />
            ))}
          </div>
        ))}
        {scene.slots.slice(0, 24).map((s, i) => {
          const n = ORDER[i]
          const state = n === day ? 'today' : n < day ? 'open' : 'shut'
          return (
            <div key={`w${n}`} className="bd-cw" style={{ transform: `translate3d(${s.x}px,${s.y}px,${s.z + 1}px)` }}>
              <div className="bd-cell">
                {state === 'today' ? (
                  <div className="bd-drawer">
                    <div className="bd-side bd-side-top" />
                    <div className="bd-side bd-side-bottom" />
                    <div className="bd-side bd-side-left" />
                    <div className="bd-side bd-side-right" />
                    <div className="bd-df bd-felt is-today">{n}</div>
                    <div className="bd-glow bd-halo" />
                    <div className="bd-gift">
                      <div className="bd-hop">
                        <div className="bd-gf bd-gf-front" />
                        <div className="bd-gf bd-gf-back" />
                        <div className="bd-gf bd-gf-left" />
                        <div className="bd-gf bd-gf-right" />
                        <div className="bd-gf-top" />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className={`bd-df bd-felt is-${state}`}>{n}</div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
