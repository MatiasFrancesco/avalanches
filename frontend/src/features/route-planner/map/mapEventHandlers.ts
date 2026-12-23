import type { GeoPoint } from '../api/types'

type LatLngLike = { lat: number; lng: number }

export function mapClickHandler(onAddPoint: (point: GeoPoint) => void): (event: { latlng: LatLngLike }) => void {
  return (event) => {
    onAddPoint(toGeoPoint(event.latlng))
  }
}

export function markerDragEndHandler(
  index: number,
  onMovePoint: (index: number, point: GeoPoint) => void,
): (event: { target: { getLatLng: () => LatLngLike } }) => void {
  return (event) => {
    onMovePoint(index, toGeoPoint(event.target.getLatLng()))
  }
}

function toGeoPoint(latLng: LatLngLike): GeoPoint {
  return { latitude: latLng.lat, longitude: latLng.lng }
}
