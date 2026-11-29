from rest_framework import serializers
from .models import Order, OrderItem
from payments.serializers import PaymentSerializer


class OrderItemSerializer(serializers.ModelSerializer):
    book_title = serializers.CharField(
        source='book.title',
        read_only=True
    )

    subtotal = serializers.SerializerMethodField()

    class Meta:
        model = OrderItem
        fields = [
            'id',
            'book',
            'book_title',
            'quantity',
            'unit_price',
            'subtotal'
        ]

    def get_subtotal(self, obj):
        return obj.unit_price * obj.quantity


class OrderSerializer(serializers.ModelSerializer):

    items = OrderItemSerializer(
        many=True,
        read_only=True
    )

    payment = PaymentSerializer(read_only=True)

    username = serializers.CharField(
        source='user.username',
        read_only=True
    )

    class Meta:
        model = Order

        fields = [
            'id',
            'username',
            'status',
            'total_amount',
            'shipping_address',
            'phone',
            'note',
            'cancel_reason',
            'items',
            'payment',
            'created_at'
        ]

        read_only_fields = [
            'cancel_reason'
        ]