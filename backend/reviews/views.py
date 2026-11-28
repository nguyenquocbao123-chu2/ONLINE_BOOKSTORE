
from django.db import IntegrityError, transaction
from django.db.models import Avg, Count
from django.shortcuts import get_object_or_404

from rest_framework import generics, permissions, serializers
from rest_framework.views import APIView
from rest_framework.response import Response

from books.models import Book
from orders.models import OrderItem

from .models import Review
from .serializers import ReviewSerializer


# =========================
# 1. DANH SÁCH VÀ TẠO ĐÁNH GIÁ
# =========================

class ReviewListCreateView(generics.ListCreateAPIView):

    serializer_class = ReviewSerializer

    def get_queryset(self):

        queryset = Review.objects.select_related(
            'user',
            'book'
        ).filter(
            book__is_active=True
        )

        book_id = self.request.query_params.get('book')

        if book_id is not None:
            try:
                book_id = int(book_id)

                if book_id < 1:
                    raise ValueError

            except (TypeError, ValueError):
                raise serializers.ValidationError({
                    'book': 'Mã sách không hợp lệ.'
                })

            queryset = queryset.filter(
                book_id=book_id
            )

        return queryset.order_by(
            '-created_at',
            '-id'
        )

    def get_permissions(self):

        if self.request.method == 'POST':
            return [permissions.IsAuthenticated()]

        return [permissions.AllowAny()]

    def perform_create(self, serializer):

        try:
            with transaction.atomic():
                serializer.save(
                    user=self.request.user
                )

        except IntegrityError:
            raise serializers.ValidationError({
                'detail': 'Không thể tạo đánh giá hoặc đánh giá đã tồn tại.'
            })


# =========================
# 2. CHỈNH SỬA VÀ XÓA ĐÁNH GIÁ
# =========================

class ReviewDetailView(
    generics.RetrieveUpdateDestroyAPIView
):

    serializer_class = ReviewSerializer

    permission_classes = [
        permissions.IsAuthenticated
    ]

    http_method_names = [
        'get',
        'patch',
        'delete',
        'head',
        'options'
    ]

    def get_queryset(self):

        # Người dùng chỉ được quản lý
        # đánh giá của chính mình
        return Review.objects.filter(
            user=self.request.user
        ).select_related(
            'user',
            'book'
        )


# =========================
# 3. THỐNG KÊ ĐÁNH GIÁ
# =========================

class ReviewSummaryView(APIView):

    permission_classes = [
        permissions.AllowAny
    ]

    def get(self, request, book_id):

        book = get_object_or_404(
            Book,
            id=book_id,
            is_active=True
        )

        reviews = Review.objects.filter(
            book=book
        )

        summary = reviews.aggregate(
            average_rating=Avg('rating'),
            total_reviews=Count('id')
        )

        distribution = {
            str(i): 0
            for i in range(1, 6)
        }

        rating_counts = reviews.values(
            'rating'
        ).annotate(
            total=Count('id')
        )

        for item in rating_counts:

            distribution[
                str(item['rating'])
            ] = item['total']

        return Response({
            'book_id': book.id,

            'average_rating': round(
                summary['average_rating'] or 0,
                1
            ),

            'total_reviews': summary['total_reviews'],

            'distribution': distribution
        })


# =========================
# 4. KIỂM TRA QUYỀN ĐÁNH GIÁ
# =========================

class ReviewEligibilityView(APIView):

    permission_classes = [
        permissions.IsAuthenticated
    ]

    def get(self, request, book_id):

        book = get_object_or_404(
            Book,
            id=book_id,
            is_active=True
        )

        purchased = OrderItem.objects.filter(
            order__user=request.user,
            order__status='COMPLETED',
            book=book
        ).exists()

        existing_review = Review.objects.filter(
            user=request.user,
            book=book
        ).first()

        can_review = (
            purchased and existing_review is None
        )

        return Response({

            'purchased': purchased,

            'can_review': can_review,

            'already_reviewed': (
                existing_review is not None
            ),

            'review_id': (
                existing_review.id
                if existing_review else None
            ),

            'my_review': (
                ReviewSerializer(
                    existing_review,
                    context={'request': request}
                ).data
                if existing_review else None
            )

        })
