from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import TodoViewSet, EventViewSet

router = DefaultRouter()
router.register(r'todos', TodoViewSet, basename='todo')
router.register(r'events', EventViewSet, basename='event')

urlpatterns = [
    path('', include(router.urls)),
]

