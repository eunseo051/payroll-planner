'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { RotateCcw } from 'lucide-react'
import { useData } from '@/lib/store'
import { fmtPct, fmtWon } from '@/lib/calc'

export default function RatesPage() {
  const { params, updateParams, resetParams } = useData()
  const perfRate = Math.max(0, params.totalRate - params.naturalRate)

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="text-sm font-semibold">인상률 파라미터</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              전체 인상률 한도에서 자연인상률을 뺀 나머지가 성과배분 재원으로 계산돼요.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={resetParams}>
            <RotateCcw className="size-4" /> 기본값으로
          </Button>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label>전체 인상률 한도 (%)</Label>
            <Input
              type="number"
              step="0.1"
              value={params.totalRate * 100}
              onChange={(e) => updateParams({ totalRate: (parseFloat(e.target.value) || 0) / 100 })}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>자연인상률 (호봉승급 등, %)</Label>
            <Input
              type="number"
              step="0.1"
              value={params.naturalRate * 100}
              onChange={(e) => updateParams({ naturalRate: (parseFloat(e.target.value) || 0) / 100 })}
            />
          </div>

          <div className="sm:col-span-2 rounded-lg border border-dashed border-border bg-muted/40 px-4 py-3 text-sm">
            성과배분 재원 = <b className="font-mono">{fmtPct(params.totalRate)}</b> − <b className="font-mono">{fmtPct(params.naturalRate)}</b> ={' '}
            <b className="font-mono text-primary">{fmtPct(perfRate)}</b>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">평가등급별 배분 가중치</CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">
            성과배분 재원을 등급별 가중치 비례로 나눠요. 값이 클수록 더 많이 배분됩니다.
          </p>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {(['S', 'A', 'B', 'C', 'D'] as const).map((g) => (
            <div key={g} className="flex flex-col gap-2">
              <Label>{g}등급</Label>
              <Input
                type="number"
                step="0.1"
                value={params.weights[g]}
                onChange={(e) =>
                  updateParams({ weights: { ...params.weights, [g]: parseFloat(e.target.value) || 0 } })
                }
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">승진 추정 기준</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label>최소 근속연수</Label>
            <Input
              type="number"
              value={params.promoTenure}
              onChange={(e) => updateParams({ promoTenure: parseFloat(e.target.value) || 0 })}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>인정 평가등급 (콤마로 구분, 예: S,A)</Label>
            <Input
              value={params.promoGrades.join(',')}
              onChange={(e) =>
                updateParams({
                  promoGrades: e.target.value.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean),
                })
              }
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">부가 비용</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label>1인당 자산관리비 (연, 원)</Label>
            <Input
              type="number"
              step="10000"
              value={params.assetCost}
              onChange={(e) => updateParams({ assetCost: parseFloat(e.target.value) || 0 })}
            />
            <p className="text-xs text-muted-foreground">{fmtWon(params.assetCost)}</p>
          </div>
          <div className="flex flex-col gap-2">
            <Label>인건비 부가율 (4대보험 등, %)</Label>
            <Input
              type="number"
              step="0.5"
              value={params.overhead * 100}
              onChange={(e) => updateParams({ overhead: (parseFloat(e.target.value) || 0) / 100 })}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
