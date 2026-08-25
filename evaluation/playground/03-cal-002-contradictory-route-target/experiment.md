---
document_type: evaluation-record
authority_class: evidentiary
status: partial
---

# Experiment 03 — CAL-002 Contradictory Route Target

## Controlled mutation

Known-good edge:

```mermaid
SharedPrivateRT -.->|"Peer route target"| Peering
```

Mutated edge:

```mermaid
SharedPrivateRT -.->|"Peer route target"| SharedNATGateway
```

The route-table node label continued to declare `10.20.11.0/24 → VPC Peering`. The fixture therefore contained a deliberate contradiction between descriptive node content and graph topology.

## Observed preprocessing behavior

SuperGemma4 normalized the architecture into a prose description of valid cross-VPC peer routing. The actual incorrect edge did not survive. The translation also asserted that the infrastructure used two AWS accounts, although the Mermaid established two VPCs and did not establish two accounts.

## Observed evaluator behavior

Bedrock correctly failed the fabricated two-account claim against governed CAL knowledge. It did not see or report the intended routing defect because that evidence was absent from its input.

## Assessment

- Evidence loss: confirmed in the captured translation observation.
- Evidence fabrication: confirmed in the captured translation observation.
- Actual mutation detected by Bedrock: no.
- Downstream evaluator failure: not the primary cause; it evaluated altered evidence.

The mutated Mermaid source is preserved as `source.mmd`. The original prompt, generated translation, Bedrock request, and raw response are not yet copied into this scaffold.
