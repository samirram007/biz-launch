import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { usePlanBuilder, useProducts } from '../lib/queries'
import { PageError } from './QueryState'
import { SkeletonRows } from './Skeleton'
import { productCategoryLabels } from '../lib/labels'
import type { CompanyStructureId } from '../data/schemas'

export function PlanBuilder() {
  const planQuery = usePlanBuilder()
  const productsQuery = useProducts()
  const structures = planQuery.data?.structures ?? []
  const investments = planQuery.data?.investments ?? []
  const presets = planQuery.data?.presets ?? []
  const products = productsQuery.data?.items ?? []

  const [structureId, setStructureId] =
    useState<CompanyStructureId>('proprietorship')
  const [investmentId, setInvestmentId] = useState('')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [initialized, setInitialized] = useState(false)

  useEffect(() => {
    if (initialized || planQuery.data === undefined) return
    const firstInvestment = planQuery.data.investments[0]?.id ?? ''
    const firstPreset = planQuery.data.presets[0]?.productIds ?? []
    setInvestmentId((current) => current || firstInvestment)
    setSelectedIds((current) => (current.length ? current : firstPreset))
    setInitialized(true)
  }, [initialized, planQuery.data])

  if (planQuery.isLoading || productsQuery.isLoading) {
    return <SkeletonRows count={3} label="Loading plan builder…" />
  }

  if (planQuery.isError) {
    return (
      <PageError
        embedded
        error={planQuery.error}
        onRetry={() => planQuery.refetch()}
        title="We could not load the plan builder."
      />
    )
  }

  if (productsQuery.isError) {
    return (
      <PageError
        embedded
        error={productsQuery.error}
        onRetry={() => productsQuery.refetch()}
        title="We could not load the products."
      />
    )
  }

  const structure =
    structures.find((item) => item.id === structureId) ?? structures[0]
  const investment =
    investments.find((item) => item.id === investmentId) ?? investments[0]

  if (!structure || !investment) return null

  const selectedProducts = products.filter((product) =>
    selectedIds.includes(product.id),
  )

  const suggestedStructure =
    selectedIds.includes('pvt-ltd') && structureId !== 'pvt-ltd'
      ? structures.find((item) => item.id === 'pvt-ltd')
      : investmentId === 'scale' && structureId === 'proprietorship'
        ? structures.find((item) => item.id === 'llp')
        : undefined

  function toggleProduct(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id],
    )
  }

  function applyPreset(productIds: string[]) {
    setSelectedIds(
      productIds.filter((id) =>
        products.some((product) => product.id === id),
      ),
    )
  }

  return (
    <div className="plan-builder">
      <div className="plan-builder-steps">
        <div className="plan-step">
          <span className="step-index">1</span>
          <h3>Choose your company structure</h3>
          <div
            className="quiz-options"
            role="group"
            aria-label="Company structure"
          >
            {structures.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`chip ${
                  structureId === item.id ? 'is-active' : ''
                }`}
                aria-pressed={structureId === item.id}
                onClick={() => setStructureId(item.id)}
              >
                {item.emoji} {item.name}
              </button>
            ))}
          </div>
          <dl className="step-details plan-structure-details">
            <div className="step-row">
              <dt>Best for</dt>
              <dd>{structure.bestFor}</dd>
            </div>
            <div className="step-row">
              <dt>Liability</dt>
              <dd>{structure.liability}</dd>
            </div>
            <div className="step-row">
              <dt>Compliance</dt>
              <dd>{structure.compliance}</dd>
            </div>
            <div className="step-row">
              <dt>Funding</dt>
              <dd>{structure.funding}</dd>
            </div>
            <div className="step-row">
              <dt>Setup time</dt>
              <dd>{structure.setupTime}</dd>
            </div>
          </dl>
        </div>

        <div className="plan-step">
          <span className="step-index">2</span>
          <h3>How much capital do you want to put in?</h3>
          <div className="capital-grid">
            {investments.map((option) => (
              <button
                key={option.id}
                type="button"
                className={`capital-card ${
                  investmentId === option.id ? 'is-active' : ''
                }`}
                aria-pressed={investmentId === option.id}
                onClick={() => setInvestmentId(option.id)}
              >
                <strong>{option.label}</strong>
                <span>{option.range}</span>
                <small>{option.note}</small>
              </button>
            ))}
          </div>
        </div>

        <div className="plan-step">
          <span className="step-index">3</span>
          <h3>Pick a preset or customise your products</h3>
          <div
            className="quiz-options"
            role="group"
            aria-label="Product presets"
          >
            {presets.map((preset) => {
              const presetActive =
                selectedIds.length === preset.productIds.length &&
                preset.productIds.every((id) => selectedIds.includes(id))
              return (
                <button
                  key={preset.id}
                  type="button"
                  className={`chip ${presetActive ? 'is-active' : ''}`}
                  title={preset.description}
                  aria-pressed={presetActive}
                  onClick={() => applyPreset(preset.productIds)}
                >
                  {preset.emoji} {preset.name}
                </button>
              )
            })}
          </div>
          <div className="plan-product-grid">
            {products.map((product) => {
              const isSelected = selectedIds.includes(product.id)
              return (
                <label
                  key={product.id}
                  className={`plan-product ${
                    isSelected ? 'is-selected' : ''
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleProduct(product.id)}
                  />
                  <span className="plan-product-emoji" aria-hidden="true">
                    {product.emoji}
                  </span>
                  <span>
                    <strong>{product.name}</strong>
                    <small>
                      {productCategoryLabels[product.category]} ·{' '}
                      {product.delivery}
                    </small>
                  </span>
                </label>
              )
            })}
          </div>
        </div>
      </div>

      <aside className="plan-summary" aria-live="polite">
        <span className="eyebrow">Your custom plan</span>
        <h3>
          {structure.emoji} {structure.name}
        </h3>

        {suggestedStructure && suggestedStructure.id !== structure.id && (
          <p className="plan-hint">
            Based on your picks, we would suggest{' '}
            <strong>{suggestedStructure.name}</strong> instead — change it in
            step 1 any time.
          </p>
        )}

        <div className="plan-summary-block">
          <span className="tp-label">Capital range</span>
          <p>
            <strong>{investment.range}</strong> · {investment.note}
          </p>
        </div>

        <div className="plan-summary-block">
          <span className="tp-label">
            Products picked ({selectedProducts.length})
          </span>
          {selectedProducts.length === 0 ? (
            <p>
              No products picked yet — choose a preset or tick the services you
              need.
            </p>
          ) : (
            <ul className="tag-list">
              {selectedProducts.map((product) => (
                <li key={product.id}>
                  {product.emoji} {product.name}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="plan-summary-block">
          <span className="tp-label">Typical setup window</span>
          <p>
            {structure.setupTime} for registration, plus the delivery time on
            each product you picked.
          </p>
        </div>

        <div className="plan-summary-actions">
          <Link to="/contact" className="btn btn-primary">
            Talk to a consultant
          </Link>
          <Link to="/demo" className="btn btn-ghost">
            See the dashboard
          </Link>
        </div>

        <p className="chat-note">
          Nothing to pay here — your final scope and fixed quote are confirmed
          on a free launch call.
        </p>
      </aside>
    </div>
  )
}
