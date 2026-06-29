# DnD Character Creator — Project Summary

## Tech Stack
- **Frontend:** React (create-react-app)
- **Backend:** Python 3.12 + Django 6 + Django REST Framework
- **Database:** PostgreSQL 16
- **Environment:** Docker + Docker Compose

---

## Project Structure
```
dnd-character-sheet/
├── docker-compose.yml
├── backend/
│   ├── core/              # Django project settings
│   ├── characters/        # Django app (models, views, migrations)
│   ├── manage.py
│   ├── Dockerfile
│   └── requirements.txt
└── frontend/
    ├── src/
    ├── public/
    ├── package.json
    └── Dockerfile
```

---

## Files Created

### `backend/requirements.txt`
```
django
djangorestframework
psycopg2-binary
djangorestframework-simplejwt
```
> Django is unpinned — always installs latest stable.

### `backend/Dockerfile`
```dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 8000
CMD ["python", "manage.py", "runserver", "0.0.0.0:8000"]
```

### `frontend/Dockerfile`
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json .
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

### `docker-compose.yml`
```yaml
services:
  db:
    image: postgres:16
    environment:
      POSTGRES_DB: dnd_db
      POSTGRES_USER: dnd_user
      POSTGRES_PASSWORD: dnd_password
    ports:
      - "5432:5432"

  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      DB_NAME: dnd_db
      DB_USER: dnd_user
      DB_PASSWORD: dnd_password
      DB_HOST: db
      DB_PORT: 5432
    depends_on:
      - db

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    depends_on:
      - backend
```

---

## Django Setup

### `backend/core/settings.py` — Database config
Replace the default SQLite block with:
```python
import os

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': os.environ.get('DB_NAME'),
        'USER': os.environ.get('DB_USER'),
        'PASSWORD': os.environ.get('DB_PASSWORD'),
        'HOST': os.environ.get('DB_HOST'),
        'PORT': os.environ.get('DB_PORT'),
    }
}
```

### `backend/core/settings.py` — Installed apps
```python
INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'rest_framework',
    'rest_framework_simplejwt',
    'characters',
]
```

---

## Useful Docker Commands
```bash
# Build backend image fresh
docker compose build --no-cache backend

# Run a one-off command inside the backend container
docker compose run --rm -v "${PWD}/backend:/app" backend <command>

# Run migrations
docker compose run --rm -v "${PWD}/backend:/app" backend python manage.py migrate

# Create a new Django app
docker compose run --rm -v "${PWD}/backend:/app" backend python manage.py startapp <appname>

# Start all services
docker compose up

# Stop all services
docker compose down
```

---

## Design Document

### Character Fields

#### Core Identity
| Field | Type | Notes |
|---|---|---|
| name | CharField(100) | Character name |
| char_class | CharField(50) | Can't use `class` — reserved Python word |
| race | CharField(50) | |
| alignment | CharField(50) | e.g. Chaotic Good |
| background | CharField(100) | e.g. Soldier, Sage |
| level | PositiveIntegerField | Default 1, range 1–20 |

#### Combat Stats
| Field | Type | Notes |
|---|---|---|
| speed | PositiveIntegerField | Default 30 |
| armor_class | PositiveIntegerField | Default 10 |
| current_hp | PositiveIntegerField | Default 0 |
| max_hp | PositiveIntegerField | Default 0 |
| temp_hp | PositiveIntegerField | Default 0 |
| hit_dice_total | CharField(10) | e.g. "1d10" |
| hit_dice_used | PositiveIntegerField | Default 0 |
| death_save_successes | PositiveIntegerField | Default 0, max 3 |
| death_save_failures | PositiveIntegerField | Default 0, max 3 |

#### Ability Scores
| Field | Type | Notes |
|---|---|---|
| strength | PositiveIntegerField | Default 10 |
| dexterity | PositiveIntegerField | Default 10 |
| constitution | PositiveIntegerField | Default 10 |
| intelligence | PositiveIntegerField | Default 10 |
| wisdom | PositiveIntegerField | Default 10 |
| charisma | PositiveIntegerField | Default 10 |

#### Saving Throw Proficiencies
Stored as direct boolean fields on `Character`. Saving throw totals are derived, not stored.

| Field | Type | Notes |
|---|---|---|
| str_save_proficient | BooleanField | Default False |
| dex_save_proficient | BooleanField | Default False |
| con_save_proficient | BooleanField | Default False |
| int_save_proficient | BooleanField | Default False |
| wis_save_proficient | BooleanField | Default False |
| cha_save_proficient | BooleanField | Default False |

#### Ownership
| Field | Type | Notes |
|---|---|---|
| owner | ForeignKey(User) | Django's built-in `auth.User`; `on_delete=CASCADE` |

### Derived Values (calculated by backend, not stored)
```
Ability Modifier     = floor((score - 10) / 2)
Initiative           = DEX modifier
Proficiency Bonus    = based on level (lvl 1-4: +2, 5-8: +3, 9-12: +4, 13-16: +5, 17-20: +6)
Skill Total          = Ability modifier + Proficiency Bonus (if proficient)
Passive Perception   = 10 + Perception skill total
Save Total           = Ability modifier + Proficiency Bonus (if proficient in that save)
```
> All derived values are computed in the DRF serializer and returned in the API response. None have a database column.

### Skills (18 total)
| Skill | Ability |
|---|---|
| Athletics | STR |
| Acrobatics | DEX |
| Sleight of Hand | DEX |
| Stealth | DEX |
| Arcana | INT |
| History | INT |
| Investigation | INT |
| Nature | INT |
| Religion | INT |
| Animal Handling | WIS |
| Insight | WIS |
| Medicine | WIS |
| Perception | WIS |
| Survival | WIS |
| Deception | CHA |
| Intimidation | CHA |
| Performance | CHA |
| Persuasion | CHA |

### Django Models Overview
```
User (Django built-in auth.User)
  └── has many → Character

Character
  └── has many → CharacterFeature (feats, features, abilities)
                    └── has many → Modifier
                                    ├── target (FK → Skill, or stat name string)
                                    ├── value (integer)
                                    └── mod_type (bonus / proficiency / expertise)

Character
  └── has many → Equipment
                    ├── name, type, description, quantity, weight
                    ├── equipped (Boolean)
                    ├── requires_attunement (Boolean)
                    ├── attuned (Boolean)
                    ├── (weapon only) damage_dice, damage_type, weapon_type, properties, range
                    └── has many → Modifier
```

### Skill Model (static lookup table)
One row per skill, shared across all characters. Not per-character — just reference data.

| Field | Type | Notes |
|---|---|---|
| name | CharField(50) | e.g. "Athletics" |
| ability | CharField(3) | e.g. "STR", "DEX" — one of the 6 abbreviations |

Skill proficiency / expertise for a specific character is stored as a `Modifier` record where `target` is a FK to this `Skill` row and `mod_type` is `proficiency` or `expertise`.

### Authentication
- Using Django's built-in `auth.User` model (no custom user model needed for now)
- JWT via `djangorestframework-simplejwt`
- Each `Character` has an `owner` FK to `User`
- API endpoints enforce that users can only read/write their own characters

### Attack Roll Calculations
```
Melee:   Attack = 1d20 + STR modifier + Proficiency Bonus
Ranged:  Attack = 1d20 + DEX modifier + Proficiency Bonus
Finesse: Attack = 1d20 + higher of STR or DEX + Proficiency Bonus

Damage = [damage_dice] + ability modifier
```

### Attunement Rules
- Max 3 items attuned at a time (hard cap)
- Item modifiers only apply when: equipped = true AND (requires_attunement = false OR attuned = true)
- Backend validates and rejects a 4th attunement attempt

---

## Build Order (Progress)
1. ✅ Project folder structure
2. ✅ `requirements.txt`
3. ✅ `backend/Dockerfile`
4. ✅ `frontend/Dockerfile`
5. ✅ `docker-compose.yml`
6. ✅ Bootstrap Django project (`core/`)
7. ✅ Bootstrap React app
8. ✅ Connect Django to PostgreSQL (`settings.py`)
9. ✅ Run initial migrations
10. ✅ Create `characters` Django app
11. ✅ Build Django models (`Character`, `Skill`, `CharacterFeature`, `Equipment`, `Modifier`)
12. ✅ Run migrations for new models, build DRF API endpoints, JWT auth confirmed working
13. ✅ Build React UI + dice roller
14. ⬅️ **YOU ARE HERE** — Build feat/feature/ability entry form with modifier builder
15. Build equipment form with attack roll display and modifier builder
16. Build attunement tracker widget
