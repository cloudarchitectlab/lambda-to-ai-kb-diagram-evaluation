---
document_type: security-design
authority_class: descriptive
status: draft
---

# Security Design

## Security objective

Preserve the integrity and provenance of untrusted architecture evidence as it crosses from Mermaid source into AI-assisted evaluation.

## Primary trust boundary

The preprocessor is security-relevant because it controls what evidence the evaluator can see.

```text
Untrusted Mermaid
       |
       v
Deterministic parser and renderer  <-- evidence-integrity boundary
       |
       v
Untrusted rendered facts
       |
       +---- Governed CAL knowledge
       v
Bedrock evaluator
```

A readable summary is not necessarily a faithful representation. Evidence loss can hide real defects; fabrication can create false findings. Both are integrity failures even when the downstream evaluator behaves correctly.

## Controls

| Risk | Control | Validation |
| --- | --- | --- |
| Evidence loss | Required-field inventory and source-to-output assertions | Mutation fact survives end to end |
| Semantic normalization | Fixed renderer templates; no LLM preprocessing | Snapshot and exact-field comparison |
| Fabricated architecture | Render only extracted values | Every output fact maps to source fields |
| Prompt injection | Treat all labels and comments as inert data | Adversarial label fixture |
| Partial parsing | Fail closed on unsupported or ambiguous input | Negative parser tests |
| Parser supply-chain change | Pin package and lockfile; review upgrades | Re-run fixtures on every upgrade |
| Source ambiguity | Retain identifiers, membership, and provenance | Manual trace from fact to Mermaid element |
| Excess cloud authority | Begin locally; if deployed, Lambda gets no infrastructure mutation permissions | IAM review |

## Lambda boundary

If local validation succeeds, a later Lambda may read an input artifact and write extracted evidence. It should require no Bedrock authority unless orchestration explicitly demands it, and no permissions to modify architecture, Terraform, repositories, or deployed resources.

## Residual limitations

The official parser may not expose every syntax detail needed by the CAL conventions. Fixed prose can still be misleading if the intermediate fact model is incomplete. A passing parser test proves fidelity only for the supported syntax and fixtures, not for arbitrary Mermaid.
