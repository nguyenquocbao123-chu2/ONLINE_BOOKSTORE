import { Inbox } from "lucide-react";
import { Link } from "react-router-dom";
import "../styles/ui.css";

function EmptyState({
    title = "Không có dữ liệu",
    description = "Chưa có dữ liệu để hiển thị.",
    actionLabel,
    actionTo
}) {
    return (
        <div className="ui-empty">

            <div className="ui-empty-icon">
                <Inbox size={42} />
            </div>

            <h2>{title}</h2>

            <p>{description}</p>

            {actionLabel && actionTo && (

                <Link
                    to={actionTo}
                    className="ui-empty-button"
                >
                    {actionLabel}
                </Link>

            )}

        </div>
    );
}

export default EmptyState;