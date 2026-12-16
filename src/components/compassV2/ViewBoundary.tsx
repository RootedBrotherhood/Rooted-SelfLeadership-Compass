import { Component, type ReactNode } from 'react';
import { fallbackLabel } from './version';
import type { Language } from '../../types';

// A failed lazy load or an unexpected old data shape must never lock a user out of V1.
export class ViewBoundary extends Component<{
  children: ReactNode;
  onClassic: () => void;
  language: Language;
}> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }

  render() {
    if (!this.state.failed) return this.props.children;
    return <div className="p-6" role="alert">
      <p>{fallbackLabel[this.props.language]}</p>
      <button className="rooted-btn-secondary" onClick={this.props.onClassic}>V1</button>
    </div>;
  }
}
