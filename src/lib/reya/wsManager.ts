import { REYA_WS_URL } from "./config";
import {
  buildPricesSubscribeMessage,
  buildWalletSubscribeMessage,
  extractPriceSnapshots,
  extractPositionSnapshots,
  type PriceSnapshot,
} from "./wsChannels";
import type { ReyaWalletPositionDto, ReyaWsMessage } from "./types";

export type WsConnectionStatus =
  | "idle"
  | "connecting"
  | "connected"
  | "reconnecting"
  | "disconnected"
  | "error";

type Callbacks = {
  onStatusChange: (status: WsConnectionStatus) => void;
  onPriceSnapshots: (snapshots: PriceSnapshot[]) => void;
  onPositionSnapshots: (snapshots: ReyaWalletPositionDto[]) => void;
  onError: (message: string) => void;
};

export class ReyaWsManager {
  private ws: WebSocket | null = null;
  private shouldReconnect = false;
  private reconnectAttempt = 0;
  private reconnectTimer: number | null = null;
  private callbacks: Callbacks;
  private walletAddress: string | null = null;

  constructor(callbacks: Callbacks) {
    this.callbacks = callbacks;
  }

  connect(wallet?: string) {
    if (wallet) {
      this.walletAddress = wallet;
    }
    if (
      this.ws &&
      (this.ws.readyState === WebSocket.OPEN ||
        this.ws.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }

    this.shouldReconnect = true;
    this.callbacks.onStatusChange(
      this.reconnectAttempt > 0 ? "reconnecting" : "connecting",
    );

    const ws = new WebSocket(REYA_WS_URL);
    this.ws = ws;

    ws.onopen = () => {
      this.reconnectAttempt = 0;
      this.callbacks.onStatusChange("connected");
      ws.send(buildPricesSubscribeMessage());
      if (this.walletAddress) {
        ws.send(buildWalletSubscribeMessage(this.walletAddress));
      }
    };

    ws.onmessage = (event) => {
      const raw =
        typeof event.data === "string" ? event.data : event.data.toString();
      let message: ReyaWsMessage;
      try {
        message = JSON.parse(raw) as ReyaWsMessage;
      } catch {
        this.callbacks.onError("Received malformed websocket message.");
        return;
      }

      if (message && typeof message === "object" && message.type === "error") {
        const messageText =
          typeof message.message === "string"
            ? message.message
            : "WebSocket returned an error.";
        this.callbacks.onError(messageText);
        return;
      }

      const snapshots = extractPriceSnapshots(message);
      if (snapshots.length > 0) {
        this.callbacks.onPriceSnapshots(snapshots);
      }

      const positions = extractPositionSnapshots(message);
      if (positions.length > 0) {
        this.callbacks.onPositionSnapshots(positions);
      }
    };

    ws.onerror = () => {
      this.callbacks.onStatusChange("error");
    };

    ws.onclose = () => {
      this.ws = null;
      if (!this.shouldReconnect) {
        this.callbacks.onStatusChange("disconnected");
        return;
      }

      this.scheduleReconnect();
    };
  }

  disconnect() {
    this.shouldReconnect = false;
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.ws) {
      const socket = this.ws;
      this.ws = null;
      socket.close();
    }

    this.callbacks.onStatusChange("disconnected");
  }

  private scheduleReconnect() {
    if (!this.shouldReconnect) {
      return;
    }

    const delay = Math.min(1000 * 2 ** this.reconnectAttempt, 15000);
    this.reconnectAttempt += 1;
    this.callbacks.onStatusChange("reconnecting");

    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer);
    }

    this.reconnectTimer = window.setTimeout(() => {
      this.connect();
    }, delay);
  }
}
