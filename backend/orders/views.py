from django.db.models import F
from rest_framework import serializers
from decimal import Decimal

from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from cart.models import Cart, CartItem
from books.models import Book
from .models import Order, OrderItem
from payments.models import Payment
from .serializers import OrderSerializer


class CreateOrderView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        shipping_address = request.data.get('shipping_address')
        phone = request.data.get('phone')
        note = request.data.get('note', '')

        if not shipping_address or not phone:
            return Response(
                {'error': 'Vui lòng nhập địa chỉ và số điện thoại.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            with transaction.atomic():
                cart = get_object_or_404(
                    Cart.objects.prefetch_related('items__book'),
                    user=request.user
                )

                cart_items = list(cart.items.all())

                if not cart_items:
                    return Response(
                        {'error': 'Giỏ hàng đang trống.'},
                        status=status.HTTP_400_BAD_REQUEST
                    )

                total_amount = Decimal('0.00')
                order_lines = []

                # Kiểm tra tồn kho và tính tổng tiền
                for item in cart_items:
                    book = Book.objects.get(pk=item.book_id)

                    if not book.is_active:
                        return Response(
                            {'error': f'Sách {book.title} đã ngừng kinh doanh.'},
                            status=status.HTTP_400_BAD_REQUEST
                        )

                    if item.quantity > book.stock:
                        return Response(
                            {'error': f'Sách {book.title} không đủ số lượng.'},
                            status=status.HTTP_400_BAD_REQUEST
                        )

                    total_amount += book.price * item.quantity
                    order_lines.append((book, item.quantity, book.price))

                # Tạo đơn hàng
                order = Order.objects.create(
                    user=request.user,
                    status='PENDING',
                    total_amount=total_amount,
                    shipping_address=shipping_address,
                    phone=phone,
                    note=note
                )

                # Tạo chi tiết đơn và cập nhật kho
                for book, quantity, price in order_lines:
                    OrderItem.objects.create(
                        order=order,
                        book=book,
                        quantity=quantity,
                        unit_price=price
                    )

                    book.stock -= quantity
                    book.save(update_fields=['stock'])

                # Tạo thanh toán COD
                Payment.objects.create(
                    order=order,
                    method='COD',
                    status='PENDING',
                    amount=total_amount
                )

                # Xóa giỏ hàng sau khi đặt hàng
                cart.items.all().delete()

                return Response(
                    {
                        'message': 'Đặt hàng thành công.',
                        'order': OrderSerializer(order).data
                    },
                    status=status.HTTP_201_CREATED
                )

        except Exception:
            return Response(
                {'error': 'Không thể tạo đơn hàng. Vui lòng thử lại.'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class MyOrdersView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        orders = Order.objects.filter(
            user=request.user
        ).prefetch_related('items__book')

        serializer = OrderSerializer(orders, many=True)

        return Response(serializer.data)
    
from rest_framework import serializers
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from accounts.permissions import IsStaffOrAdmin
from .models import Order

class AllOrdersView(APIView):
    permission_classes = [IsAuthenticated, IsStaffOrAdmin]

    def get(self, request):
        orders = Order.objects.all().select_related(
            'user'
        ).prefetch_related('items__book')

        serializer = OrderSerializer(orders, many=True)

        return Response(serializer.data)
class OrderStatusSerializer(serializers.Serializer):
    status = serializers.ChoiceField(
        choices=Order.STATUS_CHOICES
    )


class UpdateOrderStatusView(APIView):
    permission_classes = [IsAuthenticated, IsStaffOrAdmin]

    def patch(self, request, order_id):
        try:
            order = Order.objects.get(id=order_id)
        except Order.DoesNotExist:
            return Response(
                {'error': 'Không tìm thấy đơn hàng.'},
                status=404
            )

        serializer = OrderStatusSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=400
            )

        new_status = serializer.validated_data['status']

        # Không cho thay đổi đơn đã hoàn thành hoặc đã hủy
        if order.status in ['COMPLETED', 'CANCELLED']:
            return Response(
                {'error': 'Đơn hàng đã kết thúc, không thể cập nhật.'},
                status=400
            )

        order.status = new_status
        order.save(update_fields=['status', 'updated_at'])

        return Response({
            'message': 'Cập nhật trạng thái thành công.',
            'order_id': order.id,
            'status': order.status
        })


# =========================
# MUA SÁCH TRỰC TIẾP
# =========================

class BuyNowSerializer(serializers.Serializer):

    book = serializers.IntegerField(min_value=1)

    quantity = serializers.IntegerField(min_value=1)

    shipping_address = serializers.CharField(
        max_length=1000
    )

    phone = serializers.CharField(
        max_length=15
    )

    note = serializers.CharField(
        required=False,
        allow_blank=True,
        default='',
        max_length=1000
    )


class BuyNowView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        serializer = BuyNowSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        data = serializer.validated_data

        book_id = data['book']
        quantity = data['quantity']

        with transaction.atomic():

            # Kiểm tra sách tồn tại
            book = get_object_or_404(
                Book,
                id=book_id,
                is_active=True
            )

            # Kiểm tra và cập nhật tồn kho
            updated = Book.objects.filter(
                id=book.id,
                is_active=True,
                stock__gte=quantity
            ).update(
                stock=F('stock') - quantity
            )

            if updated == 0:
                return Response(
                    {
                        'error': 'Sách không đủ số lượng trong kho.'
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Tính tiền từ giá trong database
            total_amount = book.price * quantity

            # Tạo đơn hàng
            order = Order.objects.create(
                user=request.user,
                status='PENDING',
                total_amount=total_amount,
                shipping_address=data['shipping_address'],
                phone=data['phone'],
                note=data['note']
            )

            # Tạo chi tiết đơn hàng
            OrderItem.objects.create(
                order=order,
                book=book,
                quantity=quantity,
                unit_price=book.price
            )

            # Tạo thanh toán COD
            Payment.objects.create(
                order=order,
                method='COD',
                status='PENDING',
                amount=total_amount
            )

            return Response(
                {
                    'message': 'Mua sách thành công.',
                    'order': OrderSerializer(order).data
                },
                status=status.HTTP_201_CREATED
            )
    