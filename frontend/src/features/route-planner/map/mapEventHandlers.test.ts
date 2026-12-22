import { describe, expect, it, vi } from 'vitest'
import { mapClickHandler, markerDragEndHandler } from './mapEventHandlers'

describe('mapEventHandlers', () => {
  it('map click calls onAddPoint with the clicked coordinates', () => {
    const onAddPoint = vi.fn()

    mapClickHandler(onAddPoint)({ latlng: { lat: 46.5, lng: 11.3 } })

    expect(onAddPoint).toHaveBeenCalledWith({ latitude: 46.5, longitude: 11.3 })
  })

  it('marker dragend calls onMovePoint with index and new coordinates', () => {
    const onMovePoint = vi.fn()
    const draggedMarker = { getLatLng: () => ({ lat: 46.6, lng: 11.4 }) }

    markerDragEndHandler(2, onMovePoint)({ target: draggedMarker })

    expect(onMovePoint).toHaveBeenCalledWith(2, { latitude: 46.6, longitude: 11.4 })
  })
})
