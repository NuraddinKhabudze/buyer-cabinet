import type { Order, OrderItem, PaymentStage, ProcessingStage } from './types'

export interface StageInfo<T extends string> {
  id: T
  title: string
  stepTitle: string
  description: string
}

export const PROCESSING_STAGES: StageInfo<ProcessingStage>[] = [
  {
    id: 'received',
    title: 'Заявка получена',
    stepTitle: 'Заявка получена',
    description: 'Менеджер проверяет список и количество.',
  },
  {
    id: 'matching',
    title: 'Подбираем товары',
    stepTitle: 'Подбираем товары',
    description: 'Ищем позиции у поставщиков, уточняем цены и сроки.',
  },
  {
    id: 'offer_ready',
    title: 'Предложение готово',
    stepTitle: 'Предложение готово',
    description: 'Подобранные товары и счёт ждут вашей проверки.',
  },
  {
    id: 'assembling',
    title: 'Собираем заказ',
    stepTitle: 'Собираем заказ',
    description: 'Заказываем товары у поставщиков после оплаты.',
  },
  {
    id: 'shipped',
    title: 'Отгружен',
    stepTitle: 'Отгружен',
    description: 'Товары переданы к отгрузке.',
  },
]

export const PAYMENT_STAGES: StageInfo<PaymentStage>[] = [
  {
    id: 'not_issued',
    title: 'Счёт ещё не выставлен',
    stepTitle: 'Выставление счёта',
    description: 'Счёт появится, когда будет готово предложение.',
  },
  {
    id: 'awaiting',
    title: 'Ожидает оплаты',
    stepTitle: 'Оплата счёта',
    description: 'Счёт выставлен. Отгрузку начнём после поступления оплаты.',
  },
  {
    id: 'checking',
    title: 'Проверяем поступление',
    stepTitle: 'Проверка поступления',
    description: 'Вы сообщили об оплате. Ждём подтверждения от банка.',
  },
  {
    id: 'paid',
    title: 'Оплачено',
    stepTitle: 'Оплачено',
    description: 'Оплата поступила. Спасибо!',
  },
]

export type ActionKind = 'required' | 'none'

export type NextStepIcon = 'action' | 'wait' | 'box' | 'truck'

export interface NextStep {
  kind: ActionKind
  icon: NextStepIcon
  title: string
  text: string
}

export interface DemoState {
  id: string
  label: string
  processing: ProcessingStage
  payment: PaymentStage
  matchedIds: number[] | 'as-is'
  note: string
}

export const DEMO_STATES: DemoState[] = [
  { id: 'received', label: 'Получена', processing: 'received', payment: 'not_issued', matchedIds: [], note: 'Заявка только поступила: подбор не начат, счёта нет' },
  { id: 'matching', label: 'Подбор', processing: 'matching', payment: 'not_issued', matchedIds: [1, 2, 3, 4, 5, 6], note: 'Идёт подбор: 6 из 10 позиций, итог предварительный' },
  { id: 'offer', label: 'Ждёт оплаты', processing: 'offer_ready', payment: 'awaiting', matchedIds: 'as-is', note: 'Учебные данные как есть: 9 из 10, счёт выставлен' },
  { id: 'checking', label: 'Оплата проверяется', processing: 'offer_ready', payment: 'checking', matchedIds: 'as-is', note: 'Покупатель оплатил, ждём подтверждения банка' },
  { id: 'assembling', label: 'Собираем', processing: 'assembling', payment: 'paid', matchedIds: 'as-is', note: 'Оплата поступила, заказ у поставщиков' },
  { id: 'shipped', label: 'Отгружен', processing: 'shipped', payment: 'paid', matchedIds: 'as-is', note: 'Товары отгружены' },
]

export const DEFAULT_DEMO_STATE_ID = 'offer'

export function findDemoState(id: string | null | undefined): DemoState {
  return DEMO_STATES.find((state) => state.id === id) ?? DEMO_STATES.find((state) => state.id === DEFAULT_DEMO_STATE_ID)!
}

export interface OrderView {
  demo: DemoState
  processingIndex: number
  payment: StageInfo<PaymentStage>
  items: OrderItem[]
  matchedCount: number
  pendingCount: number
  invoiceAvailable: boolean
  nextStep: NextStep
}

function unmatched(item: OrderItem): OrderItem {
  return {
    ...item,
    supplierName: null,
    supplierSku: null,
    unitPriceKopecks: null,
    lineTotalKopecks: null,
    shippingEta: null,
    status: 'pending',
  }
}

function itemsFor(order: Order, demo: DemoState): OrderItem[] {
  if (demo.matchedIds === 'as-is') {
    return order.items
  }
  const matched = new Set(demo.matchedIds)
  return order.items.map((item) => (item.status === 'matched' && matched.has(item.id) ? item : unmatched(item)))
}

function nextStepFor(demo: DemoState, order: Order, pendingCount: number): NextStep {
  const email = order.payer.email
  const pendingNote = pendingCount > 0
    ? ` Неподобранные позиции не входят в счёт — после подбора пришлём по ним отдельное предложение.`
    : ''
  switch (demo.id) {
    case 'received':
      return {
        icon: 'wait',
        kind: 'none',
        title: 'От вас ничего не требуется',
        text: `Менеджер проверяет заявку. Напишем на ${email}, когда предложение будет готово.`,
      }
    case 'matching':
      return {
        icon: 'wait',
        kind: 'none',
        title: 'От вас ничего не требуется',
        text: `Подбираем товары. Цены и сроки появляются в таблице по мере подбора. Сообщим на ${email}, когда счёт будет готов.`,
      }
    case 'offer':
      return {
        icon: 'action',
        kind: 'required',
        title: 'Проверьте предложение и оплатите счёт',
        text: `Сверьте подобранные товары с вашей заявкой и оплатите счёт.${pendingNote}`,
      }
    case 'checking':
      return {
        icon: 'wait',
        kind: 'none',
        title: 'Ждём поступления оплаты',
        text: 'Обычно банк подтверждает платёж в течение рабочего дня. Как только деньги поступят, начнём собирать заказ.',
      }
    case 'assembling':
      return {
        icon: 'box',
        kind: 'none',
        title: 'От вас ничего не требуется',
        text: `Заказываем товары у поставщиков. Срок отгрузки по каждой позиции указан в таблице и считается от даты оплаты.${pendingNote}`,
      }
    default:
      return {
        icon: 'truck',
        kind: 'required',
        title: 'Проверьте товар при получении',
        text: 'Сверьте количество и комплектность по накладной. Если что-то не так — напишите менеджеру.',
      }
  }
}

export function buildView(order: Order, demo: DemoState): OrderView {
  const items = itemsFor(order, demo)
  const matchedCount = items.filter((item) => item.status === 'matched').length
  const pendingCount = items.length - matchedCount
  return {
    demo,
    processingIndex: PROCESSING_STAGES.findIndex((stage) => stage.id === demo.processing),
    payment: PAYMENT_STAGES.find((stage) => stage.id === demo.payment)!,
    items,
    matchedCount,
    pendingCount,
    invoiceAvailable: demo.payment !== 'not_issued',
    nextStep: nextStepFor(demo, order, pendingCount),
  }
}

export type StepState = 'done' | 'current' | 'upcoming'

export interface ProcessingStep {
  stage: StageInfo<ProcessingStage>
  state: StepState
}

export function processingSteps(processingIndex: number): ProcessingStep[] {
  const last = PROCESSING_STAGES.length - 1
  return PROCESSING_STAGES.map((stage, index) => {
    let state: StepState = 'upcoming'
    if (index < processingIndex || (index === last && processingIndex === last)) state = 'done'
    else if (index === processingIndex) state = 'current'
    return { stage, state }
  })
}

export interface LaneSegment {
  id: string
  from: number
  to: number
  title: string
  hint: string
  state: StepState
  locked?: boolean
}

export function paymentLane(payment: PaymentStage): LaneSegment[] {
  const invoice: LaneSegment = payment === 'not_issued'
    ? { id: 'invoice', from: 1, to: 2, title: 'Счёт готовится', hint: 'Выставим, когда подберём товары', state: 'current' }
    : { id: 'invoice', from: 1, to: 2, title: 'Счёт выставлен', hint: 'Можно скачать PDF', state: 'done' }

  const payStep: Record<PaymentStage, LaneSegment> = {
    not_issued: { id: 'pay', from: 3, to: 3, title: 'Оплата счёта', hint: 'После выставления счёта', state: 'upcoming' },
    awaiting: { id: 'pay', from: 3, to: 3, title: 'Ожидает оплаты', hint: 'Оплатите счёт', state: 'current' },
    checking: { id: 'pay', from: 3, to: 3, title: 'Проверяем поступление', hint: 'Ждём подтверждения банка', state: 'current' },
    paid: { id: 'pay', from: 3, to: 3, title: 'Оплачено', hint: 'Оплата поступила', state: 'done' },
  }

  const after: LaneSegment = payment === 'paid'
    ? { id: 'after', from: 4, to: 5, title: 'Оплата получена', hint: 'Заказ передан в работу', state: 'done' }
    : { id: 'after', from: 4, to: 5, title: 'Сборка начнётся после оплаты', hint: 'Сроки отгрузки считаются от даты оплаты', state: 'upcoming', locked: true }

  return [invoice, payStep[payment], after]
}
