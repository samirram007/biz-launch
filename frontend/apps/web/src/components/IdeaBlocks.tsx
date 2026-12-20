import type { Block, CardBlock, IdeaSection } from '../data/schemas'
import { ideaCategoryLabels as categoryLabels } from '../lib/labels'

export function CategoryPill({ category }: { category: IdeaSection['category'] }) {
  return (
    <span className={`pill pill-${category}`}>{categoryLabels[category]}</span>
  )
}

function CardsBlock({
  items,
  columns = 2,
}: {
  items: CardBlock[]
  columns?: number
}) {
  return (
    <div className={`card-grid card-grid-${columns}`}>
      {items.map((item, index) => (
        <article className="info-card" key={index}>
          <h4>{item.title}</h4>
          {item.subtitle && <p className="info-card-sub">{item.subtitle}</p>}
          {item.body && <p className="info-card-body">{item.body}</p>}
          {item.tags && (
            <ul className="tag-list">
              {item.tags.map((tag, tagIndex) => (
                <li key={tagIndex}>{tag}</li>
              ))}
            </ul>
          )}
        </article>
      ))}
    </div>
  )
}

function BlockRenderer({ block }: { block: Block }) {
  switch (block.type) {
    case 'paragraph':
      return <p className="block-paragraph">{block.text}</p>

    case 'list': {
      const Tag = block.ordered ? 'ol' : 'ul'
      return (
        <Tag className="block-list">
          {block.items.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </Tag>
      )
    }

    case 'table':
      return (
        <div className="table-wrap">
          <table className="block-table">
            <thead>
              <tr>
                {block.headers.map((header, index) => (
                  <th key={index}>{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )

    case 'cards':
      return <CardsBlock items={block.items} columns={block.columns} />

    case 'callout':
      return (
        <aside className={`callout callout-${block.tone ?? 'insight'}`}>
          {block.title && <h4>{block.title}</h4>}
          <p>{block.text}</p>
        </aside>
      )

    case 'quote':
      return (
        <blockquote className="block-quote">
          <p>“{block.text}”</p>
          {block.attribution && <cite>{block.attribution}</cite>}
        </blockquote>
      )

    case 'steps':
      return (
        <ol className="block-steps">
          {block.items.map((item, index) => (
            <li key={index}>
              <span className="step-index">{index + 1}</span>
              <div>
                <h4>{item.title}</h4>
                <p>{item.text}</p>
              </div>
            </li>
          ))}
        </ol>
      )

    case 'timeline':
      return (
        <ol className="block-timeline">
          {block.items.map((item, index) => (
            <li key={index}>
              <div className="timeline-when">{item.when}</div>
              <div className="timeline-card">
                <h4>{item.title}</h4>
                <p>{item.text}</p>
              </div>
            </li>
          ))}
        </ol>
      )

    case 'stats':
      return (
        <div className="stat-row">
          {block.items.map((item, index) => (
            <div className="stat" key={index}>
              <span className="stat-value">{item.value}</span>
              <span className="stat-label">{item.label}</span>
            </div>
          ))}
        </div>
      )
  }
}

export function IdeaBlocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="blocks">
      {blocks.map((block, index) => (
        <BlockRenderer block={block} key={index} />
      ))}
    </div>
  )
}
