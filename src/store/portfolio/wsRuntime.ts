import { ReyaWsManager } from "../../lib/reya/wsManager";

import type { PortfolioStore, WsRuntime } from "./types";

const runtime: WsRuntime = {
  manager: null,
};

type SetPortfolioPartial = (partial: Partial<PortfolioStore>) => void;
type GetPortfolioState = () => PortfolioStore;

export function getOrCreateWsManager(
  set: SetPortfolioPartial,
  get: GetPortfolioState,
) {
  if (runtime.manager) {
    return runtime.manager;
  }

  runtime.manager = new ReyaWsManager({
    onStatusChange: (status) => set({ wsStatus: status }),
    onPriceSnapshots: (snapshots) => get().ingestPriceSnapshots(snapshots),
    onPositionSnapshots: (positions) => get().ingestPositionUpdates(positions),
    onError: (message) => {
      const currentError = get().positionsError;
      set({ positionsError: currentError ?? message });
    },
  });

  return runtime.manager;
}
