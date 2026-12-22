import { MAP_ATTRIBUTION } from '../map/mapTiles'

type AssessmentNotesProps = {
  attributions: readonly string[]
}

const SLOPES_ABOVE_LIMIT =
  'La valutazione considera solo il terreno su cui passa il percorso, non i pendii sovrastanti da cui una valanga può scendere.'

export function AssessmentNotes({ attributions }: AssessmentNotesProps) {
  return (
    <>
      <p>{SLOPES_ABOVE_LIMIT}</p>
      <ul aria-label="Attribuzioni">
        {[...attributions, MAP_ATTRIBUTION].map((attribution) => (
          <li key={attribution}>{attribution}</li>
        ))}
      </ul>
    </>
  )
}
