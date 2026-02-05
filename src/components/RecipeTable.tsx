import { useState, useCallback, useRef, useEffect } from 'react'
import type { MaterialWithDerived, FlavorWithDerived } from '../calc'
import { formatKg, formatPct, formatPacks } from '../calc'

/** 列 id，与渲染顺序一致 */
const COLUMN_IDS = [
  'name',
  'volumeL',
  'density',
  'm1000kg',
  'm1000L',
  'mCorr',
  'pctCorr',
  'mRound',
  'pctRound',
  'm20kL',
  'spec',
  'packs',
  'loss',
  'lossPct',
  'action',
] as const

const COLUMN_LABELS: Record<(typeof COLUMN_IDS)[number], string> = {
  name: '成分名称',
  volumeL: '体积用量(L/1000kg)',
  density: '香精密度(kg/L)',
  m1000kg: '1000kg用量(kg)',
  m1000L: '1000L用量(kg)',
  mCorr: '修正后1000L(kg)',
  pctCorr: '修正后%',
  mRound: '取整后(kg)',
  pctRound: '取整后%',
  m20kL: '20kL用量(kg)',
  spec: '规格(kg/包)',
  packs: '包数',
  loss: '损失(kg)',
  lossPct: '损失(%)',
  action: '',
}

/** 录入组 4 列，派生组 11 列（含操作） */
const INPUT_COLUMN_IDS = ['name', 'volumeL', 'density', 'm1000kg'] as const
const DERIVED_COLUMN_IDS = [
  'm1000L',
  'mCorr',
  'pctCorr',
  'mRound',
  'pctRound',
  'm20kL',
  'spec',
  'packs',
  'loss',
  'lossPct',
  'action',
] as const

function defaultColumnVisibility(): Record<string, boolean> {
  return Object.fromEntries(COLUMN_IDS.map((id) => [id, true]))
}

interface RecipeTableProps {
  materialsDerived: MaterialWithDerived[]
  flavorsDerived: FlavorWithDerived[]
  onUpdateMaterialName: (id: string, name: string) => void
  onUpdateMaterialM1000kg: (id: string, value: number) => void
  onUpdateMaterialSpec: (id: string, value: number) => void
  onUpdateMaterialRound: (id: string, value: number | null) => void
  onAddMaterial: () => void
  onRemoveMaterial: (id: string) => void
  onUpdateFlavorName: (id: string, name: string) => void
  onUpdateFlavorVolume: (id: string, value: number) => void
  onUpdateFlavorDensity: (id: string, value: number) => void
  onUpdateFlavorSpec: (id: string, value: number) => void
  onUpdateFlavorRound: (id: string, value: number | null) => void
  onAddFlavor: () => void
  onRemoveFlavor: (id: string) => void
}

const NA = '—'

export function RecipeTable({
  materialsDerived,
  flavorsDerived,
  onUpdateMaterialName,
  onUpdateMaterialM1000kg,
  onUpdateMaterialSpec,
  onUpdateMaterialRound,
  onAddMaterial,
  onRemoveMaterial,
  onUpdateFlavorName,
  onUpdateFlavorVolume,
  onUpdateFlavorDensity,
  onUpdateFlavorSpec,
  onUpdateFlavorRound,
  onAddFlavor,
  onRemoveFlavor,
}: RecipeTableProps) {
  const [colVisible, setColVisible] = useState(defaultColumnVisibility)
  const [colPanelOpen, setColPanelOpen] = useState(false)
  const colPanelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!colPanelOpen) return
    function handleClickOutside(e: MouseEvent) {
      if (
        colPanelRef.current &&
        !colPanelRef.current.contains(e.target as Node)
      ) {
        setColPanelOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [colPanelOpen])

  const visibleIds = COLUMN_IDS.filter((id) => colVisible[id] !== false)
  const inputVisible = INPUT_COLUMN_IDS.filter((id) => colVisible[id] !== false)
  const derivedVisible = DERIVED_COLUMN_IDS.filter((id) => colVisible[id] !== false)

  const toggleCol = useCallback((id: string) => {
    setColVisible((prev) => {
      const next = { ...prev, [id]: !prev[id] }
      const visibleCount = COLUMN_IDS.filter((i) => next[i] !== false).length
      if (visibleCount === 0) return prev
      return next
    })
  }, [])

  function handleMaterialRoundChange(id: string, isWater: boolean, raw: string) {
    if (isWater) return
    const v = parseFloat(raw)
    onUpdateMaterialRound(id, Number.isNaN(v) ? null : v)
  }

  function handleFlavorRoundChange(id: string, raw: string) {
    const v = parseFloat(raw)
    onUpdateFlavorRound(id, Number.isNaN(v) ? null : v)
  }

  function renderMaterialCell(colId: (typeof COLUMN_IDS)[number], r: MaterialWithDerived) {
    switch (colId) {
      case 'name':
        return (
          <input
            type="text"
            value={r.name}
            onChange={(e) => onUpdateMaterialName(r.id, e.target.value)}
            placeholder="名称"
            size={12}
          />
        )
      case 'volumeL':
      case 'density':
        return <span className="muted">{NA}</span>
      case 'm1000kg':
        return r.isWater ? (
          <span className="readonly">{formatKg(r.m1000kg)}</span>
        ) : (
          <input
            type="number"
            step="0.00001"
            min={0}
            value={r.m1000kg ?? ''}
            onChange={(e) => {
              const v = parseFloat(e.target.value)
              onUpdateMaterialM1000kg(r.id, Number.isNaN(v) ? 0 : v)
            }}
          />
        )
      case 'm1000L':
        return formatKg(r.m1000L)
      case 'mCorr':
        return formatKg(r.mCorr)
      case 'pctCorr':
        return formatPct(r.pctCorr)
      case 'mRound':
        return r.isWater ? (
          <span className="readonly">{formatKg(r.mRound)}</span>
        ) : (
          <input
            type="number"
            step="0.00001"
            min={0}
            value={r.roundOverride != null ? r.roundOverride : r.mRound}
            onChange={(e) =>
              handleMaterialRoundChange(r.id, r.isWater, e.target.value)
            }
          />
        )
      case 'pctRound':
        return formatPct(r.pctRound)
      case 'm20kL':
        return formatKg(r.m20kL)
      case 'spec':
        return (
          <input
            type="number"
            step={1}
            min={0}
            value={r.specKgPerPack ?? ''}
            onChange={(e) => {
              const v = parseFloat(e.target.value)
              const n = Number.isNaN(v) ? 0 : Math.max(0, Math.round(v))
              onUpdateMaterialSpec(r.id, n)
            }}
          />
        )
      case 'packs':
        return formatPacks(r.packs)
      case 'loss':
        return formatKg(r.loss)
      case 'lossPct':
        return formatPct(r.lossPct)
      case 'action':
        return !r.isWater ? (
          <button
            type="button"
            className="btnSecondary"
            onClick={() => onRemoveMaterial(r.id)}
            aria-label="删除"
          >
            删除
          </button>
        ) : null
      default:
        return null
    }
  }

  function renderFlavorCell(colId: (typeof COLUMN_IDS)[number], r: FlavorWithDerived) {
    switch (colId) {
      case 'name':
        return (
          <input
            type="text"
            value={r.name}
            onChange={(e) => onUpdateFlavorName(r.id, e.target.value)}
            placeholder="名称"
            size={12}
          />
        )
      case 'volumeL':
        return (
          <input
            type="number"
            step="0.00001"
            min={0}
            value={r.volumeL ?? ''}
            onChange={(e) => {
              const v = parseFloat(e.target.value)
              onUpdateFlavorVolume(r.id, Number.isNaN(v) ? 0 : v)
            }}
          />
        )
      case 'density':
        return (
          <input
            type="number"
            step="0.00001"
            min={0}
            value={r.density ?? ''}
            onChange={(e) => {
              const v = parseFloat(e.target.value)
              onUpdateFlavorDensity(r.id, Number.isNaN(v) ? 0 : v)
            }}
          />
        )
      case 'm1000kg':
        return <span className="readonly">{formatKg(r.m1000kg)}</span>
      case 'm1000L':
        return formatKg(r.m1000L)
      case 'mCorr':
        return formatKg(r.mCorr)
      case 'pctCorr':
        return formatPct(r.pctCorr)
      case 'mRound':
        return (
          <input
            type="number"
            step="0.00001"
            min={0}
            value={r.roundOverride != null ? r.roundOverride : r.mRound}
            onChange={(e) => handleFlavorRoundChange(r.id, e.target.value)}
          />
        )
      case 'pctRound':
        return formatPct(r.pctRound)
      case 'm20kL':
        return formatKg(r.m20kL)
      case 'spec':
        return (
          <input
            type="number"
            step={1}
            min={0}
            value={r.specKgPerPack ?? ''}
            onChange={(e) => {
              const v = parseFloat(e.target.value)
              const n = Number.isNaN(v) ? 0 : Math.max(0, Math.round(v))
              onUpdateFlavorSpec(r.id, n)
            }}
          />
        )
      case 'packs':
        return formatPacks(r.packs)
      case 'loss':
        return formatKg(r.loss)
      case 'lossPct':
        return formatPct(r.lossPct)
      case 'action':
        return (
          <button
            type="button"
            className="btnSecondary"
            onClick={() => onRemoveFlavor(r.id)}
            aria-label="删除"
          >
            删除
          </button>
        )
      default:
        return null
    }
  }

  const isNumCol = (id: string) =>
    id !== 'name' && id !== 'action'
  const colClass = (id: string) =>
    id === 'name' ? 'colName' : id === 'action' ? 'colAction' : 'colNum'

  return (
    <section className="card tableSection">
      <div className="tableToolbar">
        <div className="columnVisibilityWrap" ref={colPanelRef}>
          <button
            type="button"
            className="btnSecondary"
            onClick={() => setColPanelOpen((o) => !o)}
            aria-expanded={colPanelOpen}
            aria-haspopup="true"
          >
            显示列
          </button>
          {colPanelOpen && (
            <div className="columnVisibilityPanel" role="dialog" aria-label="选择显示列">
              <div className="columnVisibilityPanelInner">
                {COLUMN_IDS.map((id) => (
                  <label key={id} className="columnVisibilityItem">
                    <input
                      type="checkbox"
                      checked={colVisible[id] !== false}
                      onChange={() => toggleCol(id)}
                    />
                    <span>{COLUMN_LABELS[id] || '操作'}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="tableWrap">
        <table className="recipeTable">
          <colgroup>
            {visibleIds.map((id) => (
              <col key={id} className={colClass(id)} />
            ))}
          </colgroup>
          <thead>
            <tr className="headerGroup">
              {inputVisible.length > 0 && (
                <th
                  colSpan={inputVisible.length}
                  scope="colgroup"
                  className="groupLabel"
                >
                  录入
                </th>
              )}
              {derivedVisible.length > 0 && (
                <th
                  colSpan={derivedVisible.length}
                  scope="colgroup"
                  className="groupLabel"
                >
                  派生
                </th>
              )}
            </tr>
            <tr>
              {visibleIds.map((id) => (
                <th key={id} className={isNumCol(id) ? 'num' : ''}>
                  {COLUMN_LABELS[id] || '\u00A0'}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="groupTitle">
              <td colSpan={visibleIds.length}>普通物料（质量录入）</td>
            </tr>
            {materialsDerived.map((r) => (
              <tr key={r.id} className={r.isWater ? 'readonly' : ''}>
                {visibleIds.map((id) => (
                  <td
                    key={id}
                    className={isNumCol(id) ? 'num' : ''}
                    data-col={id}
                  >
                    {renderMaterialCell(id, r)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          <tbody>
            <tr className="groupTitle">
              <td colSpan={visibleIds.length}>香精（体积录入）</td>
            </tr>
            {flavorsDerived.map((r) => (
              <tr key={r.id}>
                {visibleIds.map((id) => (
                  <td
                    key={id}
                    className={isNumCol(id) ? 'num' : ''}
                    data-col={id}
                  >
                    {renderFlavorCell(id, r)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="tableActions">
        <button type="button" className="btnPrimary" onClick={onAddMaterial}>
          新增物料行
        </button>
        <button type="button" className="btnPrimary" onClick={onAddFlavor}>
          新增香精行
        </button>
      </div>
    </section>
  )
}
