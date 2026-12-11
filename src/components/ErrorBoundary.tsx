import React from "react";

interface ErrorBoundaryState {
  hasError: boolean;
}

export class SceneErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  public state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[#0b1021] p-6 text-center text-[#fff5e6]">
          <h1 className="font-display text-2xl font-semibold text-[#f5b763]">
            Netraa&apos;s Little Midnight Bakery
          </h1>
          <p className="font-story mt-2 max-w-md text-sm text-[#fff5e6]/80">
            Your device could not start the 3D WebGL bakery canvas. Please refresh or enable hardware acceleration to enter the 3D bakery.
          </p>
        </div>
      );
    }

    return this.props.children;
  }
}
