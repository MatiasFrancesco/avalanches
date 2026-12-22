import { formatLevel } from '../formatting/level'
import { ATTENTION_LEVELS, LEVEL_STYLES } from '../levelStyles'

const SAMPLE_WIDTH = 40
const SAMPLE_HEIGHT = 12

export function Legend() {
  return (
    <ul aria-label="Legenda">
      {ATTENTION_LEVELS.map((level) => {
        const style = LEVEL_STYLES[level]
        return (
          <li key={level}>
            <svg
              width={SAMPLE_WIDTH}
              height={SAMPLE_HEIGHT}
              aria-hidden="true"
              data-line-style={style.lineStyle}
            >
              <line
                x1={0}
                y1={SAMPLE_HEIGHT / 2}
                x2={SAMPLE_WIDTH}
                y2={SAMPLE_HEIGHT / 2}
                stroke={style.color}
                strokeWidth={style.weight}
                strokeDasharray={style.dashArray}
              />
            </svg>
            {formatLevel(level)}
          </li>
        )
      })}
    </ul>
  )
}
