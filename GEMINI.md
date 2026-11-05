# Malak's Year 8 Revision Hub (Coombe Girls' School) — Project Guidelines

## Overview
This repository powers **Malak's Year 8 Revision & Exam Practice Hub**, personalized for Year 8 at **Coombe Girls' School** with her Giraffe companion **Gigi**.

## Mandatory Workspace Skills
Whenever you are asked to add, edit, tutor, adjust difficulty levels, or audit topics, Cheat Sheets, or questions:
1. **Read [`year-8-cgs-tutor`](file:///home/hatemnawar/dev/Tottoss/.agents/skills/year-8-cgs-tutor/SKILL.md)** (and its [Official CGS Year 8 Curriculum Map](file:///home/hatemnawar/dev/Tottoss/.agents/skills/year-8-cgs-tutor/references/cgs_year8_curriculum_map.md)) to stay 100% aligned with Coombe Girls' School's official Year 8 scheme of work, set texts, and assessment styles.
2. **Read [`curriculum-validator`](file:///home/hatemnawar/dev/Tottoss/.agents/skills/curriculum-validator/SKILL.md)** and run the automated validator & non-destructive database sync after any edit:
   ```bash
   python3 .agents/skills/curriculum-validator/scripts/validate_curriculum.py --sync
   ```

## 🚨 CRITICAL RULE: Equal-Length Distractor Protocol (Zero Length-Bias)
LLMs are naturally prone to "verbosity cueing" (writing long, detailed correct answers and short, superficial distractors). Malak noticed that whenever she didn't know the answer, choosing the longest option usually worked.
**To prevent this test-taking exploit, every Multiple Choice Question (MCQ) must strictly obey these item-writing standards:**

1. **Length Parity (±20% rule)**:
   - All 4 options in an MCQ must be comparable in character length, sentence complexity, and vocabulary depth.
   - NEVER pair a 100-character, highly detailed correct answer with 20-30 character throwaway distractors.
2. **Distractor Detail & Plausibility**:
   - Distractors must represent **real KS3 student misconceptions** (e.g. confusing *weather* with *climate*, *mitigation* with *adaptation*, or *RAM* with *ROM*).
   - Distractors must mirror the exact syntactic pattern, clauses, and qualifiers of the correct answer.
3. **Intentional Distractor Length Counter-Balancing**:
   - In at least 30–50% of MCQs, **make an incorrect distractor the longest option**.
   - Across any subject's question bank, the correct answer must **NEVER be the longest option in more than 30% of questions** (matching the natural 25% random distribution of a 4-choice question).
4. **No Fluff or Joke Options**:
   - Avoid trivial, nonsensical distractors (e.g., "because giraffes like trees" or "to build spaceships"). Every distractor must sound plausible to a Year 8 student who hasn't revised properly.

## Modular Curriculum Files (`curriculum/*.json`)
All subjects, Topic Cheat Sheets, and questions live in modular JSON files in [`curriculum/`](file:///home/hatemnawar/dev/Tottoss/curriculum):
- [`curriculum/maths.json`](file:///home/hatemnawar/dev/Tottoss/curriculum/maths.json) (9 CGS Year 8 topics)
- [`curriculum/science.json`](file:///home/hatemnawar/dev/Tottoss/curriculum/science.json) (11 CGS Year 8 topics: Topics 1–11)
- [`curriculum/english.json`](file:///home/hatemnawar/dev/Tottoss/curriculum/english.json) (4 CGS Year 8 units: Baskervilles/Gothic, Journey's End/WWI Poetry, Twelfth Night, PEEL/SPaG)
- [`curriculum/history.json`](file:///home/hatemnawar/dev/Tottoss/curriculum/history.json) (5 CGS Year 8 units: Tudors & Black Tudors, Reformation, Civil War & Cromwell, Industrial Revolution, British Empire)
- [`curriculum/geography.json`](file:///home/hatemnawar/dev/Tottoss/curriculum/geography.json) (10 CGS Year 8 topics: Autumn 1 [Weather vs Climate, Weather Instruments, Types of Rainfall, Different Types of Rainfall in the UK, Microclimates, Wild Weather], Autumn 2 Climate Change, Spring 1 Save Our Seas, Spring 2 Damage & Deforestation, Summer Tourism)
- [`curriculum/french.json`](file:///home/hatemnawar/dev/Tottoss/curriculum/french.json) (5 CGS Year 8 units: My Town & Directions, House & Prepositions, Hobbies & Passé Composé, Technology & 3 Tenses, Fashion/Shopping & Francophone Music)
- [`curriculum/latin.json`](file:///home/hatemnawar/dev/Tottoss/curriculum/latin.json) (5 CGS Year 8 CLC Book II units: Roman Britain/Boudica & Irregular Verbs, Relative Clauses & Cogidubnus, Pluperfect Tense & Fishbourne Palace, Genitive Case & All Cases Recap, Alexandria & Gender Agreement)
- [`curriculum/computer_science.json`](file:///home/hatemnawar/dev/Tottoss/curriculum/computer_science.json) (6 CGS Year 8 units: Inside a Computer, Vibe Coding & UX, Data Representation & Logic Gates, Intro to Python, AI & Machine Learning, Media Vector Graphics)
- [`curriculum/religious_studies.json`](file:///home/hatemnawar/dev/Tottoss/curriculum/religious_studies.json) (5 CGS Year 8 units: Sikhi, Human Rights, Buddhism, Life After Death, Cumulative Year 7 Recall)
