from django.db import models
from orders.models import Order


class Payment(models.Model):
    METHOD_CHOICES = [
        ('COD', 'Thanh toán khi nhận hàng'),
        ('BANK', 'Chuyển khoản ngân hàng'),
        ('ONLINE', 'Thanh toán trực tuyến'),
    ]

    STATUS_CHOICES = [
        ('PENDING', 'Chờ thanh toán'),
        ('SUCCESS', 'Thành công'),
        ('FAILED', 'Thất bại'),
        ('REFUNDED', 'Đã hoàn tiền'),
    ]

    order = models.OneToOneField(
        Order,
        on_delete=models.CASCADE,
        related_name='payment'
    )

    method = models.CharField(
        max_length=20,
        choices=METHOD_CHOICES,
        default='COD'
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='PENDING'
    )

    amount = models.DecimalField(
        max_digits=12,
        decimal_places=2
    )

    transaction_ref = models.CharField(
        max_length=100,
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(auto_now_add=True)
    paid_at = models.DateTimeField(blank=True, null=True)

    def __str__(self):
        return f"Thanh toán đơn #{self.order.id}"

    class Meta:
        db_table = 'payments'
        verbose_name = 'Thanh toán'
        verbose_name_plural = 'Danh sách thanh toán'