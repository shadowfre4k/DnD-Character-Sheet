from django.core.management.base import BaseCommand
from characters.models import Skill

SKILLS = [
    ("Athletics", "STR"),
    ("Acrobatics", "DEX"),
    ("Sleight of Hand", "DEX"),
    ("Stealth", "DEX"),
    ("Arcana", "INT"),
    ("History", "INT"),
    ("Investigation", "INT"),
    ("Nature", "INT"),
    ("Religion", "INT"),
    ("Animal Handling", "WIS"),
    ("Insight", "WIS"),
    ("Medicine", "WIS"),
    ("Perception", "WIS"),
    ("Survival", "WIS"),
    ("Deception", "CHA"),
    ("Intimidation", "CHA"),
    ("Performance", "CHA"),
    ("Persuasion", "CHA"),
]

class Command(BaseCommand):
    help = "Seed the Skill table with the 18 standard DnD skills"

    def handle(self, *args, **kwargs):
        created = 0
        for name, ability in SKILLS:
            _, was_created = Skill.objects.get_or_create(name=name, defaults={"ability_modifier": ability})
            if was_created:
                created += 1
        self.stdout.write(f"Done — {created} skills created, {len(SKILLS) - created} already existed.")