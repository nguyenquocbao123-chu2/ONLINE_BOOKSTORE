
from rest_framework import viewsets, filters
from accounts.permissions import IsAdminOrReadOnly
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q

from .models import Book
from .serializers import BookSerializer


class BookViewSet(viewsets.ModelViewSet):

    queryset = Book.objects.select_related(
        'category'
    ).prefetch_related('authors').all()

    serializer_class = BookSerializer

    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter
    ]

    filterset_fields = [
        'category',
        'is_active',
        'language'
    ]

    search_fields = [
        'title',
        'isbn',
        'authors__name'
    ]

    ordering_fields = [
        'title',
        'price',
        'created_at'
    ]

    ordering = ['-created_at']

    def get_queryset(self):
        queryset = super().get_queryset()

        # Khach chua dang nhap chi xem sach dang ban
        user = self.request.user

        if not user.is_authenticated or user.role == 'CUSTOMER':
            queryset = queryset.filter(is_active=True)

        # Tim chinh xac theo ISBN
        isbn = self.request.query_params.get('isbn')

        if isbn:
            queryset = queryset.filter(isbn__iexact=isbn)

        return queryset
