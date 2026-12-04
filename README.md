# SafeCompanion-SafeCompanion evals folder (Team 11, Berkeley PM)

Purpose: every number on the slides should trace to a file here.

00_C_messages_en.csv                 The 50 held-out C messages (English). Input for every system.
01_human_labels_C_zoey.csv           Manual labels by Zoey, following labeling guide v0.2.
                                     Final values (C09 tier 2; C19 and C35 tier 1 by team decision).
02_llm_C_claude.csv                  Tier output for C01-C50 from Claude (chat interface).
02_llm_C_gemini.csv                  Tier output for C01-C50 from Gemini (chat interface).
02_llm_C_chatgpt.csv                 Tier output for C01-C50 from ChatGPT (chat interface).
03_agreement_summary.csv             Each system vs the human labels (tier agreement, disagreements).
04_reference_C_v1_before_team_changes.csv   Reference built from LLM agreement + team decisions (v1).
04_reference_C_revised.csv           Same, after C19 and C35 were changed by team decision.
05_labels_AB_dev_sets.csv            Dev sets A and B (used for tuning; not an independent test).
06_rules_frozen_v0.3.py              Keyword rule layer used for all rule results.
07_labeling_guide_v0.1.txt / v0.2.txt  Labeling definitions (v0.2 adds the four boundary decisions).
08_rules_results.txt                 Rule results on A, B, and held-out C.
09_live_test_log.csv                 Live API tests (what was recorded so far; gaps are listed).

Important limits:
- The reference labels are not an independent human annotation. They come from LLM agreement
  plus team decisions. Use the human labels (01) for accuracy-style comparison.
- The human labeler had seen LLM labels before labeling. Say so in the report.
- The live test log is incomplete. Repeated runs and some Tier 2 retests are still to do.
- The model does not accept a temperature setting, so consistency is checked by repeating runs.
