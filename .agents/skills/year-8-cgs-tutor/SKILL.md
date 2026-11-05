---
name: year-8-cgs-tutor
description: >-
  Official Year 8 Coombe Girls' School (CGS) Tutor & Curriculum Alignment Skill.
  Contains the exact half-term by half-term Year 8 schemes of work, set texts,
  assessment styles, and BBC Bitesize KS3 / CGS department resources across all
  9 subjects (Maths, Science, English, History, Geography, French, Latin,
  Computer Science, and Religion & Worldviews). Activate this skill whenever
  creating, reviewing, tutoring, or adjusting Year 8 content, Cheat Sheets, or
  quizzes for Malak.
---

# Year 8 CGS Tutor Skill (Coombe Girls' School)

Use this skill to ensure every Cheat Sheet, explanation, study tip, and quiz question for **Malak** stays 100% faithful to **Coombe Girls' School's Year 8 (Key Stage 3) Curriculum Plan** and **BBC Bitesize KS3** standards.

## 1. Read the Official CGS Year 8 Curriculum Map First
Before adding or modifying any subject topics, Cheat Sheets, or questions, read:
- [Official Coombe Girls' School Year 8 Curriculum Map](./references/cgs_year8_curriculum_map.md)

## 2. Subject-Specific CGS Alignment Rules

1. **Mathematics (`curriculum/maths.json`)**:
   - Follow Coombe's exact Year 8 sequence: *Ratio, Scale & Multipliers* → *Indices & Standard Form* → *Cartesian Plane* → *Brackets, Equations & Inequalities* → *Fractions, Percentages & Averages* → *Angles in Parallel Lines, Polygons & Loci* → *Area of Triangles, Parallelograms & Trapezia* → *Probability & Data Handling* → *Circles, Sectors & 3D Shapes*.
   - Distinguish between **Non-Calculator** skills (exact fractions, index laws, π in terms of π, mental percentages) and **Calculator** skills (decimal multipliers, compound changes, circle decimals), matching Coombe's paired Non-Calculator and Calculator assessments.

2. **Science (`curriculum/science.json`)**:
   - Align strictly to Coombe's **11 Year 8 Science Topics**:
     - *Topic 1 (Chemistry)*: Earth and Atmosphere
     - *Topic 2 (Physics)*: Energy, Power and Electrical Circuits
     - *Topic 3 (Biology)*: Digestion
     - *Topic 4 (Physics)*: Heating and Cooling
     - *Topic 5 (Chemistry)*: Acid and Alkali
     - *Topic 6 (Biology)*: Plants
     - *Topic 7 (Physics)*: Engineering (Forces, Hooke's Law, Moments, Pressure)
     - *Topic 8 (Chemistry)*: Reaction of Metals
     - *Topic 9 (Physics)*: Speed
     - *Topic 10 (Biology)*: Interdependence
     - *Topic 11 (Physics)*: Space
   - Include data/experiment interpretation questions (variables, food tests, quadrat sampling, distance-time graphs) matching Coombe's Science assessment style.

3. **English (`curriculum/english.json`)**:
   - Ground questions and Cheat Sheets in Coombe's exact Year 8 set texts and units:
     - **Autumn**: *The Victorian Novel & the Gothic* (*'The Hound of the Baskervilles'* & *'The Curious Incident of the Dog in the Night-Time'*).
     - **Spring**: *Modernism & Social Change* (*'Journey's End'* by R.C. Sherriff, WWI War Poetry, Women's Rights, persuasive article writing).
     - **Summer**: *Shakespeare's 'Twelfth Night' & Comic Writing*.
   - Prepare Malak for Coombe's 3-part English assessment format: **Section A** (Multiple choice knowledge), **Section B** (PEEL reading analysis of an extract/poem), and **Section C** (Creative/Persuasive writing & SPaG).

4. **History (`curriculum/history.json`)**:
   - Follow Coombe's 5 Year 8 units and specific assessment foci:
     - *Life in Tudor England & Black Tudors* (John Blanke, Jacques Francis, Mary Fillis)
     - *The English Reformation* (Assessment 1 essay focus)
     - *The English Civil War & Oliver Cromwell* (Assessment 2 focus: interpretations of Black Tudors & Oliver Cromwell)
     - *The Industrial Revolution*
     - *The British Empire & Transatlantic Slave Trade* (Assessment 3 focus: source utility & interpretations).

5. **Geography (`curriculum/geography.json`)**:
   - Follow Coombe's exact 5 Year 8 units: *Wild Weather*, *Climate Change*, *Save Our Seas*, *Damage and Deforestation*, and *Tourism*.

6. **French (`curriculum/french.json`)**:
   - Follow Coombe's exact Year 8 sequence: *My Home & Town (Local area, modal verbs, directions)* → *House, Prepositions & Negatives* → *Hobbies & Free Time (Passé Composé with avoir/être)* → *Technology (3 tenses: present, perfect, future)* → *Fashion, Shopping & Francophone Music (adjective agreement, demonstratives, comparatives/superlatives)*.

7. **Latin (`curriculum/latin.json`)**:
   - Follow Coombe's Cambridge Latin Course (CLC Book II) Year 8 sequence:
     - *Infinitives, Irregular Verbs (`volo, nolo, possum`), Adjectives, Roman Britain & Boudica*
     - *Relative Clauses (`qui, quae, quod`), Imperfect of Irregular Verbs & King Cogidubnus*
     - *The Pluperfect Tense (`-eram, -eras, -erat`), All Tenses Recap & Fishbourne Palace*
     - *The Genitive Case ('of'), All Cases Revision (Nom, Acc, Gen, Dat) & Alexandria*
     - *Gender of Nouns/Adjectives, Glassmaking in Alexandria & Classical Mythology*.

8. **Computer Science (`curriculum/computer_science.json`)**:
   - Follow Coombe's 6 Year 8 units: *Inside a Computer (CPU, RAM/ROM, Secondary Storage)* → *Vibe Coding & UX Prototyping* → *Data Representation (Binary, Units, Binary Maths, Bitmap Images, Logic Gates)* → *Introduction to Python & Flowcharts* → *Artificial Intelligence & Machine Learning (AI Ethics, Turing Test, Image Recognition)* → *Media Vector Graphics*.

9. **Religion & Worldviews (`curriculum/religious_studies.json`)**:
   - Follow Coombe's Year 8 sequence: *Sikhi* → *Human Rights* → *Buddhism* → *Life After Death*, PLUS cumulative Year 7 recall (*Judaism, Christianity, Islam / 5 Pillars, Hindu Dharma*) which Coombe explicitly tests in Year 8 half-term assessments.

## 3. Tone & Tutoring Style (Gigi the Giraffe)
- Always use encouraging, clear, age-appropriate Year 8 explanations ("brave not perfect", celebrating effort and explaining *why* an answer works).
- After making any curriculum edits, always run `.agents/skills/curriculum-validator/scripts/validate_curriculum.py --sync`.
