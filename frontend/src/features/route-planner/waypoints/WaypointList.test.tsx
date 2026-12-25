import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { type ComponentProps, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { WaypointList } from './WaypointList'
import { addEmptyWaypoint, removeWaypoint, type Waypoint } from './waypoints'

const WAYPOINTS = [
  { id: 4, position: { latitude: 46.5, longitude: 11.3 }, placeName: null },
  { id: 7, position: null, placeName: null },
]

describe('WaypointList', () => {
  it('lists a field for each waypoint, with its label as value', () => {
    renderWaypointList()

    const fields = within(screen.getByRole('list', { name: 'Tappe del percorso' })).getAllByRole('combobox')
    expect(fields.map((field) => (field as HTMLInputElement).value)).toEqual(['46.50000, 11.30000', ''])
  })

  it('names each field after its position in the route', () => {
    renderWaypointList()

    expect(screen.getByRole('combobox', { name: 'Tappa 2' })).toHaveValue('')
  })

  it('tells how to place an empty waypoint', () => {
    renderWaypointList()

    expect(screen.getByRole('combobox', { name: 'Tappa 2' })).toHaveAttribute(
      'placeholder',
      'Indirizzo o coordinate',
    )
  })

  it('"Sposta la tappa 2 al centro della mappa" calls onMoveToCenter with its id', async () => {
    const onMoveToCenter = vi.fn()
    renderWaypointList({ onMoveToCenter })

    await userEvent.click(screen.getByRole('button', { name: 'Sposta la tappa 2 al centro della mappa' }))

    expect(onMoveToCenter).toHaveBeenCalledWith(7)
  })

  it('confirming coordinates calls onPlace with the id of the waypoint', async () => {
    const onPlace = vi.fn()
    renderWaypointList({ onPlace })

    await userEvent.type(screen.getByRole('combobox', { name: 'Tappa 2' }), '46.61, 11.70{Enter}')

    expect(onPlace).toHaveBeenCalledWith(7, { position: { latitude: 46.61, longitude: 11.7 }, placeName: null })
  })

  it('"Rimuovi la tappa 1" calls onRemove with its id', async () => {
    const onRemove = vi.fn()
    renderWaypointList({ onRemove })

    await userEvent.click(screen.getByRole('button', { name: 'Rimuovi la tappa 1' }))

    expect(onRemove).toHaveBeenCalledWith(4)
  })

  it('moves the focus to the field of the next waypoint after a removal', async () => {
    render(<EditableWaypointList />)

    await userEvent.click(screen.getByRole('button', { name: 'Rimuovi la tappa 1' }))

    expect(screen.getByRole('combobox', { name: 'Tappa 1' })).toHaveFocus()
  })

  it('moves the focus to the previous field when the last waypoint is removed', async () => {
    render(<EditableWaypointList />)

    await userEvent.click(screen.getByRole('button', { name: 'Rimuovi la tappa 2' }))

    expect(screen.getByRole('combobox', { name: 'Tappa 1' })).toHaveFocus()
  })

  it('"Aggiungi tappa" adds an empty field and moves the focus to it', async () => {
    render(<EditableWaypointList initialWaypoints={WAYPOINTS.slice(0, 1)} />)

    await userEvent.click(screen.getByRole('button', { name: 'Aggiungi tappa' }))

    expect(screen.getByRole('combobox', { name: 'Tappa 2' })).toHaveFocus()
  })
})

function EditableWaypointList({ initialWaypoints = WAYPOINTS }: { initialWaypoints?: readonly Waypoint[] }) {
  const [waypoints, setWaypoints] = useState(initialWaypoints)
  return (
    <WaypointList
      {...listProps()}
      waypoints={waypoints}
      onAdd={() => {
        setWaypoints(addEmptyWaypoint)
      }}
      onRemove={(id) => {
        setWaypoints((current) => removeWaypoint(current, id))
      }}
    />
  )
}

function renderWaypointList(overrides: Partial<ComponentProps<typeof WaypointList>> = {}) {
  return render(<WaypointList {...listProps()} {...overrides} />)
}

function listProps(): ComponentProps<typeof WaypointList> {
  return {
    waypoints: WAYPOINTS,
    findPlaces: () => Promise.resolve({ kind: 'found', places: [] }),
    onAdd: () => {},
    onPlace: () => {},
    onMoveToCenter: () => {},
    onRemove: () => {},
  }
}
