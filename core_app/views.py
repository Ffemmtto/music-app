from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth import login, logout
from django.contrib.auth.forms import UserCreationForm, AuthenticationForm
from django.contrib.auth.decorators import login_required
from django.db.models import Q
from django.http import JsonResponse
from .models import Artist, Profile, Track

# --- СТАРЫЕ ФУНКЦИИ ---

def pricing(request):
    if request.user.is_authenticated:
        return redirect('index')
    return render(request, 'core_app/pricing.html')

@login_required(login_url='pricing')
def index(request):
    artists = Artist.objects.prefetch_related('tracks').all()
    return render(request, 'core_app/index.html', {'artists': artists})

def register_view(request):
    selected_plan = request.GET.get('plan', 'monthly')
    if request.method == 'POST':
        form = UserCreationForm(request.POST)
        if form.is_valid():
            user = form.save()
            plan_choice = request.POST.get('plan_field', 'monthly')
            Profile.objects.create(user=user, plan=plan_choice)
            login(request, user)
            return redirect('index')
    else:
        form = UserCreationForm()
    return render(request, 'core_app/register.html', {'form': form, 'plan': selected_plan})

def login_view(request):
    if request.method == 'POST':
        form = AuthenticationForm(data=request.POST)
        if form.is_valid():
            user = form.get_user()
            login(request, user)
            return redirect('index')
    else:
        form = AuthenticationForm()
    return render(request, 'core_app/login.html', {'form': form})

def logout_view(request):
    logout(request)
    return redirect('pricing')

# --- НОВЫЕ ФУНКЦИИ (ПОИСК И ЛАЙКИ) ---

@login_required(login_url='pricing')
def find_view(request):
    query = request.GET.get('q', '')
    results = []
    if query:
        # Ищем по названию трека ИЛИ имени артиста ИЛИ алиасам
        results = Track.objects.filter(
            Q(title__icontains=query) | 
            Q(artist__name__icontains=query) |
            Q(artist__search_aliases__icontains=query)
        ).distinct()
    return render(request, 'core_app/find.html', {'results': results, 'query': query})

@login_required(login_url='pricing')
def favs_view(request):
    # Показываем только лайкнутые треки пользователя
    tracks = request.user.favorite_tracks.all()
    return render(request, 'core_app/favs.html', {'tracks': tracks})

@login_required(login_url='pricing')
def toggle_favorite(request, track_id):
    track = get_object_or_404(Track, id=track_id)
    if request.user in track.favorites.all():
        track.favorites.remove(request.user)
        liked = False
    else:
        track.favorites.add(request.user)
        liked = True
    return JsonResponse({'liked': liked})