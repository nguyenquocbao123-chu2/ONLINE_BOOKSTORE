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
    permission_classes = [IsAuthenticated, IsStaffOrAdmin]

    def get(self, request):
        # Chỉ thống kê đơn hàng đã hoàn thành
        completed_orders = Order.objects.filter(
            status='COMPLETED'
        )

        # Tổng quan doanh thu
        summary = completed_orders.aggregate(
            total_revenue=Sum('total_amount'),
            total_orders=Count('id')
        )

        # Doanh thu theo tháng
        monthly_revenue = (
            completed_orders
            .annotate(month=TruncMonth('created_at'))
            .values('month')
            .annotate(
                revenue=Sum('total_amount'),
                order_count=Count('id')
            )
            .order_by('month')
        )

        monthly_data = []

        for item in monthly_revenue:
            monthly_data.append({
                'month': item['month'].strftime('%m/%Y'),
                'revenue': item['revenue'],
                'order_count': item['order_count']
            })

        return Response({
            'total_revenue': summary['total_revenue'] or 0,
            'total_orders': summary['total_orders'],
            'monthly_revenue': monthly_data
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
