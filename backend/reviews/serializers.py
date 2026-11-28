
from rest_framework import serializers

from .models import Review
from orders.models import OrderItem


class ReviewSerializer(serializers.ModelSerializer):

    username = serializers.CharField(
        source='user.username',
        read_only=True
    )

    book_title = serializers.CharField(
        source='book.title',
        read_only=True
    )

    rating = serializers.IntegerField(
        min_value=1,
        max_value=5
    )

    comment = serializers.CharField(
        required=False,
        allow_blank=True,
        allow_null=True,
        max_length=2000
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
            'created_at',
            'updated_at'
        ]

        read_only_fields = [
            'id',
            'user',
            'username',
            'book_title',
            'created_at',
            'updated_at'
        ]

    def validate(self, attrs):

        user = self.context['request'].user

        # Khi chỉnh sửa đánh giá
        if self.instance is not None:

            if (
                'book' in attrs and
                attrs['book'] != self.instance.book
            ):
                raise serializers.ValidationError({
                    'book': 'Không thể thay đổi sách được đánh giá.'
                })

            return attrs

        # Khi tạo đánh giá mới
        book = attrs['book']

        if not book.is_active:
            raise serializers.ValidationError({
                'book': 'Sách đã ngừng kinh doanh.'
            })

        # Kiểm tra đơn hàng đã hoàn thành
        purchased = OrderItem.objects.filter(
            order__user=user,
            order__status='COMPLETED',
            book=book
        ).exists()

        if not purchased:
            raise serializers.ValidationError({
                'detail': (
                    'Bạn cần mua và nhận sách thành công '
                    'trước khi đánh giá.'
                )
            })

        # Kiểm tra đánh giá trùng
        already_reviewed = Review.objects.filter(
            user=user,
            book=book
        ).exists()

        if already_reviewed:
            raise serializers.ValidationError({
                'detail': 'Bạn đã đánh giá sách này rồi.'
            })

        return attrs
