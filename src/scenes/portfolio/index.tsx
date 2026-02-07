import { useEffect } from "react";

import "./PortfolioScenePage.css";
import { usePortfolioStore } from "../../store/portfolio";
import { BottomStatusBar } from "./components/BottomStatusBar";
import { PositionsPanel } from "./components/PositionsPanel";
import { Sidebar } from "./components/Sidebar";
import { TopNav } from "./components/TopNav";

export default function PortfolioScenePage() {
  useEffect(() => {
    const store = usePortfolioStore.getState();
    void store.loadWalletPositions(store.walletInput);

    return () => {
      usePortfolioStore.getState().disconnectMarketFeed();
    };
  }, []);

  return (
    <main
      className="portfolio-scene"
      data-name="Portfolio"
      data-node-id="201:20"
    >
      <div className="portfolio-frame">
        <TopNav />
        <div className="portfolio-content">
          <Sidebar />
          <div className="portfolio-main">
            <PositionsPanel />
          </div>
        </div>
        <BottomStatusBar />
      </div>
    </main>
  );
}
