
import { Toaster } from "react-hot-toast";

function ToastProvider() {
    return (
        <Toaster
            position="top-right"
            reverseOrder={false}
            gutter={12}
            containerStyle={{
                top: 20,
                right: 20,
                left: 20,
                zIndex: 9999
            }}
            toastOptions={{
                duration: 3500,

                style: {
                    background: "#ffffff",
                    color: "#0f172a",
                    border: "1px solid #e2e8f0",
                    borderRadius: "12px",
                    padding: "16px 20px",
                    fontSize: "14px",
                    fontWeight: 500,
                    fontFamily: "inherit",
                    maxWidth: "420px",
                    boxShadow:
                        "0 8px 30px rgba(15,23,42,.12)"
                },

                success: {
                    duration: 3000,
                    style: {
                        borderLeft: "4px solid #16a34a"
                    },
                    iconTheme: {
                        primary: "#16a34a",
                        secondary: "#ffffff"
                    }
                },

                error: {
                    duration: 4500,
                    style: {
                        borderLeft: "4px solid #dc2626"
                    },
                    iconTheme: {
                        primary: "#dc2626",
                        secondary: "#ffffff"
                    }
                },

                loading: {
                    style: {
                        borderLeft: "4px solid #2563eb"
                    }
                }
            }}
        />
    );
}

export default ToastProvider;
