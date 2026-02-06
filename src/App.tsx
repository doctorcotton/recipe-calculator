import { useState, useMemo } from 'react'
import { compute, formatKg } from './calc'
import { RecipeTable } from './components/RecipeTable'
import {
  defaultParams,
  defaultMaterials,
  defaultFlavors,
  newMaterialRow,
  newFlavorRow,
} from './initialData'
import type { MaterialRow, FlavorRow, GlobalParams } from './types'

const WASTAGE_MIN = -3
const WASTAGE_MAX = 3

function App() {
  const [params, setParams] = useState<GlobalParams>(defaultParams)
  const [materials, setMaterials] = useState<MaterialRow[]>(defaultMaterials)
  const [flavors, setFlavors] = useState<FlavorRow[]>(defaultFlavors)

  const result = useMemo(
    () => compute(materials, flavors, params),
    [materials, flavors, params]
  )

  const { materials: materialsDerived, flavors: flavorsDerived, summary } = result

  function updateParam<K extends keyof GlobalParams>(key: K, value: GlobalParams[K]) {
    setParams((p) => ({ ...p, [key]: value }))
  }

  function updateMaterial(id: string, patch: Partial<MaterialRow>) {
    setMaterials((list) =>
      list.map((r) => (r.id === id ? { ...r, ...patch } : r))
    )
  }

  function updateFlavor(id: string, patch: Partial<FlavorRow>) {
    setFlavors((list) =>
      list.map((r) => (r.id === id ? { ...r, ...patch } : r))
    )
  }

  function addMaterial() {
    setMaterials((list) => [...list, newMaterialRow()])
  }

  function removeMaterial(id: string) {
    setMaterials((list) => list.filter((r) => r.id !== id || r.isWater))
  }

  function addFlavor() {
    setFlavors((list) => [...list, newFlavorRow()])
  }

  function removeFlavor(id: string) {
    setFlavors((list) => list.filter((r) => r.id !== id))
  }

  return (
    <div className="container">
      <h1>配方计算器</h1>

      <section style={{ marginBottom: '1.5rem' }}>
        <h2>全局参数</h2>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <label>
            成品总密度 ρ(kg/L)
            <input
              type="number"
              className="inputWithSpinner"
              step="0.00001"
              min={0.001}
              value={params.rho}
              onChange={(e) =>
                updateParam('rho', Math.max(0.001, parseFloat(e.target.value) || 0.001))
              }
            />
          </label>
          <label>
            允耗率(%)
            <input
              type="number"
              className="inputWithSpinner"
              step="0.1"
              min={WASTAGE_MIN}
              max={WASTAGE_MAX}
              value={params.wastagePct}
              onChange={(e) => {
                const v = parseFloat(e.target.value)
                if (!Number.isNaN(v)) {
                  const rounded = Math.round(v * 10) / 10
                  updateParam('wastagePct', Math.max(WASTAGE_MIN, Math.min(WASTAGE_MAX, rounded)))
                }
              }}
            />
            <span style={{ fontSize: '0.9em', color: '#666' }}>
              对体积，基准 1000L（{WASTAGE_MIN} ~ {WASTAGE_MAX}）
            </span>
          </label>
          <div>
            修正后1000L总质量(kg)：<strong>{formatKg(summary.totalCorr)}</strong>
          </div>
          <div>
            体积增加量(L)：<strong>{(10 * params.wastagePct).toFixed(1)}</strong>
          </div>
        </div>
      </section>

      {summary.waterOverflow && (
        <p className="error" role="alert">
          配方超出1000kg，水的1000kg用量为负，请检查物料与香精合计。
        </p>
      )}

      <RecipeTable
        materialsDerived={materialsDerived}
        flavorsDerived={flavorsDerived}
        onUpdateMaterialName={(id, name) => updateMaterial(id, { name })}
        onUpdateMaterialM1000kg={(id, value) => updateMaterial(id, { m1000kg: value })}
        onUpdateMaterialSpec={(id, value) => updateMaterial(id, { specKgPerPack: value })}
        onUpdateMaterialRound={(id, value) => updateMaterial(id, { roundOverride: value })}
        onAddMaterial={addMaterial}
        onRemoveMaterial={(id) => {
          const row = materials.find((r) => r.id === id)
          if (row && !row.isWater) removeMaterial(id)
        }}
        onUpdateFlavorName={(id, name) => updateFlavor(id, { name })}
        onUpdateFlavorVolume={(id, value) => updateFlavor(id, { volumeL: value })}
        onUpdateFlavorDensity={(id, value) => updateFlavor(id, { density: value })}
        onUpdateFlavorSpec={(id, value) => updateFlavor(id, { specKgPerPack: value })}
        onUpdateFlavorRound={(id, value) => updateFlavor(id, { roundOverride: value })}
        onAddFlavor={addFlavor}
        onRemoveFlavor={removeFlavor}
      />

      <section style={{ marginTop: '1.5rem' }}>
        <h2>取整损失汇总</h2>
        <p>
          合计每1000L损失(kg)：<strong>{formatKg(summary.sumLoss)}</strong>
          {' · '}
          合计绝对每1000L损失(kg)：<strong>{formatKg(summary.sumAbsLoss)}</strong>
        </p>
      </section>
    </div>
  )
}

export default App
