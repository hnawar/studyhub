---
name: curriculum-validator
description: >-
  Validates, audits, updates, and syncs the Year 8 Coombe Girls' School question bank
  and Cheat Sheets in `curriculum/*.json`. Use this skill whenever adding, editing,
  adjusting difficulty levels, adding topics, or auditing questions and cheat sheets
  for Malak's Revision Hub.
---

# Curriculum & Question Bank Validator Skill

This skill governs how to maintain, adjust, and validate Malak's Year 8 (Key Stage 3 — Coombe Girls' School) question bank and Cheat Sheets located in `curriculum/*.json`.

## 1. Curriculum File Structure (`curriculum/<subject>.json`)

Each subject has its own self-contained JSON file in `curriculum/`:
- `curriculum/maths.json`
- `curriculum/science.json`
- `curriculum/english.json`
- `curriculum/history.json`
- `curriculum/geography.json`
- `curriculum/french.json`
- `curriculum/latin.json`
- `curriculum/computer_science.json`
- `curriculum/religious_studies.json`

### JSON Schema
```json
{
  "subject": {
    "id": "maths",
    "name": "Mathematics",
    "icon": "📐",
    "color": "#2563eb",
    "description": "Year 8 KS3 Number, Algebra, Ratio, Geometry & Probability",
    "display_order": 1
  },
  "topics": [
    {
      "id": "maths-algebra",
      "name": "Algebra: Brackets, Equations & Sequences",
      "summary": "Expanding/factorising brackets, solving linear equations, nth term, and y = mx + c.",
      "key_points": [
        "To expand a single bracket, multiply the term outside by EVERY term inside: a(b + c) = ab + ac.",
        "Factorising is the reverse of expanding: take out the Highest Common Factor (HCF)."
      ],
      "reference_table": [
        { "term": "nth term of arithmetic sequence", "detail": "dn + (a - d), where d is common difference" },
        { "term": "Straight line equation", "detail": "y = mx + c (m = gradient, c = y-intercept)" }
      ],
      "exam_tip": "Gigi's Tip: Watch out for negative signs outside brackets! -3(x - 4) expands to -3x + 12, not -3x - 12."
    }
  ],
  "questions": [
    {
      "id": "maths-alg-q1",
      "topic_id": "maths-algebra",
      "type": "mcq",
      "difficulty": "core",
      "prompt": "Expand and simplify: 3(2x - 5) + 4x",
      "options": ["10x - 15", "6x - 15", "10x - 5", "2x - 15"],
      "answer": "10x - 15",
      "accepted_answers": [],
      "required_keywords": [],
      "key_point": "Multiply the outside term by every term inside the bracket first, then collect like terms.",
      "explanation": "3(2x - 5) = 6x - 15. Adding 4x gives 6x + 4x - 15 = 10x - 15."
    },
    {
      "id": "maths-alg-q2",
      "topic_id": "maths-algebra",
      "type": "non_mcq",
      "difficulty": "core",
      "prompt": "Solve for x: 5x - 7 = 28 (write the number only).",
      "options": [],
      "answer": "7",
      "accepted_answers": ["7", "x = 7", "x=7"],
      "required_keywords": [],
      "key_point": "Use inverse operations on both sides of the equation: add 7 first, then divide by 5.",
      "explanation": "Add 7 to both sides: 5x = 35. Divide both sides by 5: x = 7."
    }
  ]
}
```

## 2. Mandatory Pedagogical & Quality Rules

Whenever creating or modifying questions:
1. **UK Key Stage 3 (Year 8 Coombe Girls' School) Alignment**:
   - Use UK English spelling and terminology (*factorise*, *colour*, *metre*, *denary* instead of *base-10 decimal*, *brackets* instead of *parentheses*, *gradient* instead of *slope*).
   - Match the difficulty tag accurately:
     - `foundation`: Core recall, definitions, single-step calculations.
     - `core`: Standard Year 8 multi-step curriculum expectation.
     - `challenge`: Stretch/higher-set Year 8 problem solving and GCSE readiness.
2. **Every Question Must Link to a Cheat Sheet**:
   - `topic_id` must match an existing topic in the same file.
   - `key_point` must state the exact rule, formula, or fact needed to answer the question.
   - Ensure the topic's `key_points` or `reference_table` in the Cheat Sheet actually covers the concept tested!
3. **Zero Ambiguity in Non-MCQ Questions**:
   - Always specify the expected format or units in the `prompt` (e.g., *"Give your answer as a number without units"*, *"Write the Latin noun in the accusative singular"*).
   - Provide generous `accepted_answers` variants (e.g., `["7", "x = 7", "7 cm"]`) or `required_keywords` for descriptive answers so Malak is never frustrated by an unfair mark.
4. **MCQ Equal-Length Distractor Protocol (Zero Length Bias)**:
   - All 4 options in an MCQ must have comparable character length, grammatical structure, and vocabulary depth (±20% length parity).
   - Distractors must represent plausible Year 8 student misconceptions, NOT short throwaways.
   - Intentionally counter-balance: across any subject, the correct answer must NOT be the longest option in more than 30% of MCQs (random chance is ~25%). In at least 30–50% of questions, make an incorrect distractor the longest option.
5. **Independent Mathematical & Factual Verification**:
   - Re-calculate every Maths, Physics, Chemistry, and Binary question step-by-step and verify that `explanation` and `answer` agree 100%.

## 3. Validation & Sync Workflow

After ANY edit to `curriculum/*.json`:

1. **Run the Automated Validator & Sync Script**:
   ```bash
   python3 .agents/skills/curriculum-validator/scripts/validate_curriculum.py --sync
   ```
   - This checks JSON syntax, required fields, MCQ 4-option exact match, live `database.grade_answer()` pass-through for every Non-MCQ answer and variant, duplicate detection, and UK spelling conventions, then non-destructively syncs updates into `malak_hub.db`.
2. **Independent Subagent Audit (Recommended for bulk additions)**:
   - Define or invoke a `curriculum-auditor` subagent to independently verify the factual accuracy, math workings, and Year 8 relevance of newly added questions.
