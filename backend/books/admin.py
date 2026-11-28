from django.contrib import admin
from .models import Book


@admin.register(Book)
class BookAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'title',
        'isbn',
        'category',
        'price',
        'stock',
        'is_active'
    )

    search_fields = (
        'title',
        'isbn',
        'authors__name'
    )

    list_filter = (
        'category',
        'is_active',
        'language'
    )

    filter_horizontal = ('authors',)

    list_per_page = 20