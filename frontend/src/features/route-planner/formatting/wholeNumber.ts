// Quote, dislivelli e pendenze arrivano dall'API con i decimali del calcolo sul terreno: si mostrano interi.
export function formatWholeNumber(value: number): string {
  return String(Math.round(value))
}
