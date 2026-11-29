
import { useState, useEffect } from "react";

import {
    AlertTriangle,
    X
} from "lucide-react";

function CancelOrderModal({
    orderId,
    onClose,
    onConfirm,
    submitting
}) {

    const [reason, setReason] = useState("");

    const suggestions = [
        "Không thể liên hệ với khách hàng",
        "Khách hàng yêu cầu hủy đơn",
        "Thông tin giao hàng không hợp lệ",
        "Sản phẩm không đủ số lượng",
        "Không thể giao hàng đến địa chỉ yêu cầu"
    ];

    useEffect(() => {

        const handleKeyDown = (event) => {

            if (
                event.key === "Escape" &&
                !submitting
            ) {
                onClose();
            }
        };

        window.addEventListener(
            "keydown",
            handleKeyDown
        );

        return () => {

            window.removeEventListener(
                "keydown",
                handleKeyDown
            );
        };

    }, [onClose, submitting]);

    const handleSubmit = (e) => {

        e.preventDefault();

        if (
            !reason.trim() ||
            reason.trim().length > 500 ||
            submitting
        ) return;

        onConfirm(reason.trim());
    };

    return (
        <div
            className="cancel-modal-overlay"
            onClick={() => {
                if (!submitting) onClose();
            }}
        >

            <div
                className="cancel-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="cancel-modal-title"
                onClick={e => e.stopPropagation()}
            >

                <div className="cancel-modal-header">

                    <div className="cancel-modal-icon">
                        <AlertTriangle size={28} />
                    </div>

                    <div>

                        <h2 id="cancel-modal-title">
                            Hủy đơn hàng #{orderId}
                        </h2>

                        <p>
                            Vui lòng cung cấp lý do hủy đơn.
                        </p>

                    </div>

                    <button
                        type="button"
                        className="cancel-modal-close"
                        onClick={onClose}
                        disabled={submitting}
                        aria-label="Đóng hộp thoại"
                    >
                        <X size={22} />
                    </button>

                </div>

                <form onSubmit={handleSubmit}>

                    <div className="cancel-modal-warning">

                        Đơn hàng sau khi hủy sẽ không
                        thể khôi phục trạng thái.
                        Số lượng sách sẽ được hoàn lại
                        vào kho.

                    </div>

                    <label htmlFor="cancel-suggestion">
                        Chọn lý do nhanh
                    </label>

                    <select
                        id="cancel-suggestion"
                        value=""
                        disabled={submitting}
                        onChange={e => {
                            if (e.target.value) {
                                setReason(e.target.value);
                            }
                        }}
                    >

                        <option value="">
                            -- Chọn lý do --
                        </option>

                        {suggestions.map(item => (

                            <option
                                key={item}
                                value={item}
                            >
                                {item}
                            </option>

                        ))}

                    </select>

                    <label htmlFor="cancel-reason">
                        Lý do hủy đơn hàng
                        <span> *</span>
                    </label>

                    <textarea
                        id="cancel-reason"
                        value={reason}
                        onChange={e =>
                            setReason(e.target.value)
                        }
                        placeholder="Nhập lý do hủy đơn hàng..."
                        maxLength={500}
                        rows={5}
                        required
                        autoFocus
                        disabled={submitting}
                    />

                    <div className="cancel-character-count">
                        {reason.length}/500 ký tự
                    </div>

                    <div className="cancel-modal-actions">

                        <button
                            type="button"
                            className="cancel-modal-back"
                            onClick={onClose}
                            disabled={submitting}
                        >
                            Quay lại
                        </button>

                        <button
                            type="submit"
                            className="cancel-modal-confirm"
                            disabled={
                                !reason.trim() ||
                                submitting
                            }
                        >
                            {submitting
                                ? "Đang hủy đơn..."
                                : "Xác nhận hủy đơn"}
                        </button>

                    </div>

                </form>

            </div>

        </div>
    );
}

export default CancelOrderModal;
