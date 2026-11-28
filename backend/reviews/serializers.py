from rest_framework import serializers
from .models import Review


class ReviewSerializer(serializers.ModelSerializer):
    username = serializers.CharField(
        source='user.username',
        read_only=True
    )

    book_title = serializers.CharField(
        source='book.title',
        read_only=True
    )

    class Meta:
        model = Review
        fields = [
            'id',
            'user',
            'username',
            'book',
            'book_title',
            'rating',
            'comment',
            'created_at'
        ]

        read_only_fields = [
            'id',
            'user',
            'username',
            'book_title',
            'created_at'
        ]

    def validate(self, attrs):
        user = self.context['request'].user
        book = attrs['book']

        # Kiểm tra người dùng đã mua sách chưa
        from orders.models import OrderItem

        purchased = OrderItem.objects.filter(
            order__user=user,
            book=book
        ).exists()

        if not purchased:
            raise serializers.ValidationError(
                'Bạn cần mua sách này trước khi đánh giá.'
            )

        return attrs