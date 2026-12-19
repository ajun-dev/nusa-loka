import { Component, type ErrorInfo, type ReactNode } from 'react';
import { GALLERY_COPY } from '../../application/copy';
import { Button } from './Button';

interface ErrorBoundaryProps {
  readonly children: ReactNode;
}

interface ErrorBoundaryState {
  readonly hasError: boolean;
  readonly errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMessage: error.message };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('NusaLoka ErrorBoundary caught error:', error, info.componentStack);
  }

  private readonly handleReset = (): void => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="mx-auto my-12 max-w-lg rounded-lg border border-[#DDD6C7] bg-[#FDFBF7] p-6 shadow-sm"
        >
          <h1 className="font-editorial text-lg text-[#171614]">
            {GALLERY_COPY.errorBoundary.title}
          </h1>
          <p className="mt-2 text-sm text-[#4A463F]">{GALLERY_COPY.errorBoundary.description}</p>
          {this.state.errorMessage.length > 0 ? (
            <p className="mt-3 rounded bg-[#F7F4EE] px-3 py-2 font-mono text-xs text-[#8A2B22]">
              {this.state.errorMessage}
            </p>
          ) : null}
          <div className="mt-4">
            <Button variant="primary" onClick={this.handleReset}>
              {GALLERY_COPY.errorBoundary.retryButton}
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
