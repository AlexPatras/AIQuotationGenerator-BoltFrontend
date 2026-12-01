import { HouseIcon, PlusIcon } from './icons.tsx'

export function Sidebar({ onNewQuotation }: { onNewQuotation: () => void }) {
  return (
    <nav className="sidebar" aria-label="Menu">
      <div className="brand">
        <span className="brand-mark"><HouseIcon /></span>
        <span className="brand-name"><b>Build</b>Quote</span>
      </div>
      <button type="button" className="menu-item" aria-current="page" onClick={onNewQuotation}>
        <PlusIcon /> New quotation
      </button>
    </nav>
  )
}
