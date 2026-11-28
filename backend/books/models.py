
from django.db import models
from authors.models import Author
from categories.models import Category


class Book(models.Model):

    title = models.CharField(
        max_length=255
    )

    isbn = models.CharField(
        max_length=20,
        unique=True
    )

    authors = models.ManyToManyField(
        Author,
        related_name='books'
    )

    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name='books'
    )

    description = models.TextField(
        blank=True,
        null=True
    )

    publisher = models.CharField(
        max_length=255,
        blank=True
    )

    published_date = models.DateField(
        blank=True,
        null=True
    )

    price = models.DecimalField(
        max_digits=12,
        decimal_places=2
    )

    stock = models.PositiveIntegerField(
        default=0
    )

    cover_image = models.ImageField(
        upload_to='books/',
        blank=True,
        null=True
    )

    pages = models.PositiveIntegerField(
        default=0
    )

    language = models.CharField(
        max_length=50,
        default='Tiếng Việt'
    )

    is_active = models.BooleanField(
        default=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return self.title

    class Meta:
        db_table = 'books'
        ordering = ['-created_at']
        verbose_name = 'Sách'
        verbose_name_plural = 'Danh sách sách'
        indexes = [
            models.Index(fields=['title']),
            models.Index(fields=['isbn']),
            models.Index(fields=['category']),
        ]
