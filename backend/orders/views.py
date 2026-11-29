from django.utils import timezone
from uuid import uuid4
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
from payments.serializers import PaymentSerializer
from .serializers import OrderSerializer


class CreateOrderView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        shipping_address = request.data.get('shipping_address')
        phone = request.data.get('phone')
        note = request.data.get('note', '')
        payment_method = request.data.get('payment_method', 'COD')

        if payment_method not in ['COD', 'BANK', 'ONLINE']:
            return Response(
                {'error': 'Phương thức thanh toán không hợp lệ.'},
                status=status.HTTP_400_BAD_REQUEST
            )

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

                # Tạo thanh toán
                Payment.objects.create(
                    order=order,
                    method=payment_method,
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
        ).select_related(
            'user',
            'payment'
        ).prefetch_related(
            'items__book'
        )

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
            'user',
            'payment'
        ).prefetch_related(
            'items__book'
        )

        serializer = OrderSerializer(orders, many=True)

        return Response(serializer.data)
class OrderStatusSerializer(serializers.Serializer):

    status = serializers.ChoiceField(
        choices=Order.STATUS_CHOICES
    )

    cancel_reason = serializers.CharField(
        max_length=500,
        required=False,
        allow_blank=True,
        trim_whitespace=True
    )

    def validate(self, attrs):

        new_status = attrs['status']

        reason = attrs.get(
            'cancel_reason', ''
        ).strip()

        if new_status == 'CANCELLED':

            if not reason:

                raise serializers.ValidationError({
                    'cancel_reason':
                        'Vui lòng nhập lý do hủy đơn hàng.'
                })

        else:

            reason = ''

        attrs['cancel_reason'] = reason

        return attrs


class UpdateOrderStatusView(APIView):
    permission_classes = [
        IsAuthenticated,
        IsStaffOrAdmin
    ]

    @transaction.atomic
    def patch(self, request, order_id):

        order = get_object_or_404(
            Order,
            id=order_id
        )

        serializer = OrderStatusSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        new_status = serializer.validated_data['status']
        cancel_reason = serializer.validated_data['cancel_reason']

        allowed_transitions = {
            'PENDING': ['CONFIRMED', 'CANCELLED'],
            'CONFIRMED': ['SHIPPING', 'CANCELLED'],
            'SHIPPING': ['COMPLETED'],
            'COMPLETED': [],
            'CANCELLED': []
        }

        if new_status not in allowed_transitions.get(
            order.status, []
        ):
            return Response(
                {'error': 'Không thể chuyển sang trạng thái này.'},
                status=400
            )

        payment = Payment.objects.filter(
            order=order
        ).first()

        if not payment:
            return Response(
                {'error': 'Đơn hàng chưa có thông tin thanh toán.'},
                status=400
            )

        # Đơn trả trước phải thanh toán thành công
        # trước khi xác nhận hoặc giao hàng.

        if (
            new_status in [
                'CONFIRMED',
                'SHIPPING',
                'COMPLETED'
            ]
            and payment.method != 'COD'
            and payment.status != 'SUCCESS'
        ):
            return Response(
                {'error': 'Khách hàng chưa thanh toán thành công.'},
                status=400
            )

        # Cập nhật có điều kiện để tránh
        # xử lý cùng trạng thái nhiều lần.

        updated = Order.objects.filter(
            id=order.id,
            status=order.status
        ).update(
            status=new_status,
            cancel_reason=cancel_reason,
            updated_at=timezone.now()
        )

        if not updated:
            return Response(
                {'error': 'Đơn hàng đã thay đổi. Vui lòng tải lại.'},
                status=409
            )

        # COD: nhận hàng thành công đồng nghĩa
        # với đã thu tiền trong hệ thống giả lập.

        if (
            new_status == 'COMPLETED'
            and payment.method == 'COD'
            and payment.status != 'SUCCESS'
        ):
            payment.status = 'SUCCESS'

            payment.paid_at = timezone.now()

            payment.transaction_ref = (
                f"COD-{uuid4().hex[:20].upper()}"
            )

            payment.save(update_fields=[
                'status',
                'paid_at',
                'transaction_ref'
            ])

        # Hủy đơn: hoàn lại tồn kho.

        if new_status == 'CANCELLED':

            for item in order.items.all():

                Book.objects.filter(
                    id=item.book_id
                ).update(
                    stock=F('stock') + item.quantity
                )

            payment.refresh_from_db()

            if payment.status == 'SUCCESS':
                payment.status = 'REFUNDED'
            else:
                payment.status = 'FAILED'

            payment.save(update_fields=['status'])

        order.refresh_from_db()

        return Response({
            'message': 'Cập nhật trạng thái thành công.',
            'order_id': order.id,
            'status': order.status,
            'cancel_reason': order.cancel_reason,
            'payment': PaymentSerializer(payment).data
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

    payment_method = serializers.ChoiceField(
        choices=Payment.METHOD_CHOICES,
        default='COD'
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

            # Tạo thanh toán
            Payment.objects.create(
                order=order,
                method=data['payment_method'],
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
    