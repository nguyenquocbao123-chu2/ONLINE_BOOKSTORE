
import {
    BookOpen,
    Code2,
    GraduationCap,
    Heart,
    BriefcaseBusiness,
    Brain,
    FlaskConical,
    Globe,
    History,
    LayoutGrid,
    Palette
} from "lucide-react";

function getCategoryIcon(name = "") {
    const value = name.toLowerCase();

    if (/công nghệ|lập trình|tin học/.test(value))
        return Code2;

    if (/văn học|tiểu thuyết/.test(value))
        return BookOpen;

    if (/kinh tế|kinh doanh|tài chính/.test(value))
        return BriefcaseBusiness;

    if (/giáo dục|giáo trình/.test(value))
        return GraduationCap;

    if (/tâm lý|kỹ năng/.test(value))
        return Brain;

    if (/khoa học/.test(value))
        return FlaskConical;

    if (/ngoại ngữ|du lịch/.test(value))
        return Globe;

    if (/lịch sử/.test(value))
        return History;

    if (/tình cảm|sức khỏe/.test(value))
        return Heart;

    if (/nghệ thuật/.test(value))
        return Palette;

    return BookOpen;
}

function HomeCategories({
    categories = [],
    selectedCategory,
    onSelect
}) {

    if (categories.length === 0) return null;

    const items = [
        {
            id: "",
            name: "Tất cả sách"
        },
        ...categories.slice(0, 7)
    ];

    return (
        <section className="home-categories">

            <div className="home-section-heading">
                <div>
                    <h2>Khám phá danh mục</h2>
                    <p>
                        Tìm sách theo sở thích của bạn
                    </p>
                </div>

                <button
                    className="home-view-all"
                    onClick={() => onSelect("")}
                >
                    Xem tất cả →
                </button>
            </div>

            <div className="home-category-grid">

                {items.map(category => {
                    const Icon = category.id === ""
                        ? LayoutGrid
                        : getCategoryIcon(category.name);

                    const active =
                        String(selectedCategory) ===
                        String(category.id);

                    return (
                        <button
                            type="button"
                            key={category.id}
                            className={
                                `home-category-card ${
                                    active ? "active" : ""
                                }`
                            }
                            aria-pressed={active}
                            onClick={() =>
                                onSelect(category.id)
                            }
                        >
                            <div className="category-icon">
                                <Icon size={30} />
                            </div>

                            <span>{category.name}</span>
                        </button>
                    );
                })}

            </div>

        </section>
    );
}

export default HomeCategories;
