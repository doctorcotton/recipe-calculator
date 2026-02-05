/** 普通物料行（质量录入，含水行） */
export interface MaterialRow {
  id: string
  name: string
  /** 1000kg用量(kg)，水行为自动补足不填 */
  m1000kg: number
  /** 是否水行（自动补足到1000kg） */
  isWater: boolean
  /** 规格(kg/包) */
  specKgPerPack: number
  /** 用户覆盖的取整后(20kL/kg)，为对 20kL 用量取整后的值，null 表示使用 round(20kL用量) */
  roundOverride: number | null
}

/** 香精行（体积录入） */
export interface FlavorRow {
  id: string
  name: string
  /** 体积用量(L/1000kg) */
  volumeL: number
  /** 香精密度(kg/L) */
  density: number
  /** 规格(kg/包) */
  specKgPerPack: number
  /** 用户覆盖的取整后(20kL/kg)，为对 20kL 用量取整后的值，null 表示使用 round(20kL用量) */
  roundOverride: number | null
}

/** 全局参数 */
export interface GlobalParams {
  /** 成品总密度 ρ(kg/L) */
  rho: number
  /** 允耗率(%)，-3 ~ 3 */
  wastagePct: number
}

/** 单行派生结果（普通物料/水/香精共用） */
export interface RowDerived {
  /** 1000kg用量(kg) */
  m1000kg: number
  /** 1000L用量(kg) */
  m1000L: number
  /** 修正后1000L用量(kg) */
  mCorr: number
  /** 取整后(20kL/kg)，对 20kL 用量取整后的值，水行为反算 */
  mRound: number
  /** 取整后(1000L/kg) = mRound/20 */
  mRound1000L: number
  /** 20kL用量(kg) = 修正后1000L×20，取整前 */
  m20kL: number
  /** 取整后% */
  pctRound: number
  /** 规格(kg/包) */
  specKgPerPack: number
  /** 包数 = 取整后(20kL/kg)÷规格 */
  packs: number | null
  /** 每1000L损失(kg) */
  loss: number
  /** 损失(%) */
  lossPct: number
}

/** 汇总 */
export interface Summary {
  totalCorr: number
  sumLoss: number
  sumAbsLoss: number
  waterOverflow: boolean
}
