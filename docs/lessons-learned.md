---
document_type: lessons-learned
authority_class: descriptive
status: draft
---

# Lessons Learned

## Current finding carried into CAL-005

LLM preprocessing is a trust boundary because it can lose or fabricate evidence.

The successful known-good experiments were necessary controls, but they did not demonstrate fidelity under contradiction. The mutation did. SuperGemma4 described the likely intended architecture instead of the actual edge, then added a two-account architecture absent from the Mermaid. Bedrock correctly rejected the invented statement but could not evaluate the missing routing evidence.

## Translation and evaluation fail independently

A downstream evaluator cannot recover evidence that never reaches it. Results must therefore distinguish:

1. source fidelity;
2. preprocessing fidelity; and
3. evaluator reasoning quality.

A correct conclusion about fabricated input does not validate the pipeline.

## Natural language can still be deterministic

The evaluator-facing format can be plain English without being generative. Fixed statements derived from a lossless internal fact model should make propositions explicit while preserving their source identity.

## Contradictions are evidence

The preprocessing layer must not clean up inconsistent diagrams. A declared route target and a conflicting graph edge are both observations. Their disagreement is information for Bedrock to reason over.

## Local proof should precede cloud packaging

The immediate uncertainty is parser capability, not Lambda architecture. Inspecting the official parser AST locally is the cheapest credible test. Lambda becomes useful only after the extraction contract is proven.

## Publishable case-study boundary

CAL-005 tells one focused story: a lossy LLM translation exposed an evidence-integrity problem, and deterministic preprocessing is tested as the narrow response. Recommendations, Terraform generation, and independent Terraform conformance remain later case studies.
