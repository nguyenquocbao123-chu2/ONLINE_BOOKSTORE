from django.urls import path
from .views import (
    CreateOrderView,
    MyOrdersView,
    UpdateOrderStatusView,
    AllOrdersView
)

urlpatterns = [
    path('create/', CreateOrderView.as_view(), name='create-order'),
    path('my-orders/', MyOrdersView.as_view(), name='my-orders'),
    path('manage/', AllOrdersView.as_view(), name='manage-orders'),
    path(
        '<int:order_id>/status/',
        UpdateOrderStatusView.as_view(),
        name='update-order-status'
    ),
]