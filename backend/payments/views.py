
from uuid import uuid4

from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .models import Payment
from .serializers import (
    PaymentSerializer,
    SimulatePaymentSerializer
)


class PaymentDetailView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request, order_id):

        payment = get_object_or_404(
            Payment,
            order_id=order_id,
            order__user=request.user
        )

        return Response(
            PaymentSerializer(payment).data
        )


class SimulatePaymentView(APIView):

    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request, order_id):

        serializer = SimulatePaymentSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        payment = get_object_or_404(
            Payment.objects.select_related('order'),
            order_id=order_id,
            order__user=request.user
        )

        if payment.method == 'COD':
            return Response(
                {'error': 'Đơn COD thanh toán khi nhận hàng.'},
                status=400
            )

        if payment.order.status == 'CANCELLED':
            return Response(
                {'error': 'Đơn hàng đã bị hủy.'},
                status=400
            )

        if payment.status == 'SUCCESS':
            return Response({
                'message': 'Đơn hàng đã được thanh toán.',
                'payment': PaymentSerializer(payment).data
            })

        if payment.order.status != 'PENDING':
            return Response(
                {'error': 'Không thể thanh toán đơn hàng này.'},
                status=400
            )

        if payment.status not in ['PENDING', 'FAILED']:
            return Response(
                {'error': 'Trạng thái thanh toán không hợp lệ.'},
                status=400
            )

        result = serializer.validated_data['result']

        transaction_ref = (
            f"SIM-{uuid4().hex[:20].upper()}"
        )

        paid_at = (
            timezone.now()
            if result == 'SUCCESS'
            else None
        )

        updated = Payment.objects.filter(
            pk=payment.pk,
            status__in=['PENDING', 'FAILED'],
            order__status='PENDING'
        ).update(
            status=result,
            transaction_ref=transaction_ref,
            paid_at=paid_at
        )

        payment.refresh_from_db()

        if not updated:
            return Response(
                {'error': 'Trạng thái đơn đã thay đổi. Vui lòng tải lại.'},
                status=409
            )

        return Response({
            'message': (
                'Thanh toán giả lập thành công.'
                if result == 'SUCCESS'
                else 'Thanh toán giả lập thất bại.'
            ),
            'payment': PaymentSerializer(payment).data
        })
