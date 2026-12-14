import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message,
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught app error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#050A18] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-[#0B1224] border border-sky-500/25 rounded-xl p-6 sm:p-8 text-slate-100">
            <div className="w-11 h-11 rounded-lg bg-red-950/60 border border-red-500/40 flex items-center justify-center text-red-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h1 className="mt-4 text-xl font-bold text-white">
              เกิดข้อผิดพลาดในการเชื่อมต่อข้อมูล
            </h1>
            <p className="mt-2 text-sm text-slate-300 leading-relaxed">
              ระบบตรวจพบปัญหาด้านสิทธิ์หรือการเชื่อมต่อฐานข้อมูล กรุณาลองรีเฟรชหน้าเว็บใหม่อีกครั้ง
            </p>
            {this.state.errorMessage && (
              <pre className="mt-4 p-3 rounded-lg bg-[#060B19] border border-sky-500/20 text-xs font-mono text-slate-300 overflow-x-auto">
                {this.state.errorMessage}
              </pre>
            )}
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>โหลดหน้าเว็บใหม่</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
