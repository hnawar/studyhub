#!/usr/bin/env python3
"""
Curriculum & Question Bank Validator for Malak's Year 8 Revision Hub (Coombe Girls' School).

Validates all `curriculum/*.json` files for:
1. Schema completeness (Subject, Topics/Cheat Sheets, Questions)
2. Topic & Cheat Sheet quality (Key points, Reference Tables, Gigi's Exam Tips)
3. Question-to-Cheat-Sheet link integrity (`topic_id` exists, `key_point` present)
4. MCQ strictness (4 unique options, `answer` matches one option character-for-character)
5. Non-MCQ grading fairness (runs the live `database.grade_answer` engine on `answer` and all `accepted_answers`)
6. Duplicate ID / prompt detection across all subjects
7. Optional `--sync` into `malak_hub.db`
"""

from __future__ import annotations

import argparse
import glob
import json
import os
import sys
from typing import Any, Dict, List, Set, Tuple

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, "..", "..", "..", ".."))
if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)

import database  # noqa: E402

VALID_DIFFICULTIES = {"foundation", "core", "challenge"}
VALID_TYPES = {"mcq", "non_mcq"}

US_SPELLING_WARNINGS = {
    "color": "colour",
    "favorite": "favourite",
    "factorize": "factorise",
    "oxidize": "oxidise",
    "neutralize": "neutralise",
    "urbanization": "urbanisation",
    "globalization": "globalisation",
    "theater": "theatre",
}


def validate_file(
    filepath: str,
    seen_subject_ids: Set[str],
    seen_topic_ids: Set[str],
    seen_question_ids: Set[str],
    seen_prompts: Set[str],
) -> Tuple[List[str], List[str], Dict[str, int]]:
    errors: List[str] = []
    warnings: List[str] = []
    stats = {
        "topics": 0,
        "questions": 0,
        "mcq": 0,
        "non_mcq": 0,
        "mcq_longest": 0,
        "mcq_shortest": 0,
        "mcq_balanced": 0,
        "mcq_extreme_bias": 0,
    }
    fname = os.path.basename(filepath)

    try:
        with open(filepath, "r", encoding="utf-8") as f:
            data = json.load(f)
    except Exception as exc:
        return [f"[{fname}] Invalid JSON: {exc}"], [], stats

    if not isinstance(data, dict):
        return [f"[{fname}] Root must be a JSON object."], [], stats

    subject = data.get("subject")
    if not isinstance(subject, dict):
        errors.append(f"[{fname}] Missing 'subject' object.")
        return errors, warnings, stats

    for req_key in ("id", "name", "icon", "color", "description"):
        if not subject.get(req_key):
            errors.append(f"[{fname}] Subject missing required field '{req_key}'.")

    subj_id = subject.get("id", "")
    if subj_id in seen_subject_ids:
        errors.append(f"[{fname}] Duplicate subject.id '{subj_id}'.")
    seen_subject_ids.add(subj_id)

    topics = data.get("topics")
    if not isinstance(topics, list) or len(topics) == 0:
        errors.append(f"[{fname}] Must contain a non-empty 'topics' list.")
        topics = []

    local_topic_ids: Set[str] = set()
    for idx, t in enumerate(topics):
        t_id = t.get("id", f"<missing-topic-{idx}>")
        stats["topics"] += 1
        if t_id in seen_topic_ids:
            errors.append(f"[{fname}] Duplicate topic id '{t_id}'.")
        seen_topic_ids.add(t_id)
        local_topic_ids.add(t_id)

        for req_t in ("id", "name", "summary", "exam_tip"):
            if not t.get(req_t) or not str(t.get(req_t)).strip():
                errors.append(f"[{fname}] Topic '{t_id}' missing '{req_t}'.")

        kp = t.get("key_points")
        if not isinstance(kp, list) or len(kp) < 3:
            errors.append(
                f"[{fname}] Topic '{t_id}' Cheat Sheet must have at least 3 'key_points' (found {len(kp) if isinstance(kp, list) else 0})."
            )

        ref_table = t.get("reference_table")
        if not isinstance(ref_table, list) or len(ref_table) < 2:
            errors.append(
                f"[{fname}] Topic '{t_id}' Cheat Sheet must have at least 2 rows in 'reference_table'."
            )
        else:
            for r_idx, row in enumerate(ref_table):
                if not isinstance(row, dict) or not row.get("term") or not row.get("detail"):
                    errors.append(
                        f"[{fname}] Topic '{t_id}' reference_table row {r_idx} must have 'term' and 'detail'."
                    )

    questions = data.get("questions")
    if not isinstance(questions, list) or len(questions) == 0:
        errors.append(f"[{fname}] Must contain a non-empty 'questions' list.")
        questions = []

    topics_with_questions: Set[str] = set()

    for q_idx, q in enumerate(questions):
        q_id = q.get("id", f"<missing-q-{q_idx}>")
        stats["questions"] += 1

        if q_id in seen_question_ids:
            errors.append(f"[{fname}] Duplicate question id '{q_id}'.")
        seen_question_ids.add(q_id)

        for req_q in ("id", "topic_id", "type", "difficulty", "prompt", "answer", "key_point", "explanation"):
            val = q.get(req_q)
            if val is None or not str(val).strip():
                errors.append(f"[{fname}] Question '{q_id}' missing non-empty '{req_q}'.")

        t_id = q.get("topic_id")
        if t_id not in local_topic_ids:
            errors.append(
                f"[{fname}] Question '{q_id}' references unknown topic_id '{t_id}' (valid: {sorted(local_topic_ids)})."
            )
        else:
            topics_with_questions.add(t_id)

        q_type = q.get("type")
        if q_type not in VALID_TYPES:
            errors.append(f"[{fname}] Question '{q_id}' has invalid type '{q_type}'.")
        elif q_type == "mcq":
            stats["mcq"] += 1
        else:
            stats["non_mcq"] += 1

        diff = q.get("difficulty")
        if diff not in VALID_DIFFICULTIES:
            errors.append(
                f"[{fname}] Question '{q_id}' has invalid difficulty '{diff}' (must be foundation, core, or challenge)."
            )

        prompt_norm = str(q.get("prompt", "")).strip().lower()
        if prompt_norm in seen_prompts:
            errors.append(f"[{fname}] Question '{q_id}' has a duplicate prompt: '{q.get('prompt')}'.")
        seen_prompts.add(prompt_norm)

        # Check UK spelling conventions in prompt & explanation
        combined_text = f"{q.get('prompt', '')} {q.get('explanation', '')}".lower()
        for us_word, uk_word in US_SPELLING_WARNINGS.items():
            # Avoid flagging CSS/code keywords in Computer Science if inside code context
            if subj_id == "computer_science" and us_word == "color":
                continue
            if f" {us_word} " in f" {combined_text} ":
                warnings.append(
                    f"[{fname}] Question '{q_id}' uses US spelling '{us_word}' (prefer UK '{uk_word}' for Coombe Girls' KS3)."
                )

        if q_type == "mcq":
            options = q.get("options")
            if not isinstance(options, list) or len(options) != 4:
                errors.append(
                    f"[{fname}] MCQ '{q_id}' must have exactly 4 options (found {len(options) if isinstance(options, list) else 0})."
                )
            else:
                stripped_opts = [str(o).strip() for o in options]
                if len(set(stripped_opts)) != 4:
                    errors.append(f"[{fname}] MCQ '{q_id}' has duplicate options: {options}.")
                ans = str(q.get("answer", "")).strip()
                if ans not in stripped_opts:
                    errors.append(
                        f"[{fname}] MCQ '{q_id}' answer '{ans}' does NOT match any of the 4 options {stripped_opts}!"
                    )
                else:
                    ans_len = len(ans)
                    distractors = [o for o in stripped_opts if o != ans]
                    dist_lens = [len(d) for d in distractors]
                    avg_dist_len = sum(dist_lens) / len(dist_lens) if dist_lens else 0
                    max_len = max(len(o) for o in stripped_opts)
                    min_len = min(len(o) for o in stripped_opts)

                    if ans_len == max_len and sum(1 for o in stripped_opts if len(o) == max_len) == 1:
                        stats["mcq_longest"] += 1
                        # Flag extreme length cueing: answer is > 35% longer than average distractor and > 25 chars longer
                        if avg_dist_len > 0 and (ans_len > 1.35 * avg_dist_len) and (ans_len - avg_dist_len > 25):
                            stats["mcq_extreme_bias"] += 1
                            warnings.append(
                                f"[{fname}] MCQ '{q_id}' has verbosity cueing: correct answer ({ans_len} chars) is >35% longer than distractors (avg {int(avg_dist_len)} chars). Balance distractors to avoid 'longest answer' guessing."
                            )
                    elif ans_len == min_len and sum(1 for o in stripped_opts if len(o) == min_len) == 1:
                        stats["mcq_shortest"] += 1
                    else:
                        stats["mcq_balanced"] += 1
        elif q_type == "non_mcq":
            # Verify live grader marks the canonical answer and all accepted_answers as correct
            ans = str(q.get("answer", "")).strip()
            grade_res = database.grade_answer(q, ans)
            if not grade_res["is_correct"]:
                errors.append(
                    f"[{fname}] Non-MCQ '{q_id}' canonical answer '{ans}' failed live grade_answer() check!"
                )
            accepted_list = q.get("accepted_answers", [])
            if not isinstance(accepted_list, list):
                errors.append(f"[{fname}] Non-MCQ '{q_id}' accepted_answers must be a list.")
            else:
                for alt in accepted_list:
                    alt_res = database.grade_answer(q, str(alt))
                    if not alt_res["is_correct"]:
                        errors.append(
                            f"[{fname}] Non-MCQ '{q_id}' accepted_answer '{alt}' failed live grade_answer() check!"
                        )
            if not accepted_list and not q.get("required_keywords"):
                warnings.append(
                    f"[{fname}] Non-MCQ '{q_id}' has no 'accepted_answers' or 'required_keywords' variants; consider adding synonyms/variants for fair grading."
                )

    # Check that every topic has both MCQ and Non-MCQ questions
    for t_id in local_topic_ids:
        if t_id not in topics_with_questions:
            errors.append(f"[{fname}] Topic '{t_id}' has 0 linked questions!")
        else:
            t_qs = [q for q in questions if q.get("topic_id") == t_id]
            t_mcqs = [q for q in t_qs if q.get("type") == "mcq"]
            t_non = [q for q in t_qs if q.get("type") == "non_mcq"]
            if not t_mcqs or not t_non:
                warnings.append(
                    f"[{fname}] Topic '{t_id}' should ideally include a mix of both MCQ ({len(t_mcqs)}) and Non-MCQ ({len(t_non)}) questions."
                )

    # Subject-level MCQ length bias warning
    if stats["mcq"] >= 5:
        longest_rate = stats["mcq_longest"] / stats["mcq"] * 100
        if longest_rate > 35.0:
            warnings.append(
                f"[{fname}] High MCQ length-bias: {stats['mcq_longest']}/{stats['mcq']} ({longest_rate:.1f}%) correct answers are the longest option (recommended <= 30.0%)."
            )

    return errors, warnings, stats


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Validate Malak's Year 8 Curriculum JSON files and optionally sync to SQLite."
    )
    parser.add_argument(
        "--curriculum-dir",
        default=os.path.join(PROJECT_ROOT, "curriculum"),
        help="Path to curriculum JSON directory",
    )
    parser.add_argument(
        "--sync",
        action="store_true",
        help="Sync validated curriculum JSON files into malak_hub.db if validation passes",
    )
    args = parser.parse_args()

    json_files = sorted(glob.glob(os.path.join(args.curriculum_dir, "*.json")))
    if not json_files:
        print(f"❌ No curriculum JSON files found in {args.curriculum_dir}")
        return 1

    seen_subjects: Set[str] = set()
    seen_topics: Set[str] = set()
    seen_questions: Set[str] = set()
    seen_prompts: Set[str] = set()

    all_errors: List[str] = []
    all_warnings: List[str] = []
    total_topics = 0
    total_questions = 0
    total_mcq = 0
    total_non_mcq = 0
    total_mcq_longest = 0
    total_mcq_shortest = 0
    total_mcq_extreme_bias = 0

    print("=" * 72)
    print("🦒 MALAK'S YEAR 8 REVISION HUB — CURRICULUM & QUESTION VALIDATOR")
    print("=" * 72)

    for path in json_files:
        errs, warns, st = validate_file(
            path, seen_subjects, seen_topics, seen_questions, seen_prompts
        )
        all_errors.extend(errs)
        all_warnings.extend(warns)
        total_topics += st["topics"]
        total_questions += st["questions"]
        total_mcq += st["mcq"]
        total_non_mcq += st["non_mcq"]
        total_mcq_longest += st.get("mcq_longest", 0)
        total_mcq_shortest += st.get("mcq_shortest", 0)
        total_mcq_extreme_bias += st.get("mcq_extreme_bias", 0)
        status = "✅ PASS" if not errs else f"❌ {len(errs)} ERROR(S)"
        longest_pct = (
            f"{(st['mcq_longest']/st['mcq']*100):.0f}% longest"
            if st["mcq"] > 0
            else "N/A"
        )
        print(
            f"  {status:12} | {os.path.basename(path):24} | "
            f"{st['topics']:2} Cheat Sheets | {st['questions']:3} Questions ({st['mcq']} MCQ [{longest_pct}], {st['non_mcq']} Non-MCQ)"
        )

    print("-" * 72)
    overall_longest_pct = (
        (total_mcq_longest / total_mcq * 100) if total_mcq > 0 else 0
    )
    print(
        f"📊 TOTAL: {len(json_files)} Subjects | {total_topics} Topic Cheat Sheets | "
        f"{total_questions} Questions ({total_mcq} MCQ, {total_non_mcq} Non-MCQ)"
    )
    bias_flag = "⚠️ HIGH" if overall_longest_pct > 35 else "✅ BALANCED"
    print(
        f"📏 MCQ LENGTH-BIAS AUDIT: {bias_flag} | {total_mcq_longest}/{total_mcq} ({overall_longest_pct:.1f}%) correct answers are longest | target: <= 30.0%"
    )

    if all_warnings:
        print(f"\n⚠️  {len(all_warnings)} Warning(s):")
        for w in all_warnings:
            print(f"   - {w}")

    if all_errors:
        print(f"\n❌ VALIDATION FAILED WITH {len(all_errors)} ERROR(S):")
        for e in all_errors:
            print(f"   - {e}")
        return 1

    print("\n✅ All curriculum files passed structural, link, MCQ, and Non-MCQ grading validation!")

    if args.sync:
        database.init_db(sync_json=False)
        synced = database.sync_curriculum_from_json(args.curriculum_dir)
        print(
            f"🔄 Synced to SQLite ({database.DB_PATH}): "
            f"{synced['subjects']} subjects, {synced['topics']} cheat sheets, {synced['questions']} questions."
        )

    return 0


if __name__ == "__main__":
    sys.exit(main())
