import { useId } from 'react'
import type { BulletinInfo as Bulletin } from '../api/types'

type BulletinInfoProps = {
  bulletin: Bulletin
}

const LOCAL_DATE_TIME_FORMAT = new Intl.DateTimeFormat('it-IT', {
  day: 'numeric',
  month: 'long',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Rome',
})

export function BulletinInfo({ bulletin }: BulletinInfoProps) {
  const headingId = useId()

  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId}>Bollettino</h2>
      {bulletin.isExpired && <p>Bollettino scaduto</p>}
      <p>
        Fonte: {bulletin.sourceName} (<a href={bulletin.sourceUrl}>bollettino originale</a>) · Licenza{' '}
        {bulletin.license}
      </p>
      <p>
        Pubblicato il {formatLocalDateTime(bulletin.publishedAt)} · Valido dal {formatLocalDateTime(bulletin.validFrom)}{' '}
        al {formatLocalDateTime(bulletin.validUntil)}
      </p>
      <p>
        Valutazione automatica di Valanghe basata sul bollettino ufficiale. Non è una pubblicazione del servizio
        valanghe.
      </p>
    </section>
  )
}

function formatLocalDateTime(isoDateTime: string): string {
  return LOCAL_DATE_TIME_FORMAT.format(new Date(isoDateTime))
}
