import "../styles/ui.css";

function LoadingSpinner({
    message = "Đang tải dữ liệu..."
}) {
    return (
        <div
            className="ui-loading"
            role="status"
        >
            <div
                className="ui-spinner"
                aria-hidden="true"
            />

            <p>{message}</p>
        </div>
    );
}

export default LoadingSpinner;