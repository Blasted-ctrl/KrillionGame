import { Component, type ReactNode } from "react";
import { forgetRoom } from "../party/room";

/** What you see instead of a blank page when something breaks. */
export class Boundary extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError = () => ({ broken: true });
  // Otherwise a reload would walk straight back into the room that broke it.
  componentDidCatch = forgetRoom;

  render() {
    if (!this.state.broken) return this.props.children;
    const reset = () => {
      if (!confirm("Delete your digs, streak, hats and packs on this device? This can't be undone.")) return;
      localStorage.removeItem("paydirt");
      location.reload();
    };
    return (
      <main className="screen">
        <h1>The tunnel caved in</h1>
        <p className="lead">Something broke, but your progress is safe. Reloading usually clears it.</p>
        <button type="button" className="button main wide" onClick={() => location.reload()}>Reload</button>
        <div className="pair">
          <button type="button" className="button plain" onClick={() => void navigator.clipboard.writeText(localStorage.getItem("paydirt") ?? "")}>Copy my save</button>
          <button type="button" className="button quiet" onClick={reset}>Start fresh</button>
        </div>
      </main>
    );
  }
}
