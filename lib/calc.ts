// 인건비 시뮬레이터 계산 로직
// Level 1: 연봉 기준 단순 계산 (세전, 균등 12분할)
// 나중에 급여명세서 항목이 확보되면 이 파일만 확장하면 됨

export type Employee = {
  id: number
  name: string
  dept: string
  position: string
  baseSalary: number // 현재연봉 (세전 총액)
  tenure: number // 근속연수
  grade: string // 인사평가등급 (S/A/B/C/D)
}

export type Params = {
  totalRate: number // 전체 인상률 한도 (예: 0.04)
  naturalRate: number // 자연인상률 (예: 0.03)
  weights: Record<string, number> // 등급별 배분 가중치
  promoTenure: number // 승진 최소 근속연수
  promoGrades: string[] // 승진 인정 등급
  assetCost: number // 1인당 연간 자산관리비
  overhead: number // 인건비 부가율 (4대보험 등)
}

export type ComputedEmployee = Employee & {
  naturalRaise: number
  perfShare: number
  newSalary: number
  monthlyPay: number
  individualRate: number
  laborCost: number
  isPromo: boolean
}

export const DEFAULT_PARAMS: Params = {
  totalRate: 0.04,
  naturalRate: 0.03,
  weights: { S: 2.0, A: 1.5, B: 1.0, C: 0.5, D: 0 },
  promoTenure: 4,
  promoGrades: ['S', 'A'],
  assetCost: 0,
  overhead: 0.1,
}

export function computeAll(employees: Employee[], params: Params): ComputedEmployee[] {
  const perfRate = Math.max(0, params.totalRate - params.naturalRate)
  const totalBase = employees.reduce((s, e) => s + e.baseSalary, 0)
  const perfPoolTotal = totalBase * perfRate
  const totalWeight = employees.reduce(
    (s, e) => s + (params.weights[e.grade] ?? params.weights['B'] ?? 1),
    0
  )

  return employees.map((e) => {
    const weight = params.weights[e.grade] ?? params.weights['B'] ?? 1
    const naturalRaise = e.baseSalary * params.naturalRate
    const perfShare = totalWeight > 0 ? perfPoolTotal * (weight / totalWeight) : 0
    const newSalary = e.baseSalary + naturalRaise + perfShare
    const monthlyPay = newSalary / 12
    const individualRate = e.baseSalary > 0 ? (naturalRaise + perfShare) / e.baseSalary : 0
    const laborCost = newSalary * (1 + params.overhead) + params.assetCost
    const isPromo = e.tenure >= params.promoTenure && params.promoGrades.includes(e.grade)

    return { ...e, naturalRaise, perfShare, newSalary, monthlyPay, individualRate, laborCost, isPromo }
  })
}

export function summarize(computed: ComputedEmployee[], params: Params) {
  const perfRate = Math.max(0, params.totalRate - params.naturalRate)
  const totalBase = computed.reduce((s, e) => s + e.baseSalary, 0)
  const totalLaborCost = computed.reduce((s, e) => s + e.laborCost, 0)
  const avgRate = computed.length
    ? computed.reduce((s, e) => s + e.individualRate, 0) / computed.length
    : 0
  const perfPoolTotal = totalBase * perfRate
  const promoCount = computed.filter((e) => e.isPromo).length

  return {
    totalLaborCost,
    avgRate,
    perfPoolTotal,
    perfRate,
    promoCount,
    perEmployeeCost: computed.length ? totalLaborCost / computed.length : 0,
  }
}

export const fmtWon = (n: number) => Math.round(n).toLocaleString('ko-KR') + '원'
export const fmtPct = (n: number) => (n * 100).toFixed(1) + '%'
