import { describe, expect, it } from 'vitest'
import orderData from '../../data/order.json'
import type { Order } from '../types'
import { formatRub, lineTotalMatchesPrice, pluralPositions, positionsGenitive, pricedTotalKopecks } from '../money'
import { buildView, DEMO_STATES, findDemoState, paymentLane, processingSteps } from '../scenario'

const order = orderData as Order

describe('данные заявки', () => {
  it('итог по оценённым позициям равен 131 786 ₽ и совпадает с totalKopecks', () => {
    expect(pricedTotalKopecks(order.items)).toBe(13_178_600)
    expect(pricedTotalKopecks(order.items)).toBe(order.totalKopecks)
  })

  it('сумма каждой строки = цена × количество', () => {
    for (const item of order.items) {
      expect(lineTotalMatchesPrice(item)).toBe(true)
    }
  })

  it('9 позиций подобраны, 1 ожидает', () => {
    expect(order.items.filter((item) => item.status === 'matched')).toHaveLength(order.processedCount)
    expect(order.items).toHaveLength(order.totalCount)
  })
})

describe('formatRub', () => {
  it('целые рубли без копеек, дробные — с копейками', () => {
    expect(formatRub(13_178_600).replace(/\s/g, ' ')).toBe('131 786 ₽')
    expect(formatRub(12_345).replace(/\s/g, ' ')).toBe('123,45 ₽')
  })
})

describe('pluralPositions', () => {
  it.each([
    [1, 'позиция'],
    [2, 'позиции'],
    [5, 'позиций'],
    [10, 'позиций'],
    [11, 'позиций'],
    [21, 'позиция'],
    [22, 'позиции'],
  ])('%i → %s', (count, word) => {
    expect(pluralPositions(count)).toBe(word)
  })
})

describe('positionsGenitive', () => {
  it('без учёта 1 позиции / 2 позиций / 11 позиций', () => {
    expect(positionsGenitive(1)).toBe('позиции')
    expect(positionsGenitive(2)).toBe('позиций')
    expect(positionsGenitive(11)).toBe('позиций')
    expect(positionsGenitive(21)).toBe('позиции')
  })
})

describe('демо-состояния', () => {
  it('неизвестный state даёт состояние по умолчанию — реальные данные заявки', () => {
    const view = buildView(order, findDemoState('nope'))
    expect(view.demo.id).toBe('offer')
    expect(view.matchedCount).toBe(9)
    expect(view.pendingCount).toBe(1)
    expect(view.invoiceAvailable).toBe(true)
    expect(view.nextStep.kind).toBe('required')
  })

  it('до готовности предложения счёт недоступен и цен нет у неподобранных', () => {
    const received = buildView(order, findDemoState('received'))
    expect(received.invoiceAvailable).toBe(false)
    expect(received.matchedCount).toBe(0)
    expect(pricedTotalKopecks(received.items)).toBe(0)

    const matching = buildView(order, findDemoState('matching'))
    expect(matching.invoiceAvailable).toBe(false)
    expect(matching.matchedCount).toBe(6)
    expect(matching.items.filter((item) => item.status === 'pending').every((item) => item.lineTotalKopecks === null)).toBe(true)
  })

  it('во всех состояниях после выставления счёта итог тот же', () => {
    for (const demo of DEMO_STATES.filter((state) => state.payment !== 'not_issued')) {
      expect(pricedTotalKopecks(buildView(order, demo).items)).toBe(order.totalKopecks)
    }
  })

  it('оплата идёт отдельной линией от обработки', () => {
    const assembling = buildView(order, findDemoState('assembling'))
    expect(assembling.demo.processing).toBe('assembling')
    expect(assembling.payment.id).toBe('paid')
  })
})

describe('дорожки статусов', () => {
  it('текущий этап один, предыдущие пройдены', () => {
    const steps = processingSteps(2)
    expect(steps.map((step) => step.state)).toEqual(['done', 'done', 'current', 'upcoming', 'upcoming'])
  })

  it('последний этап отмечается пройденным', () => {
    expect(processingSteps(4).every((step) => step.state === 'done')).toBe(true)
  })

  it('пока не оплачено, сборка на дорожке оплаты заблокирована', () => {
    expect(paymentLane('awaiting').find((segment) => segment.id === 'after')?.locked).toBe(true)
    expect(paymentLane('paid').find((segment) => segment.id === 'after')?.state).toBe('done')
  })

  it('дорожка оплаты покрывает все 5 колонок без пропусков', () => {
    for (const stage of ['not_issued', 'awaiting', 'checking', 'paid'] as const) {
      const covered = paymentLane(stage).flatMap((segment) =>
        Array.from({ length: segment.to - segment.from + 1 }, (_, i) => segment.from + i))
      expect(covered).toEqual([1, 2, 3, 4, 5])
    }
  })
})
