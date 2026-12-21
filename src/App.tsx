import { useCallback, useEffect, useMemo, useState } from 'react'
import orderData from './data/order.json'
import type { Order } from './domain/types'
import { buildView, DEFAULT_DEMO_STATE_ID, findDemoState } from './domain/scenario'
import { DemoSwitcher } from './components/DemoSwitcher'
import { OrderTitle } from './components/OrderTitle'
import { StatusPanel } from './components/StatusPanel'
import { ItemsList } from './components/ItemsList'
import { SummaryCard } from './components/SummaryCard'
import { Requisites } from './components/Requisites'
import { MobilePayBar } from './components/MobilePayBar'
import { Icon } from './components/Icon'

const order = orderData as Order

function readStateFromUrl(): string | null {
  return new URLSearchParams(window.location.search).get('state')
}

export default function App() {
  const [stateId, setStateId] = useState<string>(() => findDemoState(readStateFromUrl()).id)

  useEffect(() => {
    const onPop = () => setStateId(findDemoState(readStateFromUrl()).id)
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const changeState = useCallback((id: string) => {
    const url = new URL(window.location.href)
    if (id === DEFAULT_DEMO_STATE_ID) {
      url.searchParams.delete('state')
    } else {
      url.searchParams.set('state', id)
    }
    window.history.replaceState(null, '', url)
    setStateId(id)
  }, [])

  const demo = findDemoState(stateId)
  const view = useMemo(() => buildView(order, demo), [demo])

  return (
    <>
      <DemoSwitcher current={demo} onChange={changeState} />
      <div className="page">
        <header className="topbar">
          <span className="topbar__brand">
            <span className="topbar__logo"><Icon name="logo" size={18} /></span>
            Кабинет покупателя
          </span>
          <span className="topbar__user">
            <span className="topbar__avatar" aria-hidden="true">УП</span>
            {order.payer.name}
          </span>
        </header>

        <OrderTitle order={order} view={view} />

        <div className="layout" key={demo.id}>
          <main className="layout__main">
            <StatusPanel view={view} />
            <ItemsList view={view} />
          </main>
          <aside className="layout__side" aria-label="Сумма, счёт и реквизиты">
            <div className="layout__sticky">
              <SummaryCard order={order} view={view} />
              <Requisites order={order} />
            </div>
          </aside>
        </div>

        <footer className="page-footer">
          Учебный прототип. Все реквизиты и документы вымышленные, счёт не предназначен для оплаты.
        </footer>
      </div>
      <MobilePayBar order={order} view={view} />
    </>
  )
}
