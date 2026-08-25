---
document_type: evaluation-record
authority_class: evidentiary
status: partial
---

# Experiment 01 — CAL-001 Known Good

- Input: known-good CAL-001 Mermaid architecture
- Preprocessor: SuperGemma4 plain-English translation
- Evaluator: existing Bedrock Knowledge Base evaluation flow
- Observed result: `PASS`

The translation retained the material networking and security facts well enough for Bedrock to return the expected known-good result. This is a control observation, not proof that LLM translation is lossless.

The Mermaid source is preserved as `source.mmd`. The original prompt, generated translation, Bedrock request, and raw response are not yet copied into this scaffold.
