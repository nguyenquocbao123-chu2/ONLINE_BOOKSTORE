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