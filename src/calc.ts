import type { MaterialRow, FlavorRow, GlobalParams, RowDerived, Summary } from './types'

const DECIMAL_PLACES = 5

function round5(x: number): number {
  return Math.round(x * 10 ** DECIMAL_PLACES) / 10 ** DECIMAL_PLACES
}

/** 香精 1000kg 用量 = 体积(L/1000kg) * 密度(kg/L) */
export function flavorM1000kg(volumeL: number, density: number): number {
  return round5(volumeL * density)
}

/** 水 1000kg 用量 = 1000 - 其他物料合计 - 香精合计 */
export function waterM1000kg(
  materialsNonWaterSum: number,
  flavorsM1000kgSum: number
): number {
  return round5(1000 - materialsNonWaterSum - flavorsM1000kgSum)
}

export interface MaterialWithDerived extends MaterialRow, RowDerived {}
export interface FlavorWithDerived extends FlavorRow, RowDerived {}

export interface CalcResult {
  materials: MaterialWithDerived[]
  flavors: FlavorWithDerived[]
  summary: Summary
}

/**
 * 按计划顺序计算：1000kg 水补足 → 1000L/修正 → 取整（含水反算）→ 百分比/规格/损失
 */
export function compute(
  materials: MaterialRow[],
  flavors: FlavorRow[],
  params: GlobalParams
): CalcResult {
  const { rho, wastagePct } = params
  const k = 1 + wastagePct / 100
  const totalCorr = round5(1000 * rho * k)

  const materialsNonWaterSum = materials
    .filter((m) => !m.isWater)
    .reduce((s, m) => s + m.m1000kg, 0)
  const flavorsM1000kgSum = flavors.reduce(
    (s, f) => s + flavorM1000kg(f.volumeL, f.density),
    0
  )
  const waterKg = waterM1000kg(materialsNonWaterSum, flavorsM1000kgSum)
  const waterOverflow = waterKg < 0

  const materialRowsWithBase: Array<MaterialRow & { m1000L: number; mCorr: number }> = materials.map(
    (m) => {
      const m1000kg = m.isWater ? waterKg : m.m1000kg
      const m1000L = round5(m1000kg * rho)
      const mCorr = round5(m1000L * k)
      return { ...m, m1000kg, m1000L, mCorr }
    }
  )

  const flavorRowsWithBase: Array<FlavorRow & { m1000kg: number; m1000L: number; mCorr: number }> =
    flavors.map((f) => {
      const m1000kg = flavorM1000kg(f.volumeL, f.density)
      const m1000L = round5(m1000kg * rho)
      const mCorr = round5(m1000L * k)
      return { ...f, m1000kg, m1000L, mCorr }
    })

  const otherRounds =
    materialRowsWithBase
      .filter((m) => !m.isWater)
      .reduce((s, m) => s + (m.roundOverride ?? m.mCorr), 0) +
    flavorRowsWithBase.reduce((s, f) => s + (f.roundOverride ?? f.mCorr), 0)
  const waterRound = round5(totalCorr - otherRounds)

  function rowDerived(
    mCorr: number,
    isWater: boolean,
    roundOverride: number | null,
    specKgPerPack: number
  ): Omit<RowDerived, 'm1000kg' | 'm1000L' | 'mCorr' | 'specKgPerPack'> {
    const mRound = isWater ? waterRound : roundOverride ?? mCorr
    const m20kL = round5(mRound * 20)
    const loss = round5(mRound - mCorr)
    const absLoss = Math.abs(loss)
    const lossPct = mCorr > 0 ? round5((absLoss / mCorr) * 100) : 0
    const pctCorr = totalCorr > 0 ? round5((mCorr / totalCorr) * 100) : 0
    const pctRound = totalCorr > 0 ? round5((mRound / totalCorr) * 100) : 0
    const packs =
      specKgPerPack > 0 ? round5(m20kL / specKgPerPack) : null
    return { mRound, m20kL, pctCorr, pctRound, packs, loss, lossPct }
  }

  const materialsResult: MaterialWithDerived[] = materialRowsWithBase.map(
    (m) => {
      const d = rowDerived(m.mCorr, m.isWater, m.roundOverride, m.specKgPerPack)
      return {
        ...m,
        m1000kg: m.m1000kg,
        m1000L: m.m1000L,
        mCorr: m.mCorr,
        specKgPerPack: m.specKgPerPack,
        ...d,
      }
    }
  )

  const flavorsResult: FlavorWithDerived[] = flavorRowsWithBase.map((f) => {
    const d = rowDerived(f.mCorr, false, f.roundOverride, f.specKgPerPack)
    return {
      ...f,
      m1000kg: f.m1000kg,
      m1000L: f.m1000L,
      mCorr: f.mCorr,
      specKgPerPack: f.specKgPerPack,
      ...d,
    }
  })

  const sumLoss = round5(
    materialsResult.reduce((s, r) => s + r.loss, 0) +
      flavorsResult.reduce((s, r) => s + r.loss, 0)
  )
  const sumAbsLoss = round5(
    materialsResult.reduce((s, r) => s + Math.abs(r.loss), 0) +
      flavorsResult.reduce((s, r) => s + Math.abs(r.loss), 0)
  )

  const summary: Summary = {
    totalCorr,
    sumLoss,
    sumAbsLoss,
    waterOverflow,
  }

  return { materials: materialsResult, flavors: flavorsResult, summary }
}

export function formatKg(x: number): string {
  return x.toFixed(DECIMAL_PLACES)
}

export function formatPct(x: number): string {
  return x.toFixed(DECIMAL_PLACES)
}

export function formatPacks(x: number | null): string {
  return x == null ? '' : x.toFixed(DECIMAL_PLACES)
}
