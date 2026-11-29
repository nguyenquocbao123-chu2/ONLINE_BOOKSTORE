
import {
    ArrowRight,
    BookOpen,
    Sparkles,
    LibraryBig
} from "lucide-react";

function HomeBanner() {
    return (
        <section className="home-banner">

            <div className="home-banner-content">

                <div className="home-banner-tag">
                    <Sparkles size={16} />
                    KHƠI NGUỒN TRI THỨC
                </div>

                <h1>
                    Mỗi cuốn sách,
                    <br />
                    <span>một thế giới mới.</span>
                </h1>

                <p>
                    Khám phá kho tàng tri thức,
                    mở rộng tư duy và tìm kiếm
                    những cuốn sách dành riêng cho bạn.
                </p>

                <a
                    href="#books"
                    className="home-banner-button"
                >
                    Khám phá ngay
                    <ArrowRight size={20} />
                </a>

                <div className="home-banner-note">
                    <LibraryBig size={20} />
                    Đa dạng đầu sách và thể loại
                </div>

            </div>

            <div className="home-banner-visual">

                <div className="banner-circle circle-one" />
                <div className="banner-circle circle-two" />

                <div className="banner-book book-one">
                    <BookOpen size={42} />
                    <span>DISCOVER</span>
                    <strong>Knowledge</strong>
                    <small>BOOKSTORE</small>
                </div>

                <div className="banner-book book-two">
                    <Sparkles size={36} />
                    <span>EXPLORE</span>
                    <strong>New Worlds</strong>
                    <small>BOOKSTORE</small>
                </div>

                <div className="banner-book book-three">
                    <BookOpen size={32} />
                    <span>LEARN</span>
                    <strong>Every Day</strong>
                    <small>BOOKSTORE</small>
                </div>

            </div>

        </section>
    );
}

export default HomeBanner;
