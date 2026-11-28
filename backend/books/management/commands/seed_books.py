
import random
from datetime import date
from decimal import Decimal

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from books.models import Book
from authors.models import Author
from categories.models import Category


class Command(BaseCommand):

    help = "Tạo dữ liệu mẫu cho hệ thống nhà sách"

    def add_arguments(self, parser):
        parser.add_argument(
            '--count',
            type=int,
            default=1000
        )

    @transaction.atomic
    def handle(self, *args, **options):

        count = options['count']

        if not 1 <= count <= 100000:
            raise CommandError(
                "Số lượng sách phải từ 1 đến 100000."
            )

        rng = random.Random(2026)

        # =========================
        # 1. TẠO THỂ LOẠI
        # =========================

        category_topics = {
            "Công nghệ thông tin": [
                "Lập trình Python",
                "Lập trình Java",
                "ReactJS",
                "Django",
                "Cơ sở dữ liệu SQL",
                "Trí tuệ nhân tạo",
                "An toàn thông tin",
                "Phát triển Website"
            ],
            "Văn học": [
                "Những ngày bình yên",
                "Hành trình tuổi trẻ",
                "Mùa hè năm ấy",
                "Bên kia chân trời"
            ],
            "Kinh tế": [
                "Kinh tế học",
                "Quản trị doanh nghiệp",
                "Khởi nghiệp"
            ],
            "Kỹ năng sống": [
                "Kỹ năng giao tiếp",
                "Quản lý thời gian",
                "Tư duy tích cực"
            ],
            "Tâm lý học": [
                "Khám phá tâm trí",
                "Tâm lý hành vi",
                "Trí tuệ cảm xúc"
            ],
            "Khoa học": [
                "Khám phá vũ trụ",
                "Thế giới tự nhiên",
                "Vật lý hiện đại"
            ],
            "Lịch sử": [
                "Lịch sử Việt Nam",
                "Văn minh thế giới",
                "Những dấu mốc lịch sử"
            ],
            "Thiếu nhi": [
                "Chuyến phiêu lưu kỳ thú",
                "Thế giới động vật",
                "Những câu chuyện nhỏ"
            ],
            "Ngoại ngữ": [
                "Tiếng Anh giao tiếp",
                "Tiếng Nhật cơ bản",
                "Tiếng Hàn thực hành"
            ],
            "Giáo dục": [
                "Phương pháp học tập",
                "Toán học ứng dụng",
                "Giáo dục hiện đại"
            ],
            "Tiểu thuyết": [
                "Thành phố trong mưa",
                "Bí mật cuối cùng",
                "Hành trình trở về"
            ],
            "Truyện tranh": [
                "Học viện phép thuật",
                "Chiến binh ánh sáng",
                "Vương quốc bí ẩn"
            ],
            "Sức khỏe": [
                "Dinh dưỡng mỗi ngày",
                "Sống khỏe",
                "Chăm sóc bản thân"
            ],
            "Nghệ thuật": [
                "Hội họa sáng tạo",
                "Nhiếp ảnh",
                "Thiết kế đồ họa"
            ],
            "Tài chính": [
                "Tài chính cá nhân",
                "Quản lý tiền bạc",
                "Đầu tư cơ bản"
            ]
        }

        categories = []

        for name in category_topics:

            category, created = Category.objects.get_or_create(
                name=name,
                defaults={
                    'description': f"Danh mục sách {name}"
                }
            )

            categories.append(category)

        self.stdout.write(
            self.style.SUCCESS("Đã chuẩn bị 15 thể loại.")
        )

        # =========================
        # 2. TẠO TÁC GIẢ
        # =========================

        last_names = [
            "Nguyễn", "Trần", "Lê", "Phạm",
            "Hoàng", "Huỳnh", "Phan", "Vũ",
            "Đặng", "Bùi"
        ]

        first_names = [
            "Minh Anh", "Quốc Huy",
            "Thanh Tùng", "Gia Bảo",
            "Hoàng Nam", "Thu Hà",
            "Phương Linh", "Đức Anh",
            "Ngọc Mai", "Khánh Duy"
        ]

        authors = []

        for last_name in last_names:
            for first_name in first_names:

                name = f"{last_name} {first_name}"

                author = Author.objects.filter(
                    name=name
                ).first()

                if author is None:
                    author = Author.objects.create(
                        name=name,
                        nationality="Việt Nam",
                        biography=(
                            f"{name} là tác giả giả lập "
                            "dùng cho dữ liệu kiểm thử."
                        )
                    )

                authors.append(author)

        self.stdout.write(
            self.style.SUCCESS("Đã chuẩn bị 100 tác giả.")
        )

        # =========================
        # 3. TẠO DỮ LIỆU SÁCH
        # =========================

        publishers = [
            "NXB Tri Thức",
            "NXB Giáo Dục",
            "NXB Trẻ",
            "NXB Kim Đồng",
            "NXB Văn Học",
            "NXB Tổng Hợp",
            "NXB Lao Động",
            "NXB Thông Tin và Truyền Thông"
        ]

        subtitles = [
            "Cơ bản",
            "Nâng cao",
            "Thực hành",
            "Từ A đến Z",
            "Kiến thức nền tảng",
            "Cẩm nang toàn tập",
            "Khám phá và ứng dụng",
            "Hướng dẫn chuyên sâu",
            "Những điều cần biết",
            "Bí quyết thành công"
        ]

        existing_isbns = set(
            Book.objects.filter(
                isbn__startswith="999"
            ).values_list("isbn", flat=True)
        )

        new_books = []
        book_authors = {}

        for i in range(1, count + 1):

            # Mã ISBN giả lập, không phải ISBN thật
            isbn = f"999{i:010d}"

            category = rng.choice(categories)

            topic = rng.choice(
                category_topics[category.name]
            )

            subtitle = rng.choice(subtitles)

            title = f"{topic} - {subtitle} (Tập {i})"

            selected_authors = rng.sample(
                authors,
                rng.choice([1, 1, 1, 2, 3])
            )

            price = Decimal(
                rng.randrange(30000, 500001, 5000)
            )

            stock = rng.choice([
                0, 3, 5, 8, 10,
                rng.randint(11, 200)
            ])

            publisher = rng.choice(publishers)

            published_date = date(
                rng.randint(2015, 2026),
                rng.randint(1, 12),
                rng.randint(1, 28)
            )

            pages = rng.randint(80, 800)

            language = rng.choice([
                "Tiếng Việt",
                "Tiếng Việt",
                "Tiếng Việt",
                "Tiếng Anh"
            ])

            if isbn in existing_isbns:
                continue

            book = Book(
                title=title,
                isbn=isbn,
                category=category,
                description=(
                    f"{title} là sách mẫu thuộc thể loại "
                    f"{category.name}. Nội dung được tạo "
                    "để kiểm thử chức năng tìm kiếm, "
                    "quản lý kho và đặt hàng."
                ),
                publisher=publisher,
                published_date=published_date,
                price=price,
                stock=stock,
                pages=pages,
                language=language,
                is_active=True
            )

            new_books.append(book)

            book_authors[isbn] = selected_authors

        # Thêm hàng loạt sách bằng ORM
        Book.objects.bulk_create(
            new_books,
            batch_size=500
        )

        # =========================
        # 4. LIÊN KẾT SÁCH - TÁC GIẢ
        # =========================

        through_model = Book.authors.through

        relations = []

        for book in new_books:
            for author in book_authors[book.isbn]:

                relations.append(
                    through_model(
                        book_id=book.id,
                        author_id=author.id
                    )
                )

        through_model.objects.bulk_create(
            relations,
            batch_size=500
        )

        # =========================
        # 5. HIỂN THỊ KẾT QUẢ
        # =========================

        self.stdout.write(
            self.style.SUCCESS(
                "\nTẠO DỮ LIỆU MẪU THÀNH CÔNG!"
            )
        )

        self.stdout.write(
            f"Sách mới được tạo: {len(new_books)}"
        )

        self.stdout.write(
            f"Tổng số sách: {Book.objects.count()}"
        )

        self.stdout.write(
            f"Tổng số tác giả: {Author.objects.count()}"
        )

        self.stdout.write(
            f"Tổng số thể loại: {Category.objects.count()}"
        )
