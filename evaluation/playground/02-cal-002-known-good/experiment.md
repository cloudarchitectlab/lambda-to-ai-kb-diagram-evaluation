---
document_type: evaluation-record
authority_class: evidentiary
status: partial
---

# Experiment 02 — CAL-002 Known Good

- Input: known-good CAL-002 Mermaid architecture
- Preprocessor: SuperGemma4 plain-English translation
- Evaluator: existing Bedrock Knowledge Base evaluation flow
- Observed result: `PASS`

The translation retained the two-VPC topology, subnet segmentation, routing intent, peering, and security controls well enough for Bedrock to return the expected known-good result. This is the complex control case.

The Mermaid source is preserved as `source.mmd`. The original prompt, generated translation, Bedrock request, and raw response are not yet copied into this scaffold.
