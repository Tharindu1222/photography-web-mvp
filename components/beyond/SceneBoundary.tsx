"use client";

import { Component, type ReactNode } from "react";

type Props = { children: ReactNode; onError: () => void };

/** Falls back to the static artwork if WebGL setup or texture loading throws. */
export default class SceneBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
