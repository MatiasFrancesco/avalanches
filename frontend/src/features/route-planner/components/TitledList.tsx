import { useId } from 'react'

type TitledListProps = {
  title: string
  items: readonly string[]
}

export function TitledList({ title, items }: TitledListProps) {
  const headingId = useId()

  if (items.length === 0) {
    return null
  }

  return (
    <>
      <h3 id={headingId}>{title}</h3>
      <ul aria-labelledby={headingId}>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </>
  )
}
