import type { MaterialRow, FlavorRow, GlobalParams } from './types'

function materialId(): string {
  return 'm-' + Math.random().toString(36).slice(2, 11)
}
function flavorId(): string {
  return 'f-' + Math.random().toString(36).slice(2, 11)
}

export function newMaterialRow(): MaterialRow {
  return {
    id: materialId(),
    name: '',
    m1000kg: 0,
    isWater: false,
    specKgPerPack: 0,
    roundOverride: null,
  }
}

export function newFlavorRow(): FlavorRow {
  return {
    id: flavorId(),
    name: '',
    volumeL: 0,
    density: 1,
    specKgPerPack: 0,
    roundOverride: null,
  }
}

export const defaultParams: GlobalParams = {
  rho: 1.02,
  wastagePct: 0,
}

export function defaultMaterials(): MaterialRow[] {
  const items: Array<{ name: string; m1000kg: number }> = [
    { name: '水', m1000kg: 0 },
    { name: '白砂糖', m1000kg: 47 },
    { name: '三氯蔗糖', m1000kg: 0.1 },
    { name: '酒石酸', m1000kg: 1.1 },
    { name: '磷酸氢二钾', m1000kg: 1.25 },
    { name: '柠檬酸', m1000kg: 1.44 },
    { name: '红葡萄原汁（夏黑）（绿泉）', m1000kg: 1 },
    { name: '雀巢V型 咖啡粉', m1000kg: 2.6 },
    { name: '紫胡萝卜浓缩汁503235', m1000kg: 0.7 },
    { name: '液氮柠檬', m1000kg: 0.1 },
    { name: '结冷胶 GELLANEER ND-102', m1000kg: 0.1 },
  ]
  return items.map((item, i) => ({
    id: materialId(),
    name: item.name,
    m1000kg: item.m1000kg,
    isWater: i === 0,
    specKgPerPack: 0,
    roundOverride: null,
  }))
}

export function defaultFlavors(): FlavorRow[] {
  const items: Array<{ name: string; volumeL: number; density: number }> = [
    { name: 'iff14498', volumeL: 0.51, density: 0.903 },
    { name: 'C907131', volumeL: 0.17, density: 0.885 },
    { name: 'BJYQ102', volumeL: 0.17, density: 0.918 },
    { name: 'iff3475汁感香精', volumeL: 0.5, density: 1.0712 },
    { name: '咖啡香精iff SC1314100', volumeL: 0.1, density: 1.0457 },
  ]
  return items.map((item) => ({
    id: flavorId(),
    name: item.name,
    volumeL: item.volumeL,
    density: item.density,
    specKgPerPack: 0,
    roundOverride: null,
  }))
}
