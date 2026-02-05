import type { FlavorWithDerived } from '../calc'
import { formatKg, formatPct, formatPacks } from '../calc'

interface FlavorTableProps {
  rows: FlavorWithDerived[]
  onUpdateName: (id: string, name: string) => void
  onUpdateVolume: (id: string, value: number) => void
  onUpdateDensity: (id: string, value: number) => void
  onUpdateSpec: (id: string, value: number) => void
  onUpdateRound: (id: string, value: number | null) => void
  onAddRow: () => void
  onRemoveRow: (id: string) => void
}

export function FlavorTable({
  rows,
  onUpdateName,
  onUpdateVolume,
  onUpdateDensity,
  onUpdateSpec,
  onUpdateRound,
  onAddRow,
  onRemoveRow,
}: FlavorTableProps) {
  function handleRoundChange(id: string, raw: string) {
    const v = parseFloat(raw)
    onUpdateRound(id, Number.isNaN(v) ? null : v)
  }

  return (
    <section>
      <h2>香精（体积录入）</h2>
      <table>
        <thead>
          <tr>
            <th>成分名称</th>
            <th>体积用量(L/1000kg)</th>
            <th>香精密度(kg/L)</th>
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
            <tr key={r.id}>
              <td>
                <input
                  type="text"
                  value={r.name}
                  onChange={(e) => onUpdateName(r.id, e.target.value)}
                  placeholder="名称"
                  size={12}
                />
              </td>
              <td>
                <input
                  type="number"
                  step="0.00001"
                  min={0}
                  value={r.volumeL || ''}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value)
                    onUpdateVolume(r.id, Number.isNaN(v) ? 0 : v)
                  }}
                />
              </td>
              <td>
                <input
                  type="number"
                  className="inputWithSpinner"
                  step="0.00001"
                  min={0}
                  value={r.density || ''}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value)
                    onUpdateDensity(r.id, Number.isNaN(v) ? 0 : v)
                  }}
                />
              </td>
              <td>{formatKg(r.m1000kg)}</td>
              <td>{formatKg(r.m1000L)}</td>
              <td>{formatKg(r.mCorr)}</td>
              <td>{formatKg(r.m20kL)}</td>
              <td>
                <input
                  type="number"
                  step="0.00001"
                  min={0}
                  value={r.roundOverride != null ? r.roundOverride : r.mRound}
                  onChange={(e) => handleRoundChange(r.id, e.target.value)}
                />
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
                <button
                  type="button"
                  onClick={() => onRemoveRow(r.id)}
                  aria-label="删除"
                >
                  删除
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <button type="button" onClick={onAddRow}>
        新增香精行
      </button>
    </section>
  )
}
