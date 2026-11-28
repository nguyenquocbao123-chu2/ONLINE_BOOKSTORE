
from django.db.models.deletion import ProtectedError

from rest_framework import viewsets, filters, status
from rest_framework.response import Response

from accounts.permissions import IsCatalogManagerOrReadOnly

from .models import Category
from .serializers import CategorySerializer


class CategoryViewSet(viewsets.ModelViewSet):

    queryset = Category.objects.all().order_by(
        'name', 'id'
    )

    serializer_class = CategorySerializer

    permission_classes = [
        IsCatalogManagerOrReadOnly
    ]

    filter_backends = [
        filters.SearchFilter,
        filters.OrderingFilter
    ]

    search_fields = [
        'name'
    ]

    ordering_fields = [
        'name',
        'created_at'
    ]

    def destroy(self, request, *args, **kwargs):

        category = self.get_object()

        if category.books.exists():

            return Response(
                {
                    'error': (
                        'Không thể xóa thể loại '
                        'đang chứa sách.'
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:

            self.perform_destroy(category)

        except ProtectedError:

            return Response(
                {
                    'error': (
                        'Thể loại đang có '
                        'dữ liệu liên quan.'
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        return Response(
            status=status.HTTP_204_NO_CONTENT
        )
