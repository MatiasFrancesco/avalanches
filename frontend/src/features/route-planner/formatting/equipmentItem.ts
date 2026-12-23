import type { EquipmentItem } from '../api/types'

const EQUIPMENT_ITEM_NAMES: Record<EquipmentItem, string> = {
  avalancheTransceiver: 'ARTVA',
  shovel: 'Pala',
  probe: 'Sonda',
  airbagPack: 'Zaino airbag',
  helmet: 'Casco',
  headlamp: 'Lampada frontale',
}

export function formatEquipmentItem(item: EquipmentItem): string {
  return EQUIPMENT_ITEM_NAMES[item]
}
