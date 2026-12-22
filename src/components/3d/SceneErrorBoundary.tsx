"use client";

import { Component, type ReactNode } from "react";

export class SceneErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  public state = { hasError: false };

  public static getDerivedStateFromError() {
    return { hasError: true };
  }

  public render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}
