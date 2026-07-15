import * as XLSX from 'xlsx'
import { Employee, ComputedEmployee } from './calc'

// 컬럼명이 조금씩 달라도 유연하게 인식
function pick(row: Record<string, any>, keys: string[]): any {
  for (const k of keys) {
    if (row[k] !== undefined && row[k] !== '') return row[k]
  }
  return ''
}

export function parseEmployeeExcel(json: Record<string, any>[]): Employee[] {
  return json.map((row, i) => ({
    id: i,
    name: String(pick(row, ['이름', '성명', 'name']) || `직원${i + 1}`),
    dept: String(pick(row, ['부서', '부서명', 'dept']) || '미지정'),
    position: String(pick(row, ['직급', '직위', 'position']) || ''),
    baseSalary: Number(pick(row, ['현재연봉', '연봉', '기본연봉', 'baseSalary'])) || 0,
    tenure: Number(pick(row, ['근속연수', '근속', 'tenure'])) || 0,
    grade: String(pick(row, ['인사평가등급', '평가등급', '근무평가등급', 'grade']) || 'B')
      .toUpperCase()
      .trim(),
  }))
}

export function readExcelFile(file: File): Promise<Record<string, any>[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (evt) => {
      try {
        const wb = XLSX.read(evt.target?.result, { type: 'array' })
        const sheet = wb.Sheets[wb.SheetNames[0]]
        const json = XLSX.utils.sheet_to_json<Record<string, any>>(sheet, { defval: '' })
        resolve(json)
      } catch (err) {
        reject(err)
      }
    }
    reader.onerror = reject
    reader.readAsArrayBuffer(file)
  })
}

export function downloadSampleTemplate() {
  const sample = [
    { 이름: '김민준', 부서: '경영지원팀', 직급: '과장', 현재연봉: 52000000, 근속연수: 6, 인사평가등급: 'A' },
    { 이름: '이서연', 부서: '인사팀', 직급: '대리', 현재연봉: 42000000, 근속연수: 3, 인사평가등급: 'S' },
    { 이름: '박도윤', 부서: '재무팀', 직급: '사원', 현재연봉: 36000000, 근속연수: 1, 인사평가등급: 'B' },
  ]
  const ws = XLSX.utils.json_to_sheet(sample)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, '기초데이터')
  XLSX.writeFile(wb, '인건비_시뮬레이터_샘플양식.xlsx')
}

export function exportResults(computed: ComputedEmployee[]) {
  const rows = computed.map((r) => ({
    이름: r.name,
    부서: r.dept,
    직급: r.position,
    평가등급: r.grade,
    근속연수: r.tenure,
    현재연봉: Math.round(r.baseSalary),
    자연인상분: Math.round(r.naturalRaise),
    성과배분분: Math.round(r.perfShare),
    인상후연봉: Math.round(r.newSalary),
    이번달예상급여: Math.round(r.monthlyPay),
    개인인건비: Math.round(r.laborCost),
    승진추정: r.isPromo ? 'Y' : 'N',
  }))
  const ws = XLSX.utils.json_to_sheet(rows)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, '시뮬레이션결과')
  const today = new Date().toISOString().slice(0, 10)
  XLSX.writeFile(wb, `인건비_시뮬레이션_결과_${today}.xlsx`)
}
