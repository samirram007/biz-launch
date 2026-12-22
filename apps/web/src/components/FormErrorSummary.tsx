export function FormErrorSummary({
  title = 'Please fix these fields before you continue:',
  items,
}: {
  title?: string
  items: Array<{ id: string; message: string }>
}) {
  if (items.length === 0) return null
  return (
    <div className="form-error-summary" role="alert">
      <strong>{title}</strong>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              onClick={(event) => {
                event.preventDefault()
                const element = document.getElementById(item.id)
                if (element) {
                  element.focus()
                  element.scrollIntoView({ block: 'center' })
                }
              }}
            >
              {item.message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
