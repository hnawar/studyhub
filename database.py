#!/usr/bin/env python3
"""
SQLite Database & Grading Engine for Malak's Year 8 Revision Hub (Coombe Girls' School).
Zero external dependencies — uses Python 3 standard library only.
"""

from __future__ import annotations

import datetime
import glob
import hashlib
import ipaddress
import json
import os
import random
import re
import secrets
import sqlite3
import unicodedata
from typing import Any, Dict, List, Optional, Tuple

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "malak_hub.db")
CURRICULUM_DIR = os.path.join(BASE_DIR, "curriculum")

GIRAFFE_ACCESSORIES = [
    # --- Neckwear (slot: "neck") ---
    {
        "id": "coombe_bow",
        "name": "Coombe Blue School Bow",
        "slot": "neck",
        "xp_required": 0,
        "icon": "🎀",
        "description": "Classic Coombe Girls' royal blue ribbon bow!",
    },
    {
        "id": "spotted_scarf",
        "name": "Cozy Savannah Scarf",
        "slot": "neck",
        "xp_required": 50,
        "icon": "🧣",
        "description": "Warm knitted striped scarf with tassels for chilly morning revision.",
    },
    {
        "id": "scholar_glasses",
        "name": "Coombe Scholar Frames",
        "slot": "eyes",
        "xp_required": 100,
        "icon": "👓",
        "description": "Smart navy tortoise-shell frames with crystal lens shine.",
    },
    {
        "id": "beret",
        "name": "Parisian Artist Beret",
        "slot": "head",
        "xp_required": 125,
        "icon": "🎨",
        "description": "Jaunty crimson French beret — magnifique for French & Art!",
    },
    {
        "id": "star_scarf",
        "name": "Galaxy Starlight Scarf",
        "slot": "neck",
        "xp_required": 175,
        "icon": "✨",
        "description": "Deep violet winter scarf woven with golden constellations.",
    },
    {
        "id": "boba_tea",
        "name": "Strawberry Matcha Boba",
        "slot": "flair",
        "xp_required": 200,
        "icon": "🧋",
        "description": "Sweet pastel bubble tea with tapioca pearls for revision fuel!",
    },
    {
        "id": "star_glasses",
        "name": "Starlight Hollywood Shades",
        "slot": "eyes",
        "xp_required": 250,
        "icon": "🤩",
        "description": "Glittering gold & magenta star-shaped frames for spotting tricky answers.",
    },
    {
        "id": "safari_hat",
        "name": "Golden Explorer Hat",
        "slot": "head",
        "xp_required": 300,
        "icon": "👒",
        "description": "Adventurer pith helmet with a Coombe royal blue ribbon band.",
    },
    {
        "id": "prefect_tie",
        "name": "CGS Royal Blue & Gold Tie",
        "slot": "neck",
        "xp_required": 325,
        "icon": "👔",
        "description": "Striped Coombe prefect tie with a gleaming gold star pin.",
    },
    {
        "id": "lab_goggles",
        "name": "Scientist Lab Goggles",
        "slot": "eyes",
        "xp_required": 375,
        "icon": "🥽",
        "description": "Translucent cyan chemistry goggles for Science practicals.",
    },
    {
        "id": "flower_crown",
        "name": "Daisy & Rose Crown",
        "slot": "head",
        "xp_required": 450,
        "icon": "🌸",
        "description": "A cheerful botanical floral wreath fit for a Year 8 star.",
    },
    {
        "id": "heart_shades",
        "name": "Sunset Heart Aviators",
        "slot": "eyes",
        "xp_required": 525,
        "icon": "💖",
        "description": "Rose-gold heart-shaped sunglasses with warm sunset gradient lenses.",
    },
    {
        "id": "olympiad_medal",
        "name": "Gold Olympiad Medal",
        "slot": "neck",
        "xp_required": 600,
        "icon": "🏅",
        "description": "Championship ribbon and gleaming gold star medal on Gigi's chest.",
    },
    {
        "id": "robin_friend",
        "name": "Bookworm Robin Pal",
        "slot": "flair",
        "xp_required": 650,
        "icon": "🐦",
        "description": "A cheerful little songbird friend perched right beside Gigi!",
    },
    {
        "id": "study_headphones",
        "name": "Lo-Fi Study Headphones",
        "slot": "head",
        "xp_required": 700,
        "icon": "🎧",
        "description": "Cushioned mint & coral wireless headphones for locked-in focus.",
    },
    {
        "id": "cyber_visor",
        "name": "Neon Coder Holo-Visor",
        "slot": "eyes",
        "xp_required": 850,
        "icon": "⚡",
        "description": "Futuristic glowing cyan & violet Computer Science visor.",
    },
    {
        "id": "magic_sparkles",
        "name": "Golden Starlight Aura",
        "slot": "flair",
        "xp_required": 950,
        "icon": "🌟",
        "description": "Twinkling four-point stars and floating hearts shimmering around Gigi.",
    },
    {
        "id": "grad_cap",
        "name": "Scholar Mortarboard",
        "slot": "head",
        "xp_required": 1000,
        "icon": "🎓",
        "description": "Top-of-the-class Year 8 academic excellence cap with gold tassel!",
    },
    {
        "id": "wizard_hat",
        "name": "Stargazer Mystic Hat",
        "slot": "head",
        "xp_required": 1250,
        "icon": "🧙‍♀️",
        "description": "Midnight-indigo pointed hat embroidered with moons and stars.",
    },
    {
        "id": "golden_crown",
        "name": "Golden Savannah Crown",
        "slot": "head",
        "xp_required": 1500,
        "icon": "👑",
        "description": "The ultimate royal jeweled crown for mastering Year 8!",
    },
]

GIRAFFE_BACKGROUNDS = [
    {
        "id": "savanna_sunrise",
        "name": "Golden Savanna Sunrise",
        "xp_required": 0,
        "icon": "🌅",
        "description": "Warm golden morning sun over acacia silhouettes and soft clouds.",
    },
    {
        "id": "coombe_library",
        "name": "Coombe Library Study Nook",
        "xp_required": 50,
        "icon": "📚",
        "description": "Cozy oak bookshelves, warm reading lamp glow, and CGS royal blue pennant.",
    },
    {
        "id": "sakura_garden",
        "name": "Cherry Blossom Garden",
        "xp_required": 150,
        "icon": "🌸",
        "description": "Pastel pink spring sky, distant mountain peak, and drifting sakura petals.",
    },
    {
        "id": "starry_galaxy",
        "name": "Midnight Starlight Galaxy",
        "xp_required": 275,
        "icon": "🌌",
        "description": "Deep indigo nebula, glowing crescent moon, ringed planet, and stars.",
    },
    {
        "id": "lofi_window",
        "name": "Cozy Lo-Fi Rain Window",
        "xp_required": 400,
        "icon": "🌧️",
        "description": "Twilight raindrop window, warm fairy lights string, and leafy houseplant.",
    },
    {
        "id": "tropical_lagoon",
        "name": "Turquoise Island Lagoon",
        "xp_required": 575,
        "icon": "🏝️",
        "description": "Sparkling turquoise waves, swaying palm fronds, and golden sunshine.",
    },
    {
        "id": "cyber_arcade",
        "name": "Neon Synthwave Horizon",
        "xp_required": 750,
        "icon": "🕹️",
        "description": "Retro-futuristic magenta sunset sun and glowing cyber grid.",
    },
    {
        "id": "crystal_cavern",
        "name": "Enchanted Amethyst Cavern",
        "xp_required": 950,
        "icon": "💎",
        "description": "Shimmering violet & teal quartz crystals with floating fireflies.",
    },
    {
        "id": "paris_twilight",
        "name": "Parisian Café Twilight",
        "xp_required": 1200,
        "icon": "🗼",
        "description": "Lavender-rose dusk sky, Eiffel Tower silhouette, and bistro lights.",
    },
    {
        "id": "royal_palace",
        "name": "Golden Trophy Hall",
        "xp_required": 1450,
        "icon": "🏛️",
        "description": "Grand marble columns, royal velvet drapes, and golden confetti.",
    },
]

ACHIEVEMENT_BADGES = [
    {
        "id": "first_quiz",
        "name": "First Steps with Gigi",
        "icon": "🦒",
        "description": "Complete your very first practice or exam quiz!",
    },
    {
        "id": "no_peek_master",
        "name": "No-Peek Genius",
        "icon": "🧠",
        "description": "Answer 5 questions right in Practice Mode without peeking at the Cheat Sheet!",
    },
    {
        "id": "perfect_score",
        "name": "100% Quiz Ace",
        "icon": "🌟",
        "description": "Score 100% on a quiz of at least 5 questions!",
    },
    {
        "id": "cheatsheet_scholar",
        "name": "Cheat Sheet Scholar",
        "icon": "📖",
        "description": "Check off 15 Key Points as Memorized in the Cheat Sheet Library!",
    },
    {
        "id": "mistake_crusher",
        "name": "Mistake Crusher",
        "icon": "💪",
        "description": "Conquer a previously missed question from your Tricky Questions bank!",
    },
    {
        "id": "polyglot_giraffe",
        "name": "Polyglot Giraffe",
        "icon": "🌍",
        "description": "Practice both French and Latin questions!",
    },
    {
        "id": "stem_star",
        "name": "STEM Explorer",
        "icon": "🔬",
        "description": "Answer questions across Maths, Science, and Computer Science!",
    },
    {
        "id": "quiz_creator",
        "name": "Quiz Architect",
        "icon": "🛠️",
        "description": "Create a custom question or save a custom quiz preset!",
    },
]


def get_connection(db_path: str = DB_PATH) -> sqlite3.Connection:
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def _hash_password(password: str, salt: str) -> str:
    return hashlib.sha256((salt + ":" + password).encode("utf-8")).hexdigest()


def init_db(db_path: str = DB_PATH, sync_json: bool = True) -> None:
    conn = get_connection(db_path)
    cur = conn.cursor()

    cur.executescript(
        """
        CREATE TABLE IF NOT EXISTS settings (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS sessions (
            token TEXT PRIMARY KEY,
            created_at TEXT NOT NULL,
            device_id TEXT NOT NULL DEFAULT '',
            device_name TEXT NOT NULL DEFAULT '',
            ip_address TEXT NOT NULL DEFAULT '',
            ip_type TEXT NOT NULL DEFAULT '',
            user_agent TEXT NOT NULL DEFAULT ''
        );

        CREATE TABLE IF NOT EXISTS known_devices (
            device_id TEXT PRIMARY KEY,
            device_name TEXT NOT NULL,
            user_agent TEXT NOT NULL DEFAULT '',
            first_ip TEXT NOT NULL DEFAULT '',
            last_ip TEXT NOT NULL DEFAULT '',
            ip_type TEXT NOT NULL DEFAULT '',
            first_seen TEXT NOT NULL,
            last_seen TEXT NOT NULL,
            login_count INTEGER NOT NULL DEFAULT 1,
            is_trusted INTEGER NOT NULL DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS login_events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            event_type TEXT NOT NULL,
            device_id TEXT NOT NULL DEFAULT '',
            device_name TEXT NOT NULL DEFAULT '',
            ip_address TEXT NOT NULL DEFAULT '',
            ip_type TEXT NOT NULL DEFAULT '',
            user_agent TEXT NOT NULL DEFAULT '',
            is_new_device INTEGER NOT NULL DEFAULT 0,
            is_new_ip INTEGER NOT NULL DEFAULT 0,
            alert_needed INTEGER NOT NULL DEFAULT 0,
            alert_reason TEXT NOT NULL DEFAULT '',
            acknowledged INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS subjects (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            icon TEXT NOT NULL,
            color TEXT NOT NULL,
            description TEXT NOT NULL,
            display_order INTEGER NOT NULL DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS topics (
            id TEXT PRIMARY KEY,
            subject_id TEXT NOT NULL,
            name TEXT NOT NULL,
            summary TEXT NOT NULL,
            key_points_json TEXT NOT NULL DEFAULT '[]',
            reference_table_json TEXT NOT NULL DEFAULT '[]',
            exam_tip TEXT NOT NULL DEFAULT '',
            custom_points_json TEXT NOT NULL DEFAULT '[]',
            is_starred INTEGER NOT NULL DEFAULT 0,
            display_order INTEGER NOT NULL DEFAULT 0,
            FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS memorized_points (
            topic_id TEXT NOT NULL,
            point_key TEXT NOT NULL,
            memorized_at TEXT NOT NULL,
            PRIMARY KEY (topic_id, point_key),
            FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS questions (
            id TEXT PRIMARY KEY,
            subject_id TEXT NOT NULL,
            topic_id TEXT NOT NULL,
            type TEXT NOT NULL CHECK (type IN ('mcq', 'non_mcq')),
            difficulty TEXT NOT NULL DEFAULT 'core' CHECK (difficulty IN ('foundation', 'core', 'challenge')),
            prompt TEXT NOT NULL,
            options_json TEXT NOT NULL DEFAULT '[]',
            answer TEXT NOT NULL,
            accepted_answers_json TEXT NOT NULL DEFAULT '[]',
            required_keywords_json TEXT NOT NULL DEFAULT '[]',
            key_point TEXT NOT NULL,
            explanation TEXT NOT NULL,
            is_custom INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
            FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS saved_quizzes (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            description TEXT NOT NULL DEFAULT '',
            config_json TEXT NOT NULL,
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS quiz_attempts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            mode TEXT NOT NULL,
            score INTEGER NOT NULL,
            total INTEGER NOT NULL,
            percentage REAL NOT NULL,
            xp_earned INTEGER NOT NULL,
            duration_seconds INTEGER NOT NULL DEFAULT 0,
            details_json TEXT NOT NULL DEFAULT '[]',
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS question_history (
            question_id TEXT PRIMARY KEY,
            attempts INTEGER NOT NULL DEFAULT 0,
            correct INTEGER NOT NULL DEFAULT 0,
            last_correct INTEGER NOT NULL DEFAULT 0,
            last_user_answer TEXT NOT NULL DEFAULT '',
            in_mistake_bank INTEGER NOT NULL DEFAULT 0,
            no_peek_correct INTEGER NOT NULL DEFAULT 0,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
        );
        """
    )

    # Ensure existing `sessions` table has the new device/IP tracking columns (non-destructive migration)
    existing_session_cols = {
        r["name"] for r in cur.execute("PRAGMA table_info(sessions)").fetchall()
    }
    for col_name in ("device_id", "device_name", "ip_address", "ip_type", "user_agent"):
        if col_name not in existing_session_cols:
            cur.execute(
                f"ALTER TABLE sessions ADD COLUMN {col_name} TEXT NOT NULL DEFAULT ''"
            )

    # Default password setup (generic fallback "changeme" or HUB_DEFAULT_PASSWORD env var)
    row = cur.execute("SELECT value FROM settings WHERE key = 'auth'").fetchone()
    if not row:
        default_pw = os.environ.get("HUB_DEFAULT_PASSWORD", "changeme")
        salt = secrets.token_hex(16)
        pw_hash = _hash_password(default_pw, salt)
        cur.execute(
            "INSERT INTO settings (key, value) VALUES ('auth', ?)",
            (json.dumps({"salt": salt, "password_hash": pw_hash, "hint": "Changeable inside Settings"}),),
        )

    # Default profile for Malak
    prof = cur.execute("SELECT value FROM settings WHERE key = 'profile'").fetchone()
    if not prof:
        default_profile = {
            "student_name": "Malak",
            "year_group": "Year 8",
            "school": "Coombe Girls' School",
            "giraffe_name": "Gigi",
            "equipped_accessory": "coombe_bow",
            "xp": 0,
            "streak_days": 1,
            "last_study_date": datetime.date.today().isoformat(),
            "study_dates": [datetime.date.today().isoformat()],
            "unlocked_badges": [],
            "no_peek_total": 0,
            "mistakes_crushed": 0,
        }
        cur.execute(
            "INSERT INTO settings (key, value) VALUES ('profile', ?)",
            (json.dumps(default_profile),),
        )

    conn.commit()
    conn.close()

    if sync_json and os.path.isdir(CURRICULUM_DIR):
        sync_curriculum_from_json(CURRICULUM_DIR, db_path=db_path)


def sync_curriculum_from_json(curriculum_dir: str = CURRICULUM_DIR, db_path: str = DB_PATH) -> Dict[str, int]:
    """
    Non-destructively syncs all curriculum/*.json files into SQLite.
    Upserts subjects, topics (Cheat Sheets), and built-in questions while preserving
    Malak's progress, custom questions, custom cheat-sheet notes, and starred topics.
    """
    conn = get_connection(db_path)
    cur = conn.cursor()

    json_files = sorted(glob.glob(os.path.join(curriculum_dir, "*.json")))
    counts = {"subjects": 0, "topics": 0, "questions": 0}

    for path in json_files:
        with open(path, "r", encoding="utf-8") as f:
            data = json.load(f)

        subject = data["subject"]
        subject_id = subject["id"]
        cur.execute(
            """
            INSERT INTO subjects (id, name, icon, color, description, display_order)
            VALUES (?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                name = excluded.name,
                icon = excluded.icon,
                color = excluded.color,
                description = excluded.description,
                display_order = excluded.display_order
            """,
            (
                subject_id,
                subject["name"],
                subject.get("icon", "📚"),
                subject.get("color", "#1d4ed8"),
                subject.get("description", ""),
                subject.get("display_order", 0),
            ),
        )
        counts["subjects"] += 1

        for idx, topic in enumerate(data.get("topics", [])):
            topic_id = topic["id"]
            cur.execute(
                """
                INSERT INTO topics (
                    id, subject_id, name, summary,
                    key_points_json, reference_table_json, exam_tip, display_order
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(id) DO UPDATE SET
                    subject_id = excluded.subject_id,
                    name = excluded.name,
                    summary = excluded.summary,
                    key_points_json = excluded.key_points_json,
                    reference_table_json = excluded.reference_table_json,
                    exam_tip = excluded.exam_tip,
                    display_order = excluded.display_order
                """,
                (
                    topic_id,
                    subject_id,
                    topic["name"],
                    topic.get("summary", ""),
                    json.dumps(topic.get("key_points", []), ensure_ascii=False),
                    json.dumps(topic.get("reference_table", []), ensure_ascii=False),
                    topic.get("exam_tip", ""),
                    topic.get("display_order", idx + 1),
                ),
            )
            counts["topics"] += 1

        for q in data.get("questions", []):
            q_id = q["id"]
            accepted_answers = q.get("accepted_answers", q.get("accepted_keywords", []))
            required_keywords = q.get("required_keywords", [])
            cur.execute(
                """
                INSERT INTO questions (
                    id, subject_id, topic_id, type, difficulty,
                    prompt, options_json, answer,
                    accepted_answers_json, required_keywords_json,
                    key_point, explanation, is_custom
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
                ON CONFLICT(id) DO UPDATE SET
                    subject_id = excluded.subject_id,
                    topic_id = excluded.topic_id,
                    type = excluded.type,
                    difficulty = excluded.difficulty,
                    prompt = excluded.prompt,
                    options_json = excluded.options_json,
                    answer = excluded.answer,
                    accepted_answers_json = excluded.accepted_answers_json,
                    required_keywords_json = excluded.required_keywords_json,
                    key_point = excluded.key_point,
                    explanation = excluded.explanation
                """,
                (
                    q_id,
                    subject_id,
                    q["topic_id"],
                    q["type"],
                    q.get("difficulty", "core"),
                    q["prompt"],
                    json.dumps(q.get("options", []), ensure_ascii=False),
                    str(q["answer"]),
                    json.dumps(accepted_answers, ensure_ascii=False),
                    json.dumps(required_keywords, ensure_ascii=False),
                    q["key_point"],
                    q["explanation"],
                ),
            )
            counts["questions"] += 1

    conn.commit()
    conn.close()
    return counts


# ---------------------------------------------------------------------------
# Smart Normalization & Non-MCQ / MCQ Answer Grader
# ---------------------------------------------------------------------------

def _strip_accents(text: str) -> str:
    return "".join(
        c for c in unicodedata.normalize("NFD", text) if unicodedata.category(c) != "Mn"
    )


def normalize_answer_text(text: str, strip_accents_flag: bool = False) -> str:
    if text is None:
        return ""
    s = str(text).strip().lower()
    # Replace superscripts and math symbols with canonical forms
    replacements = {
        "²": "^2",
        "³": "^3",
        "×": "*",
        "÷": "/",
        "−": "-",
        "–": "-",
        "—": "-",
        "’": "'",
        "‘": "'",
        "“": '"',
        "”": '"',
    }
    for k, v in replacements.items():
        s = s.replace(k, v)
    if strip_accents_flag:
        s = _strip_accents(s)
    # Remove punctuation except math/decimal/negative signs when relevant
    s = re.sub(r"[.,!?;:()\[\]{}\"]+", " ", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s


def _extract_number(text: str) -> Optional[float]:
    s = str(text).strip().replace(",", "")
    m = re.fullmatch(r"[-+]?\d+(?:\.\d+)?", s)
    if m:
        try:
            return float(s)
        except ValueError:
            return None
    return None


def grade_answer(question: Dict[str, Any], user_answer: str) -> Dict[str, Any]:
    """
    Grades an MCQ or Non-MCQ answer.
    Returns:
      {
        "is_correct": bool,
        "match_type": "exact" | "accepted_variant" | "accent_lenient" | "numeric" | "keywords" | "incorrect",
        "feedback_note": str
      }
    """
    raw_user = (user_answer or "").strip()
    if not raw_user:
        return {
            "is_correct": False,
            "match_type": "incorrect",
            "feedback_note": "No answer was entered.",
        }

    q_type = question.get("type", "mcq")
    canonical = str(question.get("answer", "")).strip()

    if q_type == "mcq":
        is_ok = raw_user == canonical or normalize_answer_text(raw_user) == normalize_answer_text(canonical)
        return {
            "is_correct": is_ok,
            "match_type": "exact" if is_ok else "incorrect",
            "feedback_note": "Spot on!" if is_ok else f"The correct option is: {canonical}",
        }

    # Non-MCQ smart grading
    accepted_list: List[str] = []
    if isinstance(question.get("accepted_answers"), list):
        accepted_list.extend(str(x) for x in question["accepted_answers"])
    if isinstance(question.get("accepted_keywords"), list):
        accepted_list.extend(str(x) for x in question["accepted_keywords"])

    all_valid = [canonical] + accepted_list

    norm_user = normalize_answer_text(raw_user, strip_accents_flag=False)
    norm_user_no_math_spaces = norm_user.replace(" ", "")

    # 1. Direct normalized match (preserving accents)
    for candidate in all_valid:
        norm_cand = normalize_answer_text(candidate, strip_accents_flag=False)
        if norm_user == norm_cand or norm_user_no_math_spaces == norm_cand.replace(" ", ""):
            return {
                "is_correct": True,
                "match_type": "exact" if candidate == canonical else "accepted_variant",
                "feedback_note": "Correct!",
            }

    # 2. Numeric comparison (e.g. "12.0" vs "12", or "x = 12" when answer is "12")
    num_cand = _extract_number(canonical)
    num_user = _extract_number(raw_user)
    if num_cand is not None and num_user is not None and abs(num_cand - num_user) < 1e-6:
        return {
            "is_correct": True,
            "match_type": "numeric",
            "feedback_note": "Correct numerical value!",
        }

    # Also check if user wrote e.g. "x = 7" when canonical is "7"
    rhs_match = re.match(r"^[a-zA-Z]\s*=\s*([-+]?\d+(?:\.\d+)?)$", raw_user)
    if rhs_match and num_cand is not None:
        if abs(float(rhs_match.group(1)) - num_cand) < 1e-6:
            return {
                "is_correct": True,
                "match_type": "numeric",
                "feedback_note": "Correct value!",
            }

    # 3. Accent-lenient match (helpful for French/Latin if accent key wasn't used)
    norm_user_ascii = normalize_answer_text(raw_user, strip_accents_flag=True)
    for candidate in all_valid:
        norm_cand_ascii = normalize_answer_text(candidate, strip_accents_flag=True)
        if norm_user_ascii and (
            norm_user_ascii == norm_cand_ascii
            or norm_user_ascii.replace(" ", "") == norm_cand_ascii.replace(" ", "")
        ):
            return {
                "is_correct": True,
                "match_type": "accent_lenient",
                "feedback_note": f"Correct! (Tip: remember the exact spelling/accents: {canonical})",
            }

    # 4. Required keywords check for descriptive / explanation questions
    req_keywords = question.get("required_keywords", [])
    if isinstance(req_keywords, list) and len(req_keywords) > 0:
        matched_kw = [
            kw for kw in req_keywords
            if normalize_answer_text(str(kw), strip_accents_flag=True) in norm_user_ascii
        ]
        if len(matched_kw) == len(req_keywords):
            return {
                "is_correct": True,
                "match_type": "keywords",
                "feedback_note": "Great explanation — you included all the key concepts!",
            }

    return {
        "is_correct": False,
        "match_type": "incorrect",
        "feedback_note": f"Model answer: {canonical}",
    }


# ---------------------------------------------------------------------------
# Authentication, Session Management & Device/IP Security Tracking
# ---------------------------------------------------------------------------

SESSION_MAX_AGE_DAYS = 14


def classify_ip(ip_str: str) -> str:
    """Classifies an IP address as 'Home LAN' (private/loopback) or 'External IP' (outside home network)."""
    clean_ip = (ip_str or "").strip()
    if not clean_ip or clean_ip.lower() == "localhost":
        return "Home LAN"
    # Handle IPv4-mapped IPv6 addresses such as ::ffff:192.168.1.25
    if clean_ip.startswith("::ffff:"):
        clean_ip = clean_ip[7:]
    try:
        addr = ipaddress.ip_address(clean_ip)
        if addr.is_loopback or addr.is_private or addr.is_link_local:
            return "Home LAN"
        return "External IP"
    except ValueError:
        return "Unknown Network"


def parse_device_info(user_agent: str, custom_label: str = "") -> str:
    """Turns a raw User-Agent header into a friendly, human-readable device + browser summary."""
    if custom_label and custom_label.strip():
        return custom_label.strip()[:80]
    ua = (user_agent or "").strip()
    if not ua:
        return "Unknown Device / Browser"

    ua_lower = ua.lower()
    # Detect OS / Device type
    if "ipad" in ua_lower:
        device_os = "iPad (iPadOS)"
    elif "iphone" in ua_lower:
        device_os = "iPhone (iOS)"
    elif "cros" in ua_lower:
        device_os = "Chromebook (ChromeOS)"
    elif "android" in ua_lower:
        if "mobile" in ua_lower:
            device_os = "Android Phone"
        else:
            device_os = "Android Tablet"
    elif "macintosh" in ua_lower or "mac os x" in ua_lower:
        device_os = "Mac (macOS)"
    elif "windows" in ua_lower:
        device_os = "Windows PC"
    elif "linux" in ua_lower:
        device_os = "Linux PC"
    else:
        device_os = "Web Device"

    # Detect Browser
    if "edg/" in ua_lower or "edgios" in ua_lower or "edga" in ua_lower:
        browser = "Edge"
    elif "opr/" in ua_lower or "opera" in ua_lower:
        browser = "Opera"
    elif "crios" in ua_lower or ("chrome/" in ua_lower and "chromium" not in ua_lower):
        browser = "Chrome"
    elif "fxios" in ua_lower or "firefox/" in ua_lower:
        browser = "Firefox"
    elif "safari/" in ua_lower and "chrome" not in ua_lower:
        browser = "Safari"
    elif "curl/" in ua_lower or "python" in ua_lower:
        browser = "CLI / Automated Script"
    else:
        browser = "Browser"

    return f"{device_os} • {browser}"


def _derive_device_id(client_device_id: str, user_agent: str) -> str:
    cleaned = re.sub(r"[^a-zA-Z0-9_-]", "", (client_device_id or "").strip())[:64]
    if len(cleaned) >= 8:
        return cleaned
    ua_norm = (user_agent or "unknown-ua").strip()
    return "ua-" + hashlib.sha256(ua_norm.encode("utf-8")).hexdigest()[:16]


def _ensure_security_tables(conn: sqlite3.Connection) -> None:
    conn.executescript(
        """
        CREATE TABLE IF NOT EXISTS known_devices (
            device_id TEXT PRIMARY KEY,
            device_name TEXT NOT NULL,
            user_agent TEXT NOT NULL DEFAULT '',
            first_ip TEXT NOT NULL DEFAULT '',
            last_ip TEXT NOT NULL DEFAULT '',
            ip_type TEXT NOT NULL DEFAULT '',
            first_seen TEXT NOT NULL,
            last_seen TEXT NOT NULL,
            login_count INTEGER NOT NULL DEFAULT 1,
            is_trusted INTEGER NOT NULL DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS login_events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            event_type TEXT NOT NULL,
            device_id TEXT NOT NULL DEFAULT '',
            device_name TEXT NOT NULL DEFAULT '',
            ip_address TEXT NOT NULL DEFAULT '',
            ip_type TEXT NOT NULL DEFAULT '',
            user_agent TEXT NOT NULL DEFAULT '',
            is_new_device INTEGER NOT NULL DEFAULT 0,
            is_new_ip INTEGER NOT NULL DEFAULT 0,
            alert_needed INTEGER NOT NULL DEFAULT 0,
            alert_reason TEXT NOT NULL DEFAULT '',
            acknowledged INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL
        );
        """
    )


def verify_password(
    password: str,
    db_path: str = DB_PATH,
    ip_address: str = "",
    user_agent: str = "",
    device_id: str = "",
    device_label: str = "",
) -> Optional[str]:
    conn = get_connection(db_path)
    _ensure_security_tables(conn)
    row = conn.execute("SELECT value FROM settings WHERE key = 'auth'").fetchone()
    if not row:
        conn.close()
        return None

    now_dt = datetime.datetime.now(datetime.timezone.utc)
    now_iso = now_dt.isoformat()
    cutoff_iso = (now_dt - datetime.timedelta(days=SESSION_MAX_AGE_DAYS)).isoformat()
    conn.execute("DELETE FROM sessions WHERE created_at < ?", (cutoff_iso,))

    clean_ip = (ip_address or "127.0.0.1").strip()
    if clean_ip.startswith("::ffff:"):
        clean_ip = clean_ip[7:]
    ip_type = classify_ip(clean_ip)
    eff_device_id = _derive_device_id(device_id, user_agent)
    device_name = parse_device_info(user_agent, device_label)

    auth = json.loads(row["value"])
    expected_hash = auth["password_hash"]
    actual_hash = _hash_password(password, auth["salt"])

    if secrets.compare_digest(expected_hash, actual_hash):
        # Check known devices to see if this is a brand-new or untrusted device or a new External IP
        total_known = conn.execute("SELECT COUNT(*) AS c FROM known_devices").fetchone()["c"]
        existing_dev = conn.execute(
            "SELECT * FROM known_devices WHERE device_id = ?", (eff_device_id,)
        ).fetchone()

        is_new_device = 0
        is_new_ip = 0
        alert_needed = 0
        alert_reasons: List[str] = []

        if total_known == 0:
            # First-ever device recorded is automatically trusted as Malak's primary baseline device
            conn.execute(
                """
                INSERT INTO known_devices (
                    device_id, device_name, user_agent, first_ip, last_ip, ip_type,
                    first_seen, last_seen, login_count, is_trusted
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 1)
                """,
                (eff_device_id, device_name, user_agent[:300], clean_ip, clean_ip, ip_type, now_iso, now_iso),
            )
        elif existing_dev is None:
            is_new_device = 1
            alert_needed = 1
            alert_reasons.append(f"New device login ({device_name})")
            if ip_type == "External IP":
                is_new_ip = 1
                alert_reasons.append(f"Outside home network ({clean_ip})")
            conn.execute(
                """
                INSERT INTO known_devices (
                    device_id, device_name, user_agent, first_ip, last_ip, ip_type,
                    first_seen, last_seen, login_count, is_trusted
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 0)
                """,
                (eff_device_id, device_name, user_agent[:300], clean_ip, clean_ip, ip_type, now_iso, now_iso),
            )
        else:
            # Known device: check if it is still untrusted or if it connected from a new External IP
            if not existing_dev["is_trusted"]:
                alert_needed = 1
                alert_reasons.append(f"Untrusted device login ({existing_dev['device_name']})")
            if (
                ip_type == "External IP"
                and clean_ip != existing_dev["last_ip"]
                and clean_ip != existing_dev["first_ip"]
            ):
                is_new_ip = 1
                alert_needed = 1
                alert_reasons.append(f"New external IP address ({clean_ip})")

            conn.execute(
                """
                UPDATE known_devices
                SET last_ip = ?,
                    ip_type = ?,
                    last_seen = ?,
                    user_agent = ?,
                    login_count = login_count + 1
                WHERE device_id = ?
                """,
                (clean_ip, ip_type, now_iso, user_agent[:300], eff_device_id),
            )
            device_name = existing_dev["device_name"]

        conn.execute(
            """
            INSERT INTO login_events (
                event_type, device_id, device_name, ip_address, ip_type, user_agent,
                is_new_device, is_new_ip, alert_needed, alert_reason, acknowledged, created_at
            )
            VALUES ('success', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                eff_device_id,
                device_name,
                clean_ip,
                ip_type,
                user_agent[:300],
                is_new_device,
                is_new_ip,
                alert_needed,
                " • ".join(alert_reasons),
                0 if alert_needed else 1,
                now_iso,
            ),
        )

        token = secrets.token_hex(24)
        conn.execute(
            """
            INSERT INTO sessions (token, created_at, device_id, device_name, ip_address, ip_type, user_agent)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (token, now_iso, eff_device_id, device_name, clean_ip, ip_type, user_agent[:300]),
        )
        conn.commit()
        conn.close()
        return token

    # Failed password attempt: log security alert with device & IP
    conn.execute(
        """
        INSERT INTO login_events (
            event_type, device_id, device_name, ip_address, ip_type, user_agent,
            is_new_device, is_new_ip, alert_needed, alert_reason, acknowledged, created_at
        )
        VALUES ('failed_password', ?, ?, ?, ?, ?, 0, 0, 1, ?, 0, ?)
        """,
        (
            eff_device_id,
            device_name,
            clean_ip,
            ip_type,
            user_agent[:300],
            f"Failed password attempt from {device_name} ({clean_ip})",
            now_iso,
        ),
    )
    conn.commit()
    conn.close()
    return None


def record_rate_limited_login(
    ip_address: str,
    user_agent: str,
    device_id: str = "",
    db_path: str = DB_PATH,
) -> None:
    conn = get_connection(db_path)
    _ensure_security_tables(conn)
    now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat()
    clean_ip = (ip_address or "127.0.0.1").strip()
    if clean_ip.startswith("::ffff:"):
        clean_ip = clean_ip[7:]
    ip_type = classify_ip(clean_ip)
    eff_device_id = _derive_device_id(device_id, user_agent)
    device_name = parse_device_info(user_agent)
    conn.execute(
        """
        INSERT INTO login_events (
            event_type, device_id, device_name, ip_address, ip_type, user_agent,
            is_new_device, is_new_ip, alert_needed, alert_reason, acknowledged, created_at
        )
        VALUES ('rate_limited', ?, ?, ?, ?, ?, 0, 0, 1, ?, 0, ?)
        """,
        (
            eff_device_id,
            device_name,
            clean_ip,
            ip_type,
            user_agent[:300],
            f"Blocked brute-force login attempts from {device_name} ({clean_ip})",
            now_iso,
        ),
    )
    conn.commit()
    conn.close()


def verify_session(token: str, db_path: str = DB_PATH) -> bool:
    if not token:
        return False
    conn = get_connection(db_path)
    cutoff_iso = (
        datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(days=SESSION_MAX_AGE_DAYS)
    ).isoformat()
    row = conn.execute(
        "SELECT token FROM sessions WHERE token = ? AND created_at >= ?",
        (token, cutoff_iso),
    ).fetchone()
    conn.close()
    return row is not None


def logout_session(token: str, db_path: str = DB_PATH) -> None:
    if not token:
        return
    conn = get_connection(db_path)
    conn.execute("DELETE FROM sessions WHERE token = ?", (token,))
    conn.commit()
    conn.close()


def revoke_other_sessions(keep_token: str, db_path: str = DB_PATH) -> int:
    conn = get_connection(db_path)
    cur = conn.execute("DELETE FROM sessions WHERE token != ?", (keep_token or "",))
    removed = cur.rowcount
    conn.commit()
    conn.close()
    return removed


def acknowledge_security_alerts(
    event_ids: Optional[List[int]] = None, db_path: str = DB_PATH
) -> Dict[str, Any]:
    conn = get_connection(db_path)
    _ensure_security_tables(conn)
    if event_ids:
        placeholders = ",".join("?" for _ in event_ids)
        conn.execute(
            f"UPDATE login_events SET acknowledged = 1 WHERE id IN ({placeholders})",
            [int(x) for x in event_ids],
        )
    else:
        conn.execute("UPDATE login_events SET acknowledged = 1 WHERE acknowledged = 0")
    conn.commit()
    conn.close()
    return {"ok": True}


def set_device_trust(
    device_id: str,
    is_trusted: bool = True,
    custom_name: Optional[str] = None,
    db_path: str = DB_PATH,
) -> Dict[str, Any]:
    conn = get_connection(db_path)
    _ensure_security_tables(conn)
    if custom_name and custom_name.strip():
        conn.execute(
            "UPDATE known_devices SET is_trusted = ?, device_name = ? WHERE device_id = ?",
            (1 if is_trusted else 0, custom_name.strip()[:80], device_id),
        )
        conn.execute(
            "UPDATE login_events SET device_name = ? WHERE device_id = ?",
            (custom_name.strip()[:80], device_id),
        )
    else:
        conn.execute(
            "UPDATE known_devices SET is_trusted = ? WHERE device_id = ?",
            (1 if is_trusted else 0, device_id),
        )
    if is_trusted:
        conn.execute(
            "UPDATE login_events SET acknowledged = 1 WHERE device_id = ? AND event_type = 'success'",
            (device_id,),
        )
    conn.commit()
    conn.close()
    return {"ok": True, "device_id": device_id, "is_trusted": bool(is_trusted)}


def get_security_summary(
    current_token: str = "", db_path: str = DB_PATH
) -> Dict[str, Any]:
    conn = get_connection(db_path)
    _ensure_security_tables(conn)

    current_device_id = ""
    if current_token:
        s_row = conn.execute(
            "SELECT device_id FROM sessions WHERE token = ?", (current_token,)
        ).fetchone()
        if s_row:
            current_device_id = s_row["device_id"] or ""

    alerts_rows = conn.execute(
        """
        SELECT * FROM login_events
        WHERE alert_needed = 1 AND acknowledged = 0
        ORDER BY id DESC LIMIT 20
        """
    ).fetchall()
    unacknowledged_alerts = [
        {
            "id": r["id"],
            "event_type": r["event_type"],
            "device_id": r["device_id"],
            "device_name": r["device_name"],
            "ip_address": r["ip_address"],
            "ip_type": r["ip_type"],
            "is_new_device": bool(r["is_new_device"]),
            "is_new_ip": bool(r["is_new_ip"]),
            "alert_reason": r["alert_reason"],
            "created_at": r["created_at"],
        }
        for r in alerts_rows
    ]

    devices_rows = conn.execute(
        "SELECT * FROM known_devices ORDER BY last_seen DESC"
    ).fetchall()
    known_devices = [
        {
            "device_id": r["device_id"],
            "device_name": r["device_name"],
            "first_ip": r["first_ip"],
            "last_ip": r["last_ip"],
            "ip_type": r["ip_type"],
            "first_seen": r["first_seen"],
            "last_seen": r["last_seen"],
            "login_count": r["login_count"],
            "is_trusted": bool(r["is_trusted"]),
            "is_current": r["device_id"] == current_device_id and bool(current_device_id),
        }
        for r in devices_rows
    ]

    recent_rows = conn.execute(
        "SELECT * FROM login_events ORDER BY id DESC LIMIT 25"
    ).fetchall()
    recent_logins = [
        {
            "id": r["id"],
            "event_type": r["event_type"],
            "device_id": r["device_id"],
            "device_name": r["device_name"],
            "ip_address": r["ip_address"],
            "ip_type": r["ip_type"],
            "is_new_device": bool(r["is_new_device"]),
            "is_new_ip": bool(r["is_new_ip"]),
            "alert_needed": bool(r["alert_needed"]),
            "alert_reason": r["alert_reason"],
            "acknowledged": bool(r["acknowledged"]),
            "created_at": r["created_at"],
        }
        for r in recent_rows
    ]

    active_sessions_count = conn.execute(
        "SELECT COUNT(*) AS c FROM sessions"
    ).fetchone()["c"]

    conn.close()
    return {
        "current_device_id": current_device_id,
        "active_sessions_count": active_sessions_count,
        "unacknowledged_alerts": unacknowledged_alerts,
        "known_devices": known_devices,
        "recent_logins": recent_logins,
    }


def change_password(current_password: str, new_password: str, db_path: str = DB_PATH) -> Tuple[bool, str]:
    if not new_password or len(new_password.strip()) < 4:
        return False, "New password must be at least 4 characters long."
    conn = get_connection(db_path)
    row = conn.execute("SELECT value FROM settings WHERE key = 'auth'").fetchone()
    auth = json.loads(row["value"])
    if not secrets.compare_digest(auth["password_hash"], _hash_password(current_password, auth["salt"])):
        conn.close()
        return False, "Current password is incorrect."
    new_salt = secrets.token_hex(16)
    new_hash = _hash_password(new_password.strip(), new_salt)
    conn.execute(
        "UPDATE settings SET value = ? WHERE key = 'auth'",
        (json.dumps({"salt": new_salt, "password_hash": new_hash, "hint": "Custom password set"}),),
    )
    conn.commit()
    conn.close()
    return True, "Password updated successfully!"


# ---------------------------------------------------------------------------
# Profile, Bootstrap, Cheat Sheets, and Quiz Operations
# ---------------------------------------------------------------------------

def _compute_level(xp: int) -> Dict[str, Any]:
    thresholds = [0, 100, 250, 450, 700, 1000, 1500, 2200, 3000]
    level = 1
    for idx, t in enumerate(thresholds):
        if xp >= t:
            level = idx + 1
    next_xp = thresholds[level] if level < len(thresholds) else xp + 500
    prev_xp = thresholds[level - 1] if level - 1 < len(thresholds) else 0
    progress_pct = 100 if next_xp == prev_xp else min(100, int(((xp - prev_xp) / max(1, next_xp - prev_xp)) * 100))
    return {
        "level": level,
        "xp": xp,
        "next_level_xp": next_xp,
        "level_progress_pct": progress_pct,
    }


def _evaluate_badges(conn: sqlite3.Connection, profile: Dict[str, Any]) -> List[str]:
    unlocked = set(profile.get("unlocked_badges", []))
    newly_unlocked: List[str] = []

    def grant(badge_id: str) -> None:
        if badge_id not in unlocked:
            unlocked.add(badge_id)
            newly_unlocked.append(badge_id)

    total_quizzes = conn.execute("SELECT COUNT(*) AS c FROM quiz_attempts").fetchone()["c"]
    if total_quizzes >= 1:
        grant("first_quiz")

    if profile.get("no_peek_total", 0) >= 5:
        grant("no_peek_master")

    perfect = conn.execute(
        "SELECT COUNT(*) AS c FROM quiz_attempts WHERE score = total AND total >= 5"
    ).fetchone()["c"]
    if perfect >= 1:
        grant("perfect_score")

    mem_count = conn.execute("SELECT COUNT(*) AS c FROM memorized_points").fetchone()["c"]
    if mem_count >= 15:
        grant("cheatsheet_scholar")

    if profile.get("mistakes_crushed", 0) >= 1:
        grant("mistake_crusher")

    practiced_subjects = {
        r["subject_id"]
        for r in conn.execute(
            """
            SELECT DISTINCT q.subject_id
            FROM question_history h
            JOIN questions q ON q.id = h.question_id
            WHERE h.attempts > 0
            """
        ).fetchall()
    }
    if "french" in practiced_subjects and "latin" in practiced_subjects:
        grant("polyglot_giraffe")
    if {"maths", "science", "computer_science"}.issubset(practiced_subjects):
        grant("stem_star")

    custom_q = conn.execute("SELECT COUNT(*) AS c FROM questions WHERE is_custom = 1").fetchone()["c"]
    saved_q = conn.execute("SELECT COUNT(*) AS c FROM saved_quizzes").fetchone()["c"]
    if custom_q >= 1 or saved_q >= 1:
        grant("quiz_creator")

    profile["unlocked_badges"] = list(unlocked)
    return newly_unlocked


def _normalize_profile_avatar(profile: Dict[str, Any]) -> Dict[str, Any]:
    """Ensures multi-slot equipped_accessories and equipped_background exist and stay synced."""
    acc_by_id = {a["id"]: a for a in GIRAFFE_ACCESSORIES}
    bg_ids = {b["id"] for b in GIRAFFE_BACKGROUNDS}

    slots = {"neck": None, "eyes": None, "head": None, "flair": None}
    raw_slots = profile.get("equipped_accessories")
    if isinstance(raw_slots, dict):
        for s_key in slots:
            val = raw_slots.get(s_key)
            if val in acc_by_id and acc_by_id[val]["slot"] == s_key:
                slots[s_key] = val
    else:
        # Migrate from single equipped_accessory
        legacy = profile.get("equipped_accessory", "coombe_bow")
        if legacy in acc_by_id:
            slots[acc_by_id[legacy]["slot"]] = legacy
        else:
            slots["neck"] = "coombe_bow"

    profile["equipped_accessories"] = slots
    # Keep legacy field pointing to a primary active accessory for backward compatibility
    primary_acc = (
        slots.get("neck")
        or slots.get("head")
        or slots.get("eyes")
        or slots.get("flair")
        or "coombe_bow"
    )
    profile["equipped_accessory"] = primary_acc

    bg = profile.get("equipped_background", "savanna_sunrise")
    if bg not in bg_ids:
        bg = "savanna_sunrise"
    profile["equipped_background"] = bg
    return profile


def get_bootstrap_data(db_path: str = DB_PATH, current_token: str = "") -> Dict[str, Any]:
    conn = get_connection(db_path)
    prof_row = conn.execute("SELECT value FROM settings WHERE key = 'profile'").fetchone()
    profile = json.loads(prof_row["value"])
    _normalize_profile_avatar(profile)
    _evaluate_badges(conn, profile)
    conn.execute("UPDATE settings SET value = ? WHERE key = 'profile'", (json.dumps(profile),))
    conn.commit()

    level_info = _compute_level(profile.get("xp", 0))
    profile.update(level_info)

    # Load memorized points per topic
    mem_rows = conn.execute("SELECT topic_id, point_key FROM memorized_points").fetchall()
    mem_by_topic: Dict[str, List[str]] = {}
    for r in mem_rows:
        mem_by_topic.setdefault(r["topic_id"], []).append(r["point_key"])

    # Question history stats per topic and per subject
    q_rows = conn.execute(
        """
        SELECT
            q.id, q.subject_id, q.topic_id, q.type, q.difficulty, q.prompt,
            q.options_json, q.answer, q.accepted_answers_json, q.required_keywords_json,
            q.key_point, q.explanation, q.is_custom,
            COALESCE(h.attempts, 0) AS attempts,
            COALESCE(h.correct, 0) AS correct,
            COALESCE(h.last_correct, 0) AS last_correct,
            COALESCE(h.last_user_answer, '') AS last_user_answer,
            COALESCE(h.in_mistake_bank, 0) AS in_mistake_bank
        FROM questions q
        LEFT JOIN question_history h ON h.question_id = q.id
        ORDER BY q.subject_id, q.topic_id, q.id
        """
    ).fetchall()

    topic_Rows = conn.execute("SELECT * FROM topics ORDER BY display_order, name").fetchall()
    topics_by_id: Dict[str, Dict[str, Any]] = {}
    for t in topic_Rows:
        key_points = json.loads(t["key_points_json"])
        custom_points = json.loads(t["custom_points_json"])
        all_points = key_points + custom_points
        memorized_keys = mem_by_topic.get(t["id"], [])
        topics_by_id[t["id"]] = {
            "id": t["id"],
            "subject_id": t["subject_id"],
            "name": t["name"],
            "summary": t["summary"],
            "key_points": key_points,
            "custom_points": custom_points,
            "all_key_points": all_points,
            "reference_table": json.loads(t["reference_table_json"]),
            "exam_tip": t["exam_tip"],
            "is_starred": bool(t["is_starred"]),
            "memorized_keys": memorized_keys,
            "memorized_count": len(memorized_keys),
            "total_points_count": len(all_points),
            "question_count": 0,
            "mcq_count": 0,
            "non_mcq_count": 0,
            "attempted_questions": 0,
            "mastered_questions": 0,
            "mastery_pct": 0,
        }

    questions_list: List[Dict[str, Any]] = []
    mistakes_list: List[Dict[str, Any]] = []

    for q in q_rows:
        t_obj = topics_by_id.get(q["topic_id"])
        q_dict = {
            "id": q["id"],
            "subject_id": q["subject_id"],
            "topic_id": q["topic_id"],
            "topic_name": t_obj["name"] if t_obj else q["topic_id"],
            "type": q["type"],
            "difficulty": q["difficulty"],
            "prompt": q["prompt"],
            "options": json.loads(q["options_json"]),
            "answer": q["answer"],
            "accepted_answers": json.loads(q["accepted_answers_json"]),
            "required_keywords": json.loads(q["required_keywords_json"]),
            "key_point": q["key_point"],
            "explanation": q["explanation"],
            "is_custom": bool(q["is_custom"]),
            "attempts": q["attempts"],
            "correct": q["correct"],
            "last_correct": bool(q["last_correct"]),
            "last_user_answer": q["last_user_answer"],
            "in_mistake_bank": bool(q["in_mistake_bank"]),
        }
        questions_list.append(q_dict)
        if q_dict["in_mistake_bank"]:
            mistakes_list.append(q_dict)

        if t_obj:
            t_obj["question_count"] += 1
            if q["type"] == "mcq":
                t_obj["mcq_count"] += 1
            else:
                t_obj["non_mcq_count"] += 1
            if q["attempts"] > 0:
                t_obj["attempted_questions"] += 1
            if q["last_correct"] == 1 and q["attempts"] > 0:
                t_obj["mastered_questions"] += 1

    for t_obj in topics_by_id.values():
        if t_obj["question_count"] > 0:
            t_obj["mastery_pct"] = int(round((t_obj["mastered_questions"] / t_obj["question_count"]) * 100))

    subj_rows = conn.execute("SELECT * FROM subjects ORDER BY display_order, name").fetchall()
    subjects_list: List[Dict[str, Any]] = []
    for s in subj_rows:
        s_topics = [t for t in topics_by_id.values() if t["subject_id"] == s["id"]]
        total_q = sum(t["question_count"] for t in s_topics)
        mastered_q = sum(t["mastered_questions"] for t in s_topics)
        attempted_q = sum(t["attempted_questions"] for t in s_topics)
        total_pts = sum(t["total_points_count"] for t in s_topics)
        mem_pts = sum(t["memorized_count"] for t in s_topics)
        subjects_list.append(
            {
                "id": s["id"],
                "name": s["name"],
                "icon": s["icon"],
                "color": s["color"],
                "description": s["description"],
                "topics": s_topics,
                "question_count": total_q,
                "attempted_count": attempted_q,
                "mastered_count": mastered_q,
                "mastery_pct": int(round((mastered_q / total_q) * 100)) if total_q else 0,
                "memorized_points_count": mem_pts,
                "total_points_count": total_pts,
            }
        )

    saved_quizzes = [
        {
            "id": r["id"],
            "title": r["title"],
            "description": r["description"],
            "config": json.loads(r["config_json"]),
            "created_at": r["created_at"],
        }
        for r in conn.execute("SELECT * FROM saved_quizzes ORDER BY created_at DESC").fetchall()
    ]

    attempts_rows = conn.execute(
        "SELECT * FROM quiz_attempts ORDER BY id DESC LIMIT 25"
    ).fetchall()
    recent_attempts = [
        {
            "id": r["id"],
            "title": r["title"],
            "mode": r["mode"],
            "score": r["score"],
            "total": r["total"],
            "percentage": r["percentage"],
            "xp_earned": r["xp_earned"],
            "duration_seconds": r["duration_seconds"],
            "details": json.loads(r["details_json"]),
            "created_at": r["created_at"],
        }
        for r in attempts_rows
    ]

    total_questions_answered = sum(q["attempts"] for q in questions_list)
    total_correct_answers = sum(q["correct"] for q in questions_list)
    overall_accuracy = (
        int(round((total_correct_answers / total_questions_answered) * 100))
        if total_questions_answered > 0
        else 0
    )

    accessories = [
        {**acc, "unlocked": profile["xp"] >= acc["xp_required"]}
        for acc in GIRAFFE_ACCESSORIES
    ]
    backgrounds = [
        {**bg, "unlocked": profile["xp"] >= bg["xp_required"]}
        for bg in GIRAFFE_BACKGROUNDS
    ]
    badges = [
        {**b, "unlocked": b["id"] in profile.get("unlocked_badges", [])}
        for b in ACHIEVEMENT_BADGES
    ]

    conn.close()
    security_summary = get_security_summary(current_token=current_token, db_path=db_path)
    return {
        "profile": profile,
        "security": security_summary,
        "stats": {
            "total_questions_in_bank": len(questions_list),
            "total_questions_answered": total_questions_answered,
            "total_correct_answers": total_correct_answers,
            "overall_accuracy": overall_accuracy,
            "total_quizzes_taken": len(recent_attempts),
            "mistake_bank_count": len(mistakes_list),
            "memorized_points_total": sum(len(v) for v in mem_by_topic.values()),
            "cheatsheet_points_total": sum(t["total_points_count"] for t in topics_by_id.values()),
        },
        "subjects": subjects_list,
        "topics": list(topics_by_id.values()),
        "questions": questions_list,
        "mistakes": mistakes_list,
        "saved_quizzes": saved_quizzes,
        "recent_attempts": recent_attempts,
        "accessories": accessories,
        "backgrounds": backgrounds,
        "badges": badges,
    }


def generate_quiz(filters: Dict[str, Any], db_path: str = DB_PATH) -> Dict[str, Any]:
    data = get_bootstrap_data(db_path)
    topics_by_id = {t["id"]: t for t in data["topics"]}
    subjects_by_id = {s["id"]: s for s in data["subjects"]}

    # Check if loading a saved quiz preset
    if filters.get("saved_quiz_id"):
        for sq in data["saved_quizzes"]:
            if sq["id"] == filters["saved_quiz_id"]:
                filters = {**sq["config"], "title": sq["title"]}
                break

    hand_picked_ids = filters.get("question_ids") or []
    subject_ids = set(filters.get("subject_ids") or [])
    topic_ids = set(filters.get("topic_ids") or [])
    question_type = filters.get("question_type", "all")  # all | mcq | non_mcq
    difficulty = filters.get("difficulty", "all")  # all | foundation | core | challenge
    pool = filters.get("pool", "all")  # all | mistakes | unpracticed
    count = int(filters.get("count", 10))
    mode = filters.get("mode", "practice")  # practice | exam

    candidates = data["questions"]

    if hand_picked_ids:
        id_set = set(hand_picked_ids)
        selected = [q for q in candidates if q["id"] in id_set]
    else:
        filtered = []
        for q in candidates:
            if subject_ids and q["subject_id"] not in subject_ids:
                continue
            if topic_ids and q["topic_id"] not in topic_ids:
                continue
            if question_type in ("mcq", "non_mcq") and q["type"] != question_type:
                continue
            if difficulty in ("foundation", "core", "challenge") and q["difficulty"] != difficulty:
                continue
            if pool == "mistakes" and not q["in_mistake_bank"]:
                continue
            if pool == "unpracticed" and q["attempts"] > 0:
                continue
            filtered.append(q)

        # If mixed mode is requested and both MCQ and Non-MCQ exist in filtered pool,
        # ensure a balanced blend when sampling!
        random.shuffle(filtered)
        if question_type == "all" and len(filtered) > count:
            mcqs = [q for q in filtered if q["type"] == "mcq"]
            non_mcqs = [q for q in filtered if q["type"] == "non_mcq"]
            if mcqs and non_mcqs:
                half = count // 2
                take_mcq = mcqs[: count - half]
                take_non = non_mcqs[:half]
                selected = take_mcq + take_non
                if len(selected) < count:
                    rem = [q for q in filtered if q not in selected]
                    selected.extend(rem[: count - len(selected)])
                random.shuffle(selected)
            else:
                selected = filtered[:count]
        else:
            selected = filtered[:count] if count > 0 else filtered

    # Enrich each question with its linked Cheat Sheet & Subject metadata
    enriched = []
    for q in selected:
        t = topics_by_id.get(q["topic_id"], {})
        s = subjects_by_id.get(q["subject_id"], {})
        q_copy = dict(q)
        if q_copy["type"] == "mcq" and q_copy.get("options"):
            opts = list(q_copy["options"])
            random.shuffle(opts)
            q_copy["options"] = opts
        q_copy["subject_name"] = s.get("name", q["subject_id"])
        q_copy["subject_icon"] = s.get("icon", "📚")
        q_copy["subject_color"] = s.get("color", "#1d4ed8")
        q_copy["cheat_sheet"] = {
            "topic_id": t.get("id", q["topic_id"]),
            "topic_name": t.get("name", ""),
            "summary": t.get("summary", ""),
            "key_points": t.get("all_key_points", []),
            "reference_table": t.get("reference_table", []),
            "exam_tip": t.get("exam_tip", ""),
        }
        enriched.append(q_copy)

    return {
        "title": filters.get("title") or "Malak's Custom Revision Quiz",
        "mode": mode,
        "timer_minutes": int(filters.get("timer_minutes", 0)),
        "questions": enriched,
    }


def submit_quiz(payload: Dict[str, Any], db_path: str = DB_PATH) -> Dict[str, Any]:
    conn = get_connection(db_path)
    prof_row = conn.execute("SELECT value FROM settings WHERE key = 'profile'").fetchone()
    profile = json.loads(prof_row["value"])

    mode = payload.get("mode", "practice")
    title = payload.get("title", "Practice Quiz")
    duration_seconds = int(payload.get("duration_seconds", 0))
    responses = payload.get("responses", [])

    score = 0
    total = len(responses)
    xp_earned = 0
    no_peek_count = 0
    mistakes_crushed_now = 0
    now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat()

    detailed_results = []
    for item in responses:
        q_id = item["question_id"]
        user_answer = str(item.get("user_answer", ""))
        peeked = bool(item.get("peeked_cheatsheet", False))
        self_overridden = bool(item.get("self_override_correct", False))

        q_row = conn.execute("SELECT * FROM questions WHERE id = ?", (q_id,)).fetchone()
        if not q_row:
            continue

        q_dict = {
            "id": q_row["id"],
            "type": q_row["type"],
            "answer": q_row["answer"],
            "accepted_answers": json.loads(q_row["accepted_answers_json"]),
            "required_keywords": json.loads(q_row["required_keywords_json"]),
        }
        grade = grade_answer(q_dict, user_answer)
        is_correct = grade["is_correct"] or self_overridden

        prev_hist = conn.execute(
            "SELECT * FROM question_history WHERE question_id = ?", (q_id,)
        ).fetchone()
        was_in_mistakes = bool(prev_hist["in_mistake_bank"]) if prev_hist else False

        if is_correct:
            score += 1
            if mode == "exam":
                q_xp = 20
            else:
                if not peeked:
                    q_xp = 15  # +15 XP No-Peek Bonus in Practice Mode!
                    no_peek_count += 1
                else:
                    q_xp = 10
            xp_earned += q_xp
            if was_in_mistakes:
                mistakes_crushed_now += 1
        else:
            q_xp = 2  # Effort XP for trying!
            xp_earned += q_xp

        # Update question_history
        new_attempts = (prev_hist["attempts"] if prev_hist else 0) + 1
        new_correct = (prev_hist["correct"] if prev_hist else 0) + (1 if is_correct else 0)
        new_no_peek = (prev_hist["no_peek_correct"] if prev_hist else 0) + (
            1 if (is_correct and not peeked) else 0
        )
        new_in_mistakes = 0 if is_correct else 1

        conn.execute(
            """
            INSERT INTO question_history (
                question_id, attempts, correct, last_correct,
                last_user_answer, in_mistake_bank, no_peek_correct, updated_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(question_id) DO UPDATE SET
                attempts = excluded.attempts,
                correct = excluded.correct,
                last_correct = excluded.last_correct,
                last_user_answer = excluded.last_user_answer,
                in_mistake_bank = excluded.in_mistake_bank,
                no_peek_correct = excluded.no_peek_correct,
                updated_at = excluded.updated_at
            """,
            (
                q_id,
                new_attempts,
                new_correct,
                1 if is_correct else 0,
                user_answer,
                new_in_mistakes,
                new_no_peek,
                now_iso,
            ),
        )

        detailed_results.append(
            {
                "question_id": q_id,
                "topic_id": q_row["topic_id"],
                "subject_id": q_row["subject_id"],
                "prompt": q_row["prompt"],
                "user_answer": user_answer,
                "correct_answer": q_row["answer"],
                "is_correct": is_correct,
                "peeked_cheatsheet": peeked,
                "xp_awarded": q_xp,
                "key_point": q_row["key_point"],
                "explanation": q_row["explanation"],
            }
        )

    percentage = round((score / total) * 100, 1) if total > 0 else 0.0

    conn.execute(
        """
        INSERT INTO quiz_attempts (
            title, mode, score, total, percentage, xp_earned,
            duration_seconds, details_json, created_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            title,
            mode,
            score,
            total,
            percentage,
            xp_earned,
            duration_seconds,
            json.dumps(detailed_results, ensure_ascii=False),
            now_iso,
        ),
    )

    # Update profile XP & Streak
    today = datetime.date.today().isoformat()
    last_date = profile.get("last_study_date", today)
    study_dates = set(profile.get("study_dates", [today]))
    study_dates.add(today)
    if last_date != today:
        try:
            d_last = datetime.date.fromisoformat(last_date)
            d_today = datetime.date.fromisoformat(today)
            if (d_today - d_last).days == 1:
                profile["streak_days"] = profile.get("streak_days", 1) + 1
            elif (d_today - d_last).days > 1:
                profile["streak_days"] = 1
        except ValueError:
            profile["streak_days"] = 1
    profile["last_study_date"] = today
    profile["study_dates"] = sorted(study_dates)
    profile["xp"] = profile.get("xp", 0) + xp_earned
    profile["no_peek_total"] = profile.get("no_peek_total", 0) + no_peek_count
    profile["mistakes_crushed"] = profile.get("mistakes_crushed", 0) + mistakes_crushed_now

    new_badges = _evaluate_badges(conn, profile)
    conn.execute("UPDATE settings SET value = ? WHERE key = 'profile'", (json.dumps(profile),))
    conn.commit()
    conn.close()

    return {
        "score": score,
        "total": total,
        "percentage": percentage,
        "xp_earned": xp_earned,
        "no_peek_count": no_peek_count,
        "mistakes_crushed_now": mistakes_crushed_now,
        "new_badges": new_badges,
        "results": detailed_results,
        "profile": {**profile, **_compute_level(profile["xp"])},
    }


def toggle_memorized_point(topic_id: str, point_key: str, db_path: str = DB_PATH) -> Dict[str, Any]:
    conn = get_connection(db_path)
    existing = conn.execute(
        "SELECT 1 FROM memorized_points WHERE topic_id = ? AND point_key = ?",
        (topic_id, point_key),
    ).fetchone()

    prof_row = conn.execute("SELECT value FROM settings WHERE key = 'profile'").fetchone()
    profile = json.loads(prof_row["value"])

    if existing:
        conn.execute(
            "DELETE FROM memorized_points WHERE topic_id = ? AND point_key = ?",
            (topic_id, point_key),
        )
        memorized = False
    else:
        conn.execute(
            "INSERT INTO memorized_points (topic_id, point_key, memorized_at) VALUES (?, ?, ?)",
            (topic_id, point_key, datetime.datetime.now(datetime.timezone.utc).isoformat()),
        )
        memorized = True
        profile["xp"] = profile.get("xp", 0) + 5

    _evaluate_badges(conn, profile)
    conn.execute("UPDATE settings SET value = ? WHERE key = 'profile'", (json.dumps(profile),))
    conn.commit()
    conn.close()
    return {"memorized": memorized, "xp": profile["xp"]}


def toggle_star_cheatsheet(topic_id: str, db_path: str = DB_PATH) -> Dict[str, Any]:
    conn = get_connection(db_path)
    row = conn.execute("SELECT is_starred FROM topics WHERE id = ?", (topic_id,)).fetchone()
    if not row:
        conn.close()
        return {"error": "Topic not found"}
    new_val = 0 if row["is_starred"] else 1
    conn.execute("UPDATE topics SET is_starred = ? WHERE id = ?", (new_val, topic_id))
    conn.commit()
    conn.close()
    return {"topic_id": topic_id, "is_starred": bool(new_val)}


def add_cheatsheet_point(
    topic_id: str, new_point: str, exam_tip: Optional[str] = None, db_path: str = DB_PATH
) -> Dict[str, Any]:
    conn = get_connection(db_path)
    row = conn.execute(
        "SELECT custom_points_json, exam_tip FROM topics WHERE id = ?", (topic_id,)
    ).fetchone()
    if not row:
        conn.close()
        return {"error": "Topic not found"}
    custom_points = json.loads(row["custom_points_json"])
    if new_point and new_point.strip():
        custom_points.append(new_point.strip())
    updated_tip = exam_tip.strip() if (exam_tip and exam_tip.strip()) else row["exam_tip"]
    conn.execute(
        "UPDATE topics SET custom_points_json = ?, exam_tip = ? WHERE id = ?",
        (json.dumps(custom_points, ensure_ascii=False), updated_tip, topic_id),
    )
    conn.commit()
    conn.close()
    return {"ok": True, "custom_points": custom_points, "exam_tip": updated_tip}


def create_custom_question(payload: Dict[str, Any], db_path: str = DB_PATH) -> Dict[str, Any]:
    conn = get_connection(db_path)
    q_id = payload.get("id") or f"custom-{secrets.token_hex(6)}"
    subject_id = payload["subject_id"]
    topic_id = payload["topic_id"]
    q_type = payload.get("type", "mcq")
    difficulty = payload.get("difficulty", "core")
    prompt = payload["prompt"].strip()
    options = payload.get("options", []) if q_type == "mcq" else []
    answer = str(payload["answer"]).strip()
    accepted = payload.get("accepted_answers", [])
    keywords = payload.get("required_keywords", [])
    key_point = payload.get("key_point", "").strip() or f"Remember: {answer}"
    explanation = payload.get("explanation", "").strip() or f"The correct answer is {answer}."

    conn.execute(
        """
        INSERT INTO questions (
            id, subject_id, topic_id, type, difficulty, prompt,
            options_json, answer, accepted_answers_json, required_keywords_json,
            key_point, explanation, is_custom
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
        """,
        (
            q_id,
            subject_id,
            topic_id,
            q_type,
            difficulty,
            prompt,
            json.dumps(options, ensure_ascii=False),
            answer,
            json.dumps(accepted, ensure_ascii=False),
            json.dumps(keywords, ensure_ascii=False),
            key_point,
            explanation,
        ),
    )

    # Optionally also append the key point to the topic's custom cheat sheet points
    if payload.get("add_to_cheatsheet") and key_point:
        t_row = conn.execute(
            "SELECT custom_points_json FROM topics WHERE id = ?", (topic_id,)
        ).fetchone()
        if t_row:
            c_pts = json.loads(t_row["custom_points_json"])
            if key_point not in c_pts:
                c_pts.append(key_point)
                conn.execute(
                    "UPDATE topics SET custom_points_json = ? WHERE id = ?",
                    (json.dumps(c_pts, ensure_ascii=False), topic_id),
                )

    conn.commit()
    conn.close()
    return {"ok": True, "id": q_id}


def delete_question(question_id: str, db_path: str = DB_PATH) -> Dict[str, Any]:
    conn = get_connection(db_path)
    conn.execute("DELETE FROM questions WHERE id = ?", (question_id,))
    conn.commit()
    conn.close()
    return {"ok": True}


def save_custom_quiz(payload: Dict[str, Any], db_path: str = DB_PATH) -> Dict[str, Any]:
    conn = get_connection(db_path)
    quiz_id = payload.get("id") or f"quiz-{secrets.token_hex(6)}"
    title = payload["title"].strip()
    description = payload.get("description", "").strip()
    config = payload.get("config", {})
    now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat()
    conn.execute(
        """
        INSERT INTO saved_quizzes (id, title, description, config_json, created_at)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
            title = excluded.title,
            description = excluded.description,
            config_json = excluded.config_json
        """,
        (quiz_id, title, description, json.dumps(config, ensure_ascii=False), now_iso),
    )
    conn.commit()
    conn.close()
    return {"ok": True, "id": quiz_id}


def delete_custom_quiz(quiz_id: str, db_path: str = DB_PATH) -> Dict[str, Any]:
    conn = get_connection(db_path)
    conn.execute("DELETE FROM saved_quizzes WHERE id = ?", (quiz_id,))
    conn.commit()
    conn.close()
    return {"ok": True}


def update_avatar(payload: Dict[str, Any], db_path: str = DB_PATH) -> Dict[str, Any]:
    conn = get_connection(db_path)
    prof_row = conn.execute("SELECT value FROM settings WHERE key = 'profile'").fetchone()
    profile = json.loads(prof_row["value"])
    _normalize_profile_avatar(profile)

    acc_by_id = {a["id"]: a for a in GIRAFFE_ACCESSORIES}
    bg_by_id = {b["id"]: b for b in GIRAFFE_BACKGROUNDS}
    user_xp = profile.get("xp", 0)

    # 1. Equip or toggle a single accessory in its slot
    acc_id = payload.get("accessory_id") or payload.get("equipped_accessory")
    if acc_id and acc_id in acc_by_id:
        acc_obj = acc_by_id[acc_id]
        if user_xp >= acc_obj["xp_required"]:
            slot = acc_obj["slot"]
            if payload.get("toggle") and profile["equipped_accessories"].get(slot) == acc_id:
                profile["equipped_accessories"][slot] = None
            else:
                profile["equipped_accessories"][slot] = acc_id
            profile["equipped_accessory"] = acc_id

    # 2. Clear a specific slot or all slots
    if "clear_slot" in payload:
        slot = payload["clear_slot"]
        if slot == "all":
            profile["equipped_accessories"] = {"neck": None, "eyes": None, "head": None, "flair": None}
        elif slot in profile["equipped_accessories"]:
            profile["equipped_accessories"][slot] = None

    # 3. Bulk set equipped_accessories (e.g. Randomize Unlocked Look)
    if isinstance(payload.get("equipped_accessories"), dict):
        for s_key in ("neck", "eyes", "head", "flair"):
            if s_key in payload["equipped_accessories"]:
                cand = payload["equipped_accessories"][s_key]
                if cand is None:
                    profile["equipped_accessories"][s_key] = None
                elif cand in acc_by_id and acc_by_id[cand]["slot"] == s_key and user_xp >= acc_by_id[cand]["xp_required"]:
                    profile["equipped_accessories"][s_key] = cand

    # 4. Equip a scenic background
    bg_id = payload.get("background_id") or payload.get("equipped_background")
    if bg_id and bg_id in bg_by_id:
        if user_xp >= bg_by_id[bg_id]["xp_required"]:
            profile["equipped_background"] = bg_id

    # 5. Optional giraffe name update
    if "giraffe_name" in payload and str(payload["giraffe_name"]).strip():
        profile["giraffe_name"] = str(payload["giraffe_name"]).strip()

    _normalize_profile_avatar(profile)
    conn.execute("UPDATE settings SET value = ? WHERE key = 'profile'", (json.dumps(profile),))
    conn.commit()
    conn.close()
    return {"ok": True, "profile": profile}


def export_backup(db_path: str = DB_PATH) -> Dict[str, Any]:
    conn = get_connection(db_path)
    prof = json.loads(
        conn.execute("SELECT value FROM settings WHERE key = 'profile'").fetchone()["value"]
    )
    custom_questions = [
        dict(r)
        for r in conn.execute("SELECT * FROM questions WHERE is_custom = 1").fetchall()
    ]
    saved_quizzes = [
        dict(r) for r in conn.execute("SELECT * FROM saved_quizzes").fetchall()
    ]
    question_history = [
        dict(r) for r in conn.execute("SELECT * FROM question_history").fetchall()
    ]
    memorized = [
        dict(r) for r in conn.execute("SELECT * FROM memorized_points").fetchall()
    ]
    attempts = [dict(r) for r in conn.execute("SELECT * FROM quiz_attempts").fetchall()]
    conn.close()
    return {
        "exported_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "profile": prof,
        "custom_questions": custom_questions,
        "saved_quizzes": saved_quizzes,
        "question_history": question_history,
        "memorized_points": memorized,
        "quiz_attempts": attempts,
    }


def import_backup(backup: Dict[str, Any], db_path: str = DB_PATH) -> Dict[str, Any]:
    conn = get_connection(db_path)
    if "profile" in backup and isinstance(backup["profile"], dict):
        conn.execute(
            "UPDATE settings SET value = ? WHERE key = 'profile'",
            (json.dumps(backup["profile"]),),
        )
    for cq in backup.get("custom_questions", []):
        conn.execute(
            """
            INSERT OR REPLACE INTO questions (
                id, subject_id, topic_id, type, difficulty, prompt,
                options_json, answer, accepted_answers_json, required_keywords_json,
                key_point, explanation, is_custom
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
            """,
            (
                cq["id"],
                cq["subject_id"],
                cq["topic_id"],
                cq["type"],
                cq.get("difficulty", "core"),
                cq["prompt"],
                cq.get("options_json", "[]"),
                cq["answer"],
                cq.get("accepted_answers_json", "[]"),
                cq.get("required_keywords_json", "[]"),
                cq["key_point"],
                cq["explanation"],
            ),
        )
    for mp in backup.get("memorized_points", []):
        conn.execute(
            "INSERT OR IGNORE INTO memorized_points (topic_id, point_key, memorized_at) VALUES (?, ?, ?)",
            (mp["topic_id"], mp["point_key"], mp.get("memorized_at", "")),
        )
    for qh in backup.get("question_history", []):
        conn.execute(
            """
            INSERT OR REPLACE INTO question_history (
                question_id, attempts, correct, last_correct,
                last_user_answer, in_mistake_bank, no_peek_correct, updated_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                qh["question_id"],
                qh["attempts"],
                qh["correct"],
                qh["last_correct"],
                qh.get("last_user_answer", ""),
                qh.get("in_mistake_bank", 0),
                qh.get("no_peek_correct", 0),
                qh.get("updated_at", ""),
            ),
        )
    conn.commit()
    conn.close()
    return {"ok": True}
