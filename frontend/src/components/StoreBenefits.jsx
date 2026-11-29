
import {
    LibraryBig,
    ShieldCheck,
    PackageCheck,
    CreditCard
} from "lucide-react";

const benefits = [
    {
        icon: LibraryBig,
        title: "Đa dạng đầu sách",
        description: "Khám phá nhiều thể loại"
    },
    {
        icon: ShieldCheck,
        title: "Bảo vệ tài khoản",
        description: "Xác thực người dùng JWT"
    },
    {
        icon: PackageCheck,
        title: "Theo dõi đơn hàng",
        description: "Quản lý trạng thái dễ dàng"
    },
    {
        icon: CreditCard,
        title: "Thanh toán tiện lợi",
        description: "Hỗ trợ thanh toán giả lập"
    }
];

function StoreBenefits() {
    return (
        <section className="store-benefits">

            {benefits.map(item => {
                const Icon = item.icon;

                return (
                    <div
                        className="store-benefit"
                        key={item.title}
                    >
                        <div className="benefit-icon">
                            <Icon size={26} />
                        </div>

                        <div>
                            <h3>{item.title}</h3>
                            <p>{item.description}</p>
                        </div>
                    </div>
                );
            })}

        </section>
    );
}

export default StoreBenefits;
