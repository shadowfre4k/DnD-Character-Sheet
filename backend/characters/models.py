from django.db import models
from django.contrib.auth.models import User


class Skill(models.Model):
    name = models.CharField(max_length=50)
    ability_modifier = models.CharField(max_length=3)  # "STR", "DEX", "CON", "INT", "WIS", "CHA"

    def __str__(self):
        return f"{self.name} ({self.ability_modifier})"

# Create your models here.
class Character(models.Model):
    
    owner = models.ForeignKey(User, on_delete=models.CASCADE, related_name="characters")

    # Identity
    name = models.CharField(max_length=100)
    char_class = models.CharField(max_length=50)
    race = models.CharField(max_length=100)
    alignment = models.CharField(max_length=50)
    background = models.CharField(max_length=100)
    level = models.PositiveIntegerField(default=1)

    # Combat Stats
    speed = models.PositiveIntegerField(default=30)
    armor_class = models.PositiveIntegerField(default=10)
    max_hp = models.PositiveIntegerField(default=0)
    current_hp = models.PositiveIntegerField(default=0)
    temp_hp = models.PositiveIntegerField(default=0)
    hit_dice_total = models.CharField(max_length=10, default="1d8")
    hit_dice_used = models.PositiveIntegerField(default=0)

    # Death Saves
    death_save_successes = models.PositiveIntegerField(default=0)
    death_save_failures = models.PositiveIntegerField(default=0)

    #Ability Scores
    strength = models.PositiveIntegerField(default=10)
    dexterity = models.PositiveIntegerField(default=10)
    constitution = models.PositiveIntegerField(default=10)
    intelligence = models.PositiveIntegerField(default=10)
    wisdom = models.PositiveIntegerField(default=10)
    charisma = models.PositiveIntegerField(default=10)
    
    # Saving Throw Proficiencies
    str_save_proficient = models.BooleanField(default=False)
    dex_save_proficient = models.BooleanField(default=False)
    con_save_proficient = models.BooleanField(default=False)
    int_save_proficient = models.BooleanField(default=False)
    wis_save_proficient = models.BooleanField(default=False)
    cha_save_proficient = models.BooleanField(default=False)
    
    def __str__(self):
        return f"{self.name} (Lvl {self.level} {self.char_class})"

class CharacterFeature(models.Model):
    character = models.ForeignKey(Character, on_delete=models.CASCADE, related_name="features")
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)

    def __str__(self):
        return f"{self.name} — {self.character.name}"
    
class Equipment(models.Model):
    ITEM = "item"
    WEAPON = "weapon"
    ARMOR = "armor"
    TYPE_CHOICES = [(ITEM, "Item"), (WEAPON, "Weapon"), (ARMOR, "Armor")]

    character = models.ForeignKey(Character, on_delete=models.CASCADE, related_name="equipment")
    name = models.CharField(max_length=100)
    item_type = models.CharField(max_length=10, choices=TYPE_CHOICES, default=ITEM)
    description = models.TextField(blank=True)
    quantity = models.PositiveIntegerField(default=1)
    weight = models.DecimalField(max_digits=6, decimal_places=2, default=0)
    equipped = models.BooleanField(default=False)
    requires_attunement = models.BooleanField(default=False)
    attuned = models.BooleanField(default=False)

    # Weapon-only fields
    damage_dice = models.CharField(max_length=10, blank=True)
    damage_type = models.CharField(max_length=50, blank=True)
    weapon_type = models.CharField(max_length=20, blank=True)
    properties = models.TextField(blank=True)
    range_normal = models.PositiveIntegerField(null=True, blank=True)
    range_long = models.PositiveIntegerField(null=True, blank=True)

    def __str__(self):
        return f"{self.name} ({self.character.name})"
    
class Modifier(models.Model):
    BONUS = "bonus"
    PROFICIENCY = "proficiency"
    EXPERTISE = "expertise"
    MOD_TYPE_CHOICES = [(BONUS, "Bonus"), (PROFICIENCY, "Proficiency"), (EXPERTISE, "Expertise")]

    feature = models.ForeignKey(
        CharacterFeature, on_delete=models.CASCADE, related_name="modifiers",
        null=True, blank=True,
    )
    equipment = models.ForeignKey(
        Equipment, on_delete=models.CASCADE, related_name="modifiers",
        null=True, blank=True,
    )
    skill = models.ForeignKey(
        Skill, on_delete=models.SET_NULL, null=True, blank=True,
    )
    target = models.CharField(max_length=50, blank=True)
    value = models.IntegerField(default=0)
    mod_type = models.CharField(max_length=15, choices=MOD_TYPE_CHOICES, default=BONUS)

    def __str__(self):
        target_label = str(self.skill) if self.skill else self.target
        return f"{self.mod_type} {self.value:+d} to {target_label}"
