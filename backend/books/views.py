
from rest_framework import viewsets, filters
from accounts.permissions import IsAdminOrReadOnly
from django_filters.rest_framework import DjangoFilterBackend

from .models import Book
from .serializers import BookSerializer
from .filters import BookFilter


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

    filterset_class = BookFilter

    search_fields = [
        'title',
        'isbn',
        'authors__name'
    ]

    ordering_fields = [
        'title',
        'price',
        'created_at',
        'stock'
    ]

    ordering = ['-created_at', '-id']

    def get_queryset(self):
        queryset = super().get_queryset()

        user = self.request.user

        if not user.is_authenticated:
            return queryset.filter(is_active=True)

        if user.is_superuser or user.role in ['ADMIN', 'STAFF']:
            return queryset

        return queryset.filter(is_active=True)
