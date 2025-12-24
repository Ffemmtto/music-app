from django.db import models
from django.contrib.auth.models import User

class Artist(models.Model):
    name = models.CharField(max_length=100)
    # Поле для поиска на русском (например: "Плейбой Карти")
    search_aliases = models.TextField(blank=True, help_text="Алиасы через запятую для поиска")
    image = models.ImageField(upload_to='artists/')
    bio = models.TextField(blank=True)

    def __str__(self):
        return self.name

class Track(models.Model):
    artist = models.ForeignKey(Artist, related_name='tracks', on_delete=models.CASCADE)
    title = models.CharField(max_length=100)
    cover = models.ImageField(upload_to='covers/')
    audio_file = models.FileField(upload_to='music/')
    lyrics = models.TextField(blank=True)
    duration = models.CharField(max_length=10, default="0:00")
    
    # НОВОЕ ПОЛЕ: Лайки (Многие ко многим)
    favorites = models.ManyToManyField(User, related_name='favorite_tracks', blank=True)

    def __str__(self):
        return f"{self.artist.name} - {self.title}"

class Profile(models.Model):
    PLAN_CHOICES = [
        ('monthly', 'Ежемесячно (1 790 тг)'),
        ('quarterly', '3 Месяца (4 500 тг)'),
        ('yearly', 'Ежегодно (1 124 тг/мес)'),
    ]
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    plan = models.CharField(max_length=20, choices=PLAN_CHOICES, default='monthly')

    def __str__(self):
        return f"{self.user.username} - {self.plan}"