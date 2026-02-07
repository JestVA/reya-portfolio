import type { SubmitEvent } from "react";

import reyaLogo from "../../../assets/logo-reya.svg";
import { usePortfolioStore } from "../../../store/portfolio";
import { walletPreview } from "../utils";

export function TopNav() {
  const walletInput = usePortfolioStore((state) => state.walletInput);
  const activeWallet = usePortfolioStore((state) => state.activeWallet);
  const isLoadingPositions = usePortfolioStore(
    (state) => state.isLoadingPositions,
  );
  const setWalletInput = usePortfolioStore((state) => state.setWalletInput);
  const loadWalletPositions = usePortfolioStore(
    (state) => state.loadWalletPositions,
  );

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    void loadWalletPositions(walletInput);
  };

  return (
    <header className="portfolio-top-nav" data-node-id="201:35">
      <div
        className="portfolio-brand-nav"
        data-name="Nav"
        data-node-id="201:36"
      >
        <span className="portfolio-logo-wrap" data-node-id="201:37">
          <img src={reyaLogo} alt="Brand mark" className="portfolio-logo" />
        </span>
        <span className="portfolio-nav-divider" aria-hidden="true" />
        <span className="portfolio-nav-item" data-node-id="201:42">
          Portfolio
        </span>
      </div>

      <form
        className="portfolio-wallet-form"
        data-node-id="201:44"
        onSubmit={handleSubmit}
      >
        <input
          className="portfolio-wallet-input"
          aria-label="Wallet address"
          value={walletInput}
          onChange={(event) => setWalletInput(event.target.value)}
          placeholder="0x..."
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
        />
        <button
          className="portfolio-wallet-button"
          type="submit"
          disabled={isLoadingPositions}
        >
          {isLoadingPositions ? "Loading" : "Load"}
        </button>
        <span className="portfolio-wallet-pill">
          {walletPreview(activeWallet)}
        </span>
      </form>
    </header>
  );
}
