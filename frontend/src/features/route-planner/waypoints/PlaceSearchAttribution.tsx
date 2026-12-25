import { Link } from '@heroui/react/link'

// Condizione d'uso di Geoapify e di OpenStreetMap: resta visibile finché si mostrano luoghi trovati con la ricerca.
export function PlaceSearchAttribution() {
  return (
    <p className="text-xs">
      Ricerca:{' '}
      <Link href="https://www.geoapify.com/" className="text-xs underline">
        Powered by Geoapify
      </Link>{' '}
      ·{' '}
      <Link href="https://www.openstreetmap.org/copyright" className="text-xs underline">
        © contributori OpenStreetMap
      </Link>
    </p>
  )
}
