import {
    AlertCircle,
    RefreshCw
} from "lucide-react";

import "../styles/ui.css";

function ErrorState({
    message = "Không thể tải dữ liệu.",
    onRetry
}) {
    return (
        <div className="ui-error" role="alert">

            <AlertCircle size={40} />

            <h2>Đã xảy ra lỗi</h2>

            <p>{message}</p>

            {onRetry && (

                <button
                    type="button"
                    onClick={onRetry}
                >
                    <RefreshCw size={18} />
                    Thử lại
                </button>

            )}

        </div>
    );
}

export default ErrorState;