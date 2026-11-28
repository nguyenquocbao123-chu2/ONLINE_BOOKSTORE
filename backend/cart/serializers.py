from rest_framework import serializers
from .models import Cart, CartItem


class CartItemSerializer(serializers.ModelSerializer):
    book_title = serializers.CharField(
        source='book.title',
        read_only=True
    )
    book_price = serializers.DecimalField(
        source='book.price',
        max_digits=12,
        decimal_places=2,
        read_only=True
    )
    subtotal = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = [
            'id',
            'book',
            'book_title',
            'book_price',
            'quantity',
            'subtotal'
        ]
        read_only_fields = [
            'id',
            'book_title',
            'book_price',
            'subtotal'
        ]

    def get_subtotal(self, obj):
        return obj.book.price * obj.quantity


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total_amount = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = [
            'id',
            'items',
            'total_amount',
            'created_at',
            'updated_at'
        ]

    def get_total_amount(self, obj):
        return sum(
            item.book.price * item.quantity
            for item in obj.items.select_related('book').all()
        )