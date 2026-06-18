export type ParamRef = { param: string; scale?: number; offset?: number }

export type ValueExpr = number | ParamRef

export type FamilyParameter = {
  name: string
  label: string
  value: number
  min?: number
  max?: number
}

export type FamilyPrimitive = {
  shape: 'box' | 'cylinder'
  size: { x: ValueExpr; y: ValueExpr; z: ValueExpr }
  position: { x: ValueExpr; y: ValueExpr; z: ValueExpr }
  materialSlot: number
}

export type ObjectFamily = {
  id: string
  name: string
  parameters: FamilyParameter[]
  primitives: FamilyPrimitive[]
}

export function isParamRef(value: ValueExpr): value is ParamRef {
  return typeof value === 'object' && value !== null && 'param' in value
}

export function resolveParamValues(
  family: ObjectFamily,
  overrides: Record<string, number> = {},
): Record<string, number> {
  const values: Record<string, number> = {}
  for (const param of family.parameters) {
    const raw = overrides[param.name] ?? param.value
    const min = param.min ?? -Infinity
    const max = param.max ?? Infinity
    values[param.name] = Math.min(max, Math.max(min, raw))
  }
  return values
}

export function evaluateExpr(expr: ValueExpr, values: Record<string, number>): number {
  if (!isParamRef(expr)) return expr
  const base = values[expr.param] ?? 0
  return base * (expr.scale ?? 1) + (expr.offset ?? 0)
}
