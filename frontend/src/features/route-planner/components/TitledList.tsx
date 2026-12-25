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
      <h4 id={headingId}>{title}</h4>
      <ul aria-labelledby={headingId} className="list-disc pl-5">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </>
  )
}
