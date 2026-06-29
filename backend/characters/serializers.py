from rest_framework import serializers
from .models import Skill, Character, CharacterFeature, Equipment, Modifier
from django.db.models import Sum
from django.contrib.auth.models import User

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ["username", "password"]

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)
    
class SkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = "__all__"


class ModifierSerializer(serializers.ModelSerializer):
    class Meta:
        model = Modifier
        fields = "__all__"

class CharacterFeatureSerializer(serializers.ModelSerializer):
    modifiers = ModifierSerializer(many=True, read_only=True)

    class Meta:
        model = CharacterFeature
        fields = "__all__"

class EquipmentSerializer(serializers.ModelSerializer):
    modifiers = ModifierSerializer(many=True, read_only=True)

    class Meta:
        model = Equipment
        fields = "__all__"

class CharacterSerializer(serializers.ModelSerializer):
    features = CharacterFeatureSerializer(many=True, read_only=True)
    equipment = EquipmentSerializer(many=True, read_only=True)

    proficiency_bonus = serializers.SerializerMethodField()
    str_modifier = serializers.SerializerMethodField()
    dex_modifier = serializers.SerializerMethodField()
    con_modifier = serializers.SerializerMethodField()
    int_modifier = serializers.SerializerMethodField()
    wis_modifier = serializers.SerializerMethodField()
    cha_modifier = serializers.SerializerMethodField()

    def get_proficiency_bonus(self, obj):
        return (obj.level - 1) // 4 + 2

    def get_str_modifier(self, obj): return (self.get_strength(obj) - 10) // 2
    def get_dex_modifier(self, obj): return (self.get_dexterity(obj) - 10) // 2
    def get_con_modifier(self, obj): return (self.get_constitution(obj) - 10) // 2
    def get_int_modifier(self, obj): return (self.get_intelligence(obj) - 10) // 2
    def get_wis_modifier(self, obj): return (self.get_wisdom(obj) - 10) // 2
    def get_cha_modifier(self, obj): return (self.get_charisma(obj) - 10) // 2


    # Saving throws
    initiative = serializers.SerializerMethodField()
    str_save = serializers.SerializerMethodField()
    dex_save = serializers.SerializerMethodField()
    con_save = serializers.SerializerMethodField()
    int_save = serializers.SerializerMethodField()
    wis_save = serializers.SerializerMethodField()
    cha_save = serializers.SerializerMethodField()
    
    # Skills
    athletics = serializers.SerializerMethodField()
    acrobatics = serializers.SerializerMethodField()
    sleight_of_hand = serializers.SerializerMethodField()
    stealth = serializers.SerializerMethodField()
    arcana = serializers.SerializerMethodField()
    history = serializers.SerializerMethodField()
    investigation = serializers.SerializerMethodField()
    nature = serializers.SerializerMethodField()
    religion = serializers.SerializerMethodField()
    animal_handling = serializers.SerializerMethodField()
    insight = serializers.SerializerMethodField()
    medicine = serializers.SerializerMethodField()
    perception = serializers.SerializerMethodField()
    survival = serializers.SerializerMethodField()
    deception = serializers.SerializerMethodField()
    intimidation = serializers.SerializerMethodField()
    performance = serializers.SerializerMethodField()
    persuasion = serializers.SerializerMethodField()
    passive_perception = serializers.SerializerMethodField()

    # function to calculate proficiency bonuses
    def _skill(self, obj, ability, skill_name):
        mod = getattr(self, f"get_{ability}_modifier")(obj)
        proficient = obj.features.filter(
            modifiers__skill__name__iexact=skill_name,
            modifiers__mod_type__in=["proficiency", "expertise"]
        ).exists()
        expertise = obj.features.filter(
            modifiers__skill__name__iexact=skill_name,
            modifiers__mod_type="expertise"
        ).exists()
        pb = self.get_proficiency_bonus(obj)
        prof_bonus = (pb * 2) if expertise else (pb if proficient else 0)
        flat = Modifier.objects.filter(
            feature__character=obj,
            skill__name__iexact=skill_name,
            mod_type="bonus"
        ).aggregate(total=Sum("value"))["total"] or 0
        return mod + prof_bonus + flat

    
    # function to calculate skill bonuses
    def get_athletics(self, obj): return self._skill(obj, "str", "Athletics")
    def get_acrobatics(self, obj): return self._skill(obj, "dex", "Acrobatics")
    def get_sleight_of_hand(self, obj): return self._skill(obj, "dex", "Sleight of Hand")
    def get_stealth(self, obj): return self._skill(obj, "dex", "Stealth")
    def get_arcana(self, obj): return self._skill(obj, "int", "Arcana")
    def get_history(self, obj): return self._skill(obj, "int", "History")
    def get_investigation(self, obj): return self._skill(obj, "int", "Investigation")
    def get_nature(self, obj): return self._skill(obj, "int", "Nature")
    def get_religion(self, obj): return self._skill(obj, "int", "Religion")
    def get_animal_handling(self, obj): return self._skill(obj, "wis", "Animal Handling")
    def get_insight(self, obj): return self._skill(obj, "wis", "Insight")
    def get_medicine(self, obj): return self._skill(obj, "wis", "Medicine")
    def get_perception(self, obj): return self._skill(obj, "wis", "Perception")
    def get_survival(self, obj): return self._skill(obj, "wis", "Survival")
    def get_deception(self, obj): return self._skill(obj, "cha", "Deception")
    def get_intimidation(self, obj): return self._skill(obj, "cha", "Intimidation")
    def get_performance(self, obj): return self._skill(obj, "cha", "Performance")
    def get_persuasion(self, obj): return self._skill(obj, "cha", "Persuasion")
    def get_passive_perception(self, obj): return 10 + self.get_perception(obj)

    def get_initiative(self, obj):
        return self.get_dex_modifier(obj)

    def get_str_save(self, obj):
        return self.get_str_modifier(obj) + (self.get_proficiency_bonus(obj) if obj.str_save_proficient else 0)

    def get_dex_save(self, obj):
        return self.get_dex_modifier(obj) + (self.get_proficiency_bonus(obj) if obj.dex_save_proficient else 0)

    def get_con_save(self, obj):
        return self.get_con_modifier(obj) + (self.get_proficiency_bonus(obj) if obj.con_save_proficient else 0)

    def get_int_save(self, obj):
        return self.get_int_modifier(obj) + (self.get_proficiency_bonus(obj) if obj.int_save_proficient else 0)

    def get_wis_save(self, obj):
        return self.get_wis_modifier(obj) + (self.get_proficiency_bonus(obj) if obj.wis_save_proficient else 0)

    def get_cha_save(self, obj):
        return self.get_cha_modifier(obj) + (self.get_proficiency_bonus(obj) if obj.cha_save_proficient else 0)
    
    # Override stats due to bonuses
    def _stat_bonus(self, obj, target):
        total = 0
        for mod in obj.features.prefetch_related("modifiers") \
                               .values_list("modifiers__value", "modifiers__target", "modifiers__mod_type"):
            value, mod_target, mod_type = mod
            if mod_target == target and mod_type == "bonus" and value is not None:
                total += value
        return total
    
    armor_class = serializers.SerializerMethodField()
    speed = serializers.SerializerMethodField()
    strength = serializers.SerializerMethodField()
    dexterity = serializers.SerializerMethodField()
    constitution = serializers.SerializerMethodField()
    intelligence = serializers.SerializerMethodField()
    wisdom = serializers.SerializerMethodField()
    charisma = serializers.SerializerMethodField()

    def get_armor_class(self, obj): return obj.armor_class + self._stat_bonus(obj, "armor_class")
    def get_speed(self, obj): return obj.speed + self._stat_bonus(obj, "speed")
    def get_strength(self, obj): return obj.strength + self._stat_bonus(obj, "strength")
    def get_dexterity(self, obj): return obj.dexterity + self._stat_bonus(obj, "dexterity")
    def get_constitution(self, obj): return obj.constitution + self._stat_bonus(obj, "constitution")
    def get_intelligence(self, obj): return obj.intelligence + self._stat_bonus(obj, "intelligence")
    def get_wisdom(self, obj): return obj.wisdom + self._stat_bonus(obj, "wisdom")
    def get_charisma(self, obj): return obj.charisma + self._stat_bonus(obj, "charisma")
    
    class Meta:
        model = Character
        fields = "__all__"
        read_only_fields = ["owner"]