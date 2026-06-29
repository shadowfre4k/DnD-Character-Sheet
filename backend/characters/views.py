from rest_framework import viewsets, permissions
from django.db.models import Q
from .models import Skill, Character, CharacterFeature, Equipment, Modifier
from rest_framework import generics
from .serializers import (
    SkillSerializer, CharacterSerializer,
    CharacterFeatureSerializer, EquipmentSerializer, ModifierSerializer,RegisterSerializer 
)

# Create your views here.
class SkillViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Skill.objects.all()
    serializer_class = SkillSerializer
    permission_classes = [permissions.AllowAny]

class CharacterViewSet(viewsets.ModelViewSet):
    serializer_class = CharacterSerializer

    def get_queryset(self):
        return Character.objects.filter(owner=self.request.user)

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

class CharacterFeatureViewSet(viewsets.ModelViewSet):
    serializer_class = CharacterFeatureSerializer

    def get_queryset(self):
        return CharacterFeature.objects.filter(character__owner=self.request.user)
    
class EquipmentViewSet(viewsets.ModelViewSet):
    serializer_class = EquipmentSerializer

    def get_queryset(self):
        return Equipment.objects.filter(character__owner=self.request.user)
    
class ModifierViewSet(viewsets.ModelViewSet):
    serializer_class = ModifierSerializer

    def get_queryset(self):
        return Modifier.objects.filter(
            Q(feature__character__owner=self.request.user) |
            Q(equipment__character__owner=self.request.user)
        )
class RegisterView(generics.CreateAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = RegisterSerializer
