
import django_filters
from .models import Book


class BookFilter(django_filters.FilterSet):

    min_price = django_filters.NumberFilter(
        field_name='price',
        lookup_expr='gte'
    )

    max_price = django_filters.NumberFilter(
        field_name='price',
        lookup_expr='lte'
    )

    author = django_filters.CharFilter(
        field_name='authors__name',
        lookup_expr='icontains',
        distinct=True
    )

    title = django_filters.CharFilter(
        field_name='title',
        lookup_expr='icontains'
    )

    isbn = django_filters.CharFilter(
        field_name='isbn',
        lookup_expr='iexact'
    )

    in_stock = django_filters.BooleanFilter(
        method='filter_in_stock'
    )

    def filter_in_stock(self, queryset, name, value):
        if value is True:
            return queryset.filter(stock__gt=0)

        if value is False:
            return queryset.filter(stock=0)

        return queryset

    class Meta:
        model = Book

        fields = [
            'category',
            'language',
            'is_active',
            'title',
            'author',
            'isbn',
            'min_price',
            'max_price',
            'in_stock'
        ]
