
from django.urls import path

from .views import (
    RevenueReportView,
    InventoryReportView,
    DashboardReportView
)

urlpatterns = [

    path(
        'revenue/',
        RevenueReportView.as_view(),
        name='revenue-report'
    ),

    path(
        'inventory/',
        InventoryReportView.as_view(),
        name='inventory-report'
    ),

    path(
        'dashboard/',
        DashboardReportView.as_view(),
        name='dashboard-report'
    ),

]
