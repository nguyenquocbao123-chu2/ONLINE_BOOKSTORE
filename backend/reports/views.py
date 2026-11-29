from datetime import date
from decimal import Decimal

from django.db.models import Avg
from django.db.models.functions import (
    TruncDay,
    TruncYear
)

from orders.models import OrderItem
from django.db.models import Q, F, DecimalField, ExpressionWrapper
from books.models import Book
from django.db.models import Sum, Count
from django.db.models.functions import TruncMonth

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from accounts.permissions import IsStaffOrAdmin
from orders.models import Order


class RevenueReportView(APIView):
    permission_classes = [
        IsAuthenticated,
        IsStaffOrAdmin
    ]

    def get(self, request):

        # =========================
        # 1. LẤY THAM SỐ BỘ LỌC
        # =========================

        start_date = request.query_params.get('start_date')
        end_date = request.query_params.get('end_date')

        group_by = request.query_params.get(
            'group_by',
            'month'
        )

        if group_by not in ['day', 'month', 'year']:

            return Response(
                {'error': 'Kiểu thống kê không hợp lệ.'},
                status=400
            )

        try:

            start = (
                date.fromisoformat(start_date)
                if start_date else None
            )

            end = (
                date.fromisoformat(end_date)
                if end_date else None
            )

            if start and end and start > end:

                return Response(
                    {
                        'error':
                        'Ngày bắt đầu phải trước hoặc bằng ngày kết thúc.'
                    },
                    status=400
                )

        except (ValueError, TypeError):

            return Response(
                {'error': 'Ngày không hợp lệ.'},
                status=400
            )

        # =========================
        # 2. LỌC ĐƠN HÀNG
        # =========================

        orders = Order.objects.filter(
            status='COMPLETED',
            payment__status='SUCCESS'
        )

        if start:

            orders = orders.filter(
                created_at__date__gte=start
            )

        if end:

            orders = orders.filter(
                created_at__date__lte=end
            )

        order_items = OrderItem.objects.filter(
            order__in=orders
        )

        # Doanh thu từng dòng sản phẩm
        item_revenue = ExpressionWrapper(

            F('unit_price') * F('quantity'),

            output_field=DecimalField(
                max_digits=30,
                decimal_places=2
            )
        )

        def money(value):

            return str(
                Decimal(value or 0).quantize(
                    Decimal('0.01')
                )
            )

        # =========================
        # 3. THỐNG KÊ TỔNG QUAN
        # =========================

        summary = orders.aggregate(

            total_revenue=Sum('total_amount'),

            total_orders=Count('id'),

            average_order_value=Avg('total_amount')
        )

        sold_books = order_items.aggregate(
            total=Sum('quantity')
        )['total'] or 0

        # =========================
        # 4. DOANH THU THEO THỜI GIAN
        # =========================

        trunc_functions = {

            'day': TruncDay,

            'month': TruncMonth,

            'year': TruncYear
        }

        date_formats = {

            'day': '%d/%m/%Y',

            'month': '%m/%Y',

            'year': '%Y'
        }

        timeline = (

            orders
            .order_by()
            .annotate(
                period=trunc_functions[group_by](
                    'created_at'
                )
            )
            .values('period')
            .annotate(
                revenue=Sum('total_amount'),
                order_count=Count('id')
            )
            .order_by('period')
        )

        timeline_data = []

        for item in timeline:

            timeline_data.append({

                'period': item['period'].strftime(
                    date_formats[group_by]
                ),

                'revenue': money(item['revenue']),

                'order_count': item['order_count']
            })

        # =========================
        # 5. TOP 10 SÁCH BÁN CHẠY
        # =========================

        top_books = (

            order_items
            .order_by()
            .values(
                'book_id',
                'book__title',
                'book__isbn'
            )
            .annotate(

                sold_quantity=Sum('quantity'),

                revenue=Sum(item_revenue)
            )
            .order_by(
                '-sold_quantity',
                'book_id'
            )[:10]
        )

        top_books_data = []

        for item in top_books:

            top_books_data.append({

                'book_id': item['book_id'],

                'title': item['book__title'],

                'isbn': item['book__isbn'],

                'sold_quantity': item['sold_quantity'],

                'revenue': money(item['revenue'])
            })

        # =========================
        # 6. DOANH THU THEO THỂ LOẠI
        # =========================

        category_stats = (

            order_items
            .order_by()
            .values(
                'book__category_id',
                'book__category__name'
            )
            .annotate(

                sold_quantity=Sum('quantity'),

                revenue=Sum(item_revenue)
            )
            .order_by(
                '-revenue',
                'book__category_id'
            )
        )

        category_data = []

        for item in category_stats:

            category_data.append({

                'category_id': item['book__category_id'],

                'category_name': item[
                    'book__category__name'
                ],

                'sold_quantity': item['sold_quantity'],

                'revenue': money(item['revenue'])
            })

        # =========================
        # 7. PHƯƠNG THỨC THANH TOÁN
        # =========================

        payment_stats = (

            orders
            .order_by()
            .values('payment__method')
            .annotate(

                order_count=Count('id'),

                revenue=Sum('total_amount')
            )
            .order_by('-revenue')
        )

        payment_labels = {

            'COD': 'Thanh toán khi nhận hàng',

            'BANK': 'Chuyển khoản',

            'ONLINE': 'Thanh toán trực tuyến'
        }

        payment_data = []

        for item in payment_stats:

            method = item['payment__method']

            payment_data.append({

                'method': method,

                'method_name': payment_labels.get(
                    method,
                    method
                ),

                'order_count': item['order_count'],

                'revenue': money(item['revenue'])
            })

        # =========================
        # 8. TRẢ VỀ KẾT QUẢ
        # =========================

        return Response({

            'filters': {

                'start_date': start_date,

                'end_date': end_date,

                'group_by': group_by
            },

            'summary': {

                'total_revenue': money(
                    summary['total_revenue']
                ),

                'total_orders': summary['total_orders'],

                'sold_books': sold_books,

                'average_order_value': money(
                    summary['average_order_value']
                )
            },

            'timeline': timeline_data,

            'top_books': top_books_data,

            'category_stats': category_data,

            'payment_stats': payment_data
        })

class InventoryReportView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsStaffOrAdmin
    ]

    def get(self, request):

        # Ngưỡng cảnh báo tồn kho
        try:
            threshold = int(
                request.query_params.get('threshold', 10)
            )

            if threshold < 1 or threshold > 10000:
                raise ValueError

        except (ValueError, TypeError):

            return Response(
                {'error': 'Ngưỡng tồn kho không hợp lệ.'},
                status=400
            )

        books = Book.objects.all()

        active_books = books.filter(is_active=True)

        # Giá trị tồn kho = giá bán x số lượng
        inventory_value = ExpressionWrapper(
            F('price') * F('stock'),
            output_field=DecimalField(
                max_digits=30,
                decimal_places=2
            )
        )

        # =========================
        # 1. THỐNG KÊ TỔNG QUAN
        # =========================

        summary = books.aggregate(

            total_books=Count('id'),

            total_stock=Sum('stock'),

            active_books=Count(
                'id',
                filter=Q(is_active=True)
            ),

            inactive_books=Count(
                'id',
                filter=Q(is_active=False)
            ),

            low_stock_books=Count(
                'id',
                filter=Q(
                    is_active=True,
                    stock__gt=0,
                    stock__lte=threshold
                )
            ),

            out_of_stock_books=Count(
                'id',
                filter=Q(
                    is_active=True,
                    stock=0
                )
            ),

            sufficient_stock_books=Count(
                'id',
                filter=Q(
                    is_active=True,
                    stock__gt=threshold
                )
            ),

            total_inventory_value=Sum(
                inventory_value
            )
        )

        # =========================
        # 2. THỐNG KÊ THEO THỂ LOẠI
        # =========================

        category_stats = (
            books
            .order_by()
            .values(
                'category_id',
                'category__name'
            )
            .annotate(
                total_books=Count('id'),
                total_stock=Sum('stock'),
                inventory_value=Sum(
                    inventory_value
                )
            )
            .order_by('-total_stock', 'category_id')
        )

        categories = []

        for item in category_stats:

            categories.append({
                'category_id': item['category_id'],
                'category_name': item['category__name'],
                'total_books': item['total_books'],
                'total_stock': item['total_stock'],
                'inventory_value': str(
                    item['inventory_value'] or 0
                )
            })

        # =========================
        # 3. CẢNH BÁO TỒN KHO
        # =========================

        warning_queryset = active_books.filter(
            stock__lte=threshold
        )

        warning_books = (
            warning_queryset
            .select_related('category')
            .order_by('stock', 'id')[:50]
        )

        warnings = []

        for book in warning_books:

            warnings.append({
                'id': book.id,
                'title': book.title,
                'isbn': book.isbn,
                'category_name': book.category.name,
                'price': str(book.price),
                'stock': book.stock,
                'status': (
                    'OUT_OF_STOCK'
                    if book.stock == 0
                    else 'LOW_STOCK'
                )
            })

        # =========================
        # 4. TRẢ VỀ JSON
        # =========================

        return Response({

            'threshold': threshold,

            'summary': {
                'total_books': summary['total_books'],
                'total_stock': summary['total_stock'] or 0,
                'active_books': summary['active_books'],
                'inactive_books': summary['inactive_books'],
                'low_stock_books': summary['low_stock_books'],
                'out_of_stock_books': summary['out_of_stock_books'],
                'sufficient_stock_books': summary['sufficient_stock_books'],
                'total_inventory_value': str(
                    summary['total_inventory_value'] or 0
                )
            },

            'category_stats': categories,

            'warning_count': warning_queryset.count(),

            'warning_books': warnings
        })
