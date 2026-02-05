import type { MaterialWithDerived } from '../calc'
import { formatKg, formatPct, formatPacks } from '../calc'

interface MaterialTableProps {
  rows: MaterialWithDerived[]
  onUpdateName: (id: string, name: string) => void
  onUpdateM1000kg: (id: string, value: number) => void
  onUpdateSpec: (id: string, value: number) => void
  onUpdateRound: (id: string, value: number | null) => void
  onAddRow: () => void
  onRemoveRow: (id: string) => void
}

export function MaterialTable({
  rows,
  onUpdateName,
  onUpdateM1000kg,
  onUpdateSpec,
  onUpdateRound,
  onAddRow,
  onRemoveRow,
}: MaterialTableProps) {
  function handleRoundChange(id: string, isWater: boolean, raw: string) {
    if (isWater) return
    const v = parseFloat(raw)
    onUpdateRound(id, Number.isNaN(v) ? null : v)
  }

  return (
    <section>
      <h2>普通物料（质量录入）</h2>
      <table>
        <thead>
          <tr>
            <th>成分名称</th>
            <th aria-hidden></th>
            <th aria-hidden></th>
            <th>1000kg用量(kg)</th>
            <th>1000L用量(kg)</th>
            <th>修正后1000L(kg)</th>
            <th>20kL用量(kg)</th>
            <th>取整后(20kL/kg)</th>
            <th>取整后(1000L/kg)</th>
            <th>规格(kg/包)</th>
            <th>包数</th>
            <th>取整后%</th>
            <th>每1000L损失(kg)</th>
            <th>损失(%)</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className={r.isWater ? 'readonly' : ''}>
              <td>
                <input
                  type="text"
                  value={r.name}
                  onChange={(e) => onUpdateName(r.id, e.target.value)}
                  placeholder="名称"
                  size={12}
                />
              </td>
              <td aria-hidden></td>
              <td aria-hidden></td>
              <td>
                {r.isWater ? (
                  <span className="readonly">{formatKg(r.m1000kg)}</span>
                ) : (
                  <input
                    type="number"
                    step="0.00001"
                    min={0}
                    value={r.m1000kg || ''}
                    onChange={(e) => {
                      const v = parseFloat(e.target.value)
                      onUpdateM1000kg(r.id, Number.isNaN(v) ? 0 : v)
                    }}
                  />
                )}
              </td>
              <td>{formatKg(r.m1000L)}</td>
              <td>{formatKg(r.mCorr)}</td>
              <td>{formatKg(r.m20kL)}</td>
              <td>
                {r.isWater ? (
                  <span className="readonly">{formatKg(r.mRound)}</span>
                ) : (
                  <input
                    type="number"
                    step="0.00001"
                    min={0}
                    value={r.roundOverride != null ? r.roundOverride : r.mRound}
                    onChange={(e) =>
                      handleRoundChange(r.id, r.isWater, e.target.value)
                    }
                  />
                )}
              </td>
              <td>{formatKg(r.mRound1000L)}</td>
              <td>
                <input
                  type="number"
                  step="0.00001"
                  min={0}
                  value={r.specKgPerPack || ''}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value)
                    onUpdateSpec(r.id, Number.isNaN(v) ? 0 : v)
                  }}
                />
              </td>
              <td>{formatPacks(r.packs)}</td>
              <td>{formatPct(r.pctRound)}</td>
              <td>{formatKg(r.loss)}</td>
              <td>{formatPct(r.lossPct)}</td>
              <td>
                {!r.isWater && (
                  <button
                    type="button"
                    onClick={() => onRemoveRow(r.id)}
                    aria-label="删除"
                  >
                    删除
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <button type="button" onClick={onAddRow}>
        新增物料行
      </button>
    </section>
  )
}
