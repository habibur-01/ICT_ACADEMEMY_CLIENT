import { Component } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
export class ErrorBoundary extends Component {
	state = {
		hasError: false,
		message: ""
	};
	static getDerivedStateFromError(error) {
		return {
			hasError: true,
			message: error.message || "An unexpected error occurred."
		};
	}
	componentDidCatch(error, info) {
		console.error("Application error boundary caught:", error, info);
	}
	handleReload = () => {
		this.setState({
			hasError: false,
			message: ""
		});
		window.location.href = "/";
	};
	render() {
		if (this.state.hasError) {
			return <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#070B1A] p-6">
				<div className="max-w-md w-full rounded-2xl bg-white dark:bg-[#111834] border border-slate-200 dark:border-slate-800 p-8 text-center shadow-sm">
					<div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400">
						<AlertTriangle className="h-6 w-6" />
					</div>
					<h1 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
						Something went wrong
					</h1>
					<p className="text-sm text-slate-600 dark:text-slate-300 mb-6 break-words">
						{this.state.message}
					</p>
					<button onClick={this.handleReload} className="inline-flex items-center gap-2 rounded-lg bg-[#EE3B2B] hover:bg-[#D62F20] px-5 py-2.5 text-sm font-semibold text-white transition-colors">
						<RotateCcw className="h-4 w-4" />
						Return to Home
					</button>
				</div>
			</div>;
		}
		return this.props.children;
	}
}
