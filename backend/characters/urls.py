from rest_framework.routers import DefaultRouter
from .views import (
    SkillViewSet, CharacterViewSet,
    CharacterFeatureViewSet, EquipmentViewSet, ModifierViewSet,
)

# wires each viewset to an API
router = DefaultRouter()
router.register("skills", SkillViewSet, basename="skill")
router.register("characters", CharacterViewSet, basename="character")
router.register("features", CharacterFeatureViewSet, basename="feature")
router.register("equipment", EquipmentViewSet, basename="equipment")
router.register("modifiers", ModifierViewSet, basename="modifier")

urlpatterns = router.urls