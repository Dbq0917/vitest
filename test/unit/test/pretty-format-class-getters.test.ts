import { format } from '@vitest/pretty-format'
import { describe, expect, test } from 'vitest'

interface ScoreItem {
  name: string
  score: number
}

class VerdictOrder {
  id: string
  items: ScoreItem[]

  constructor(id: string, items: ScoreItem[]) {
    this.id = id
    this.items = items
  }

  get total(): number {
    return this.items.reduce((sum, item) => sum + item.score, 0)
  }

  get passed(): boolean {
    return this.total >= 10
  }

  get label(): string {
    return this.passed ? '通过' : '不通过'
  }

  describe(): string {
    return 'methods are not derived fields'
  }
}

describe('class derived getters', () => {
  test('prints prototype getters alongside own properties', () => {
    const order = new VerdictOrder('order-1', [
      { name: '维度甲', score: 6 },
      { name: '维度乙', score: 5 },
    ])

    expect(format(order)).toMatchInlineSnapshot(`
      "VerdictOrder {
        "id": "order-1",
        "items": Array [
          Object {
            "name": "维度甲",
            "score": 6,
          },
          Object {
            "name": "维度乙",
            "score": 5,
          },
        ],
        "label": "通过",
        "passed": true,
        "total": 11,
      }"
    `)
  })

  test('includes inherited getters from the whole prototype chain', () => {
    class BaseOrder extends VerdictOrder {
      get summary(): string {
        return `${this.id}:${this.total}`
      }
    }

    const order = new BaseOrder('order-2', [{ name: '甲', score: 10 }])

    expect(format(order)).toMatchInlineSnapshot(`
          "BaseOrder {
            "id": "order-2",
            "items": Array [
              Object {
                "name": "甲",
                "score": 10,
              },
            ],
            "label": "通过",
            "passed": true,
            "summary": "order-2:10",
            "total": 10,
          }"
        `)
  })

  test('does not print prototype methods or the Object.prototype accessor', () => {
    const order = new VerdictOrder('order-3', [])
    const printed = format(order)

    expect(printed).not.toContain('describe')
    expect(printed).not.toContain('__proto__')
    expect(printed).toContain('"total": 0')
  })
})
