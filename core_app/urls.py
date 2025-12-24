from django.urls import path
from . import views

urlpatterns = [
    path('', views.index, name='index'),
    path('pricing/', views.pricing, name='pricing'),
    path('register/', views.register_view, name='register'),
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),
    
    # Новые маршруты
    path('find/', views.find_view, name='find'),
    path('favs/', views.favs_view, name='favs'),
    path('toggle-favorite/<int:track_id>/', views.toggle_favorite, name='toggle_favorite'),
]