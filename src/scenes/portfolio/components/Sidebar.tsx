import dashboardOverviewIcon from '../../../assets/dashboard-overview.svg'

export function Sidebar() {
  return (
    <aside className="portfolio-sidebar" data-node-id="201:47">
      <div className="portfolio-sidebar-highlight" data-node-id="201:50">
        <span className="portfolio-sidebar-icon" data-node-id="201:51">
          <img src={dashboardOverviewIcon} alt="" />
        </span>
        <span className="portfolio-sidebar-label">Overview</span>
      </div>
      <div className="portfolio-sidebar-subitem" data-node-id="201:59">
        Portfolio Overview
      </div>
    </aside>
  )
}
