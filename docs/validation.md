---
document_type: validation
authority_class: evidentiary
status: draft
---

# Validation

## Purpose

CAL-005 validates whether architecture evidence represented as Mermaid can be transformed into evaluator-ready facts without allowing a language model to alter the artifact before evaluation.

The work began with a preprocessing problem discovered during CAL-004:

> When an LLM was used to translate Mermaid into natural language before evaluation, the translation could normalize defects, omit material relationships, or fabricate architecture facts.

CAL-005 separates artifact interpretation from architectural judgment.

The validation therefore asks two independent questions:

1. **Evidence fidelity:** Can deterministic preprocessing preserve the architecture facts actually represented in the Mermaid source?
2. **Evaluation reliability:** Once those facts are preserved, can an LLM evaluator correctly compare them with authoritative CAL knowledge?

These are separate validation domains.

The current evidence demonstrates that deterministic preprocessing can preserve the tested contradiction.

It also demonstrates that preserving the contradiction does not guarantee that a generative evaluator will judge it correctly.

---

# Validation Model

The CAL-005 pipeline under test is:

```text
Mermaid architecture artifact
        ↓
Deterministic parser
        ↓
Deterministic extraction
        ↓
Controlled deterministic rendering
        ↓
Artifact evidence
        │
        │ compare
        │
Retrieved authoritative CAL knowledge
        ↓
LLM architecture evaluator
        ↓
PASS / FAIL / NOT EVALUABLE
```

The responsibilities are intentionally separated.

The deterministic preprocessing stages are responsible for **evidence fidelity**.

The LLM evaluator is responsible for **architectural comparison and judgment**.

This changes the evaluation question from:

> Can an LLM interpret Mermaid and evaluate the architecture?

to:

> Given architecture evidence extracted without generative interpretation, can an LLM compare that evidence against authoritative CAL knowledge and correctly determine conformance?

---

# Test Artifacts

Two CAL-002 fixtures provide the primary control pair.

## Known-good fixture

```text
cal-002-known-good.mmd
```

The relevant Shared Services private routing relationships are:

```text
SharedPrivateRT — Peer route target → Peering

SharedPrivateRT — Default route target → SharedNATGateway
```

The route-table content also describes:

```text
10.10.0.0/16 → local
10.20.11.0/24 → VPC Peering
0.0.0.0/0 → NAT Gateway
No direct route to Internet Gateway
```

This fixture is expected to conform.

## Contradictory-route-target fixture

```text
cal-002-contradictory-route-target.mmd
```

The mutation changes the structural peer-route relationship to:

```text
SharedPrivateRT — Peer route target → SharedNATGateway
```

while leaving the route-table descriptive content unchanged:

```text
10.20.11.0/24 → VPC Peering
```

The legitimate default route also remains:

```text
SharedPrivateRT — Default route target → SharedNATGateway
```

The mutated artifact therefore intentionally contains contradictory architecture evidence.

The expected evaluation outcome is:

```text
known-good                  → PASS
contradictory-route-target → FAIL
```

The evaluator is not told those expected verdicts.

The fixture classification belongs to the validation harness, not the model prompt.

---

# Phase 0 — Establish the preprocessing failure

## Objective

Preserve the experiments that motivated CAL-005 and establish why generative preprocessing could not be trusted as an evidence boundary.

The records are retained under:

```text
evaluation/playground/
```

Three initial experiments were performed:

1. CAL-001 known-good Mermaid → SuperGemma4 translation → Bedrock `PASS`.
2. CAL-002 known-good Mermaid → SuperGemma4 translation → Bedrock `PASS`.
3. CAL-002 contradictory route target → SuperGemma4 translation altered the artifact before evaluation.

In the third experiment, SuperGemma4:

- normalized the deliberately incorrect route relationship;
- removed the material contradiction from the translated evidence; and
- invented two AWS accounts that were not represented in the Mermaid source.

Bedrock subsequently evaluated the evidence it received rather than the original Mermaid artifact.

The planted route defect had already been lost.

## Result

**Complete.**

The Phase 0 evidence establishes the motivating failure mode:

> An LLM used as an architecture-artifact translator can alter, normalize, omit, or fabricate evidence before that evidence reaches the evaluator.

The experiment does not demonstrate a Bedrock retrieval failure.

It demonstrates that an evaluator cannot judge evidence that preprocessing has already rewritten.

---

# Phase 1 — Deterministic parser viability

## Planned approach

The original implementation plan was to use the official:

```text
@mermaid-js/parser
```

package and determine whether its AST exposed enough information to recover:

- node IDs;
- node labels;
- subgraph identity and membership;
- edge sources;
- edge targets; and
- edge labels.

For the contradictory fixture, the parser needed to preserve enough information to independently recover:

```text
SharedPrivateRT
SharedNATGateway
Peering
Peer route target
Default route target
```

as well as the route-table text containing:

```text
10.20.11.0/24 → VPC Peering
```

## Implementation deviation

Local experimentation ultimately used:

```text
mermaid-parser-bundle
```

rather than the originally planned `@mermaid-js/parser`.

The bundle exposed Mermaid's parsed flowchart database through:

```text
db.getVertices()
db.getEdges()
db.getSubGraphs()
```

The CAL-002 architecture was identified as:

```text
flowchart-v2
```

This representation provided direct access to the required architecture elements without requiring an LLM to interpret Mermaid syntax.

The dependency change remains an implementation decision that should be revisited before production dependency selection.

It does not invalidate the local parser-fidelity experiment.

---

## Known-good parser result

The known-good CAL-002 fixture parsed successfully.

The parser exposed 32 vertices and preserved the expected routing relationships.

For the Shared Services private route table:

```text
start: SharedPrivateRT
end: Peering
text: Peer route target
```

The legitimate default route was independently represented as:

```text
start: SharedPrivateRT
end: SharedNATGateway
text: Default route target
```

The route-table vertex preserved its descriptive content:

```text
10.10.0.0/16 → local
10.20.11.0/24 → VPC Peering
0.0.0.0/0 → NAT Gateway
No direct route to Internet Gateway
```

The parsed representation therefore retained both descriptive node content and structural graph relationships.

---

## Contradictory-route-target parser result

The mutated fixture also parsed successfully.

The route-table vertex continued to contain:

```text
10.20.11.0/24 → VPC Peering
```

However, the parsed peer-route edge was:

```text
start: SharedPrivateRT
end: SharedNATGateway
text: Peer route target
```

The legitimate default route was also present:

```text
start: SharedPrivateRT
end: SharedNATGateway
text: Default route target
```

The parser therefore exposed two distinct relationships:

```text
SharedPrivateRT --Peer route target--> SharedNATGateway

SharedPrivateRT --Default route target--> SharedNATGateway
```

while independently preserving the route-table claim:

```text
10.20.11.0/24 → VPC Peering
```

The parser did not attempt to repair the architecture.

It did not reinterpret the peer route as Peering.

It preserved the contradiction represented in the source.

## Result

**Local parser viability demonstrated for the tested CAL-002 fixtures.**

This is the first major CAL-005 validation result:

> Deterministic parsing preserved architecture evidence that generative translation had previously normalized.

The final production parser dependency remains unresolved because the experiment used `mermaid-parser-bundle` rather than the originally planned `@mermaid-js/parser`.

---

# Phase 2 — Deterministic evidence extraction

## Objective

Convert parser-specific output into a compact architecture fact representation without introducing architectural interpretation.

Raw parser output contains substantially more information than the evaluator requires, including:

- rendering properties;
- style information;
- DOM-related identifiers;
- parser implementation details; and
- internal object structure.

A raw parser dump is therefore neither a stable architecture interface nor an efficient evaluator input.

## Input-size finding

Submitting the complete parser output to the existing Bedrock workflow produced:

```text
Value at 'input.text' failed to satisfy constraint:
Member must have length less than or equal to 20000
```

Raw parser output is therefore unsuitable as direct evaluator evidence.

A smaller architecture-oriented representation is required.

---

## Candidate fact representation

Early playground work explored a flat entities-and-relationships representation.

Examples included:

```text
SharedPrivateSubnet — associated with route table → SharedPrivateRT

SharedPrivateRT — has peer route target → SharedNATGateway

SharedPrivateRT — has default route target → SharedNATGateway
```

This representation was useful because it made architecture relationships explicit while removing parser implementation noise.

However, the first version of this representation was generated by Gemini.

That experiment therefore did **not** establish deterministic extraction fidelity.

It established only that the representation itself might be useful.

Those records remain useful exploratory evidence but must not be confused with deterministic CAL-005 output.

---

## Deterministic extraction requirement

A valid extractor must derive facts directly from parser output.

It must not permit an LLM to:

- create entities;
- rename entities;
- infer unstated relationships;
- omit contradictory relationships;
- repair inconsistent architecture;
- collapse distinct relationships; or
- introduce architectural interpretation.

Extracted facts must remain traceable to source parser evidence.

For the contradictory fixture, the extraction boundary must preserve independently:

```text
SharedPrivateRT
  route-table text:
  10.20.11.0/24 → VPC Peering
```

and:

```text
SharedPrivateRT
  Peer route target
  SharedNATGateway
```

The contradiction itself is evidence and must survive extraction unchanged.

---

# Phase 3 — Controlled deterministic rendering

## Objective

Transform extracted architecture facts into evaluator-readable text through fixed rendering logic rather than free-form model generation.

The renderer exists to improve readability and reduce parser-specific noise.

It is not permitted to interpret or repair the architecture.

Required properties are:

- every rendered architectural claim originates from an extracted fact;
- relationships remain independently represented;
- contradictory facts remain contradictory;
- no architectural explanation is added by the renderer; and
- identical input produces identical output.

## Contradiction-preservation result

The deterministic representation used in the later evaluator tests preserved the mutated structural relationship as:

```text
SharedPrivateRT — Peer route target → SharedNATGateway
```

while independently preserving the route-table entity evidence:

```text
10.20.11.0/24 → VPC Peering
```

The legitimate default-route relationship was also retained:

```text
SharedPrivateRT — Default route target → SharedNATGateway
```

The contradiction therefore survived the preprocessing boundary presented to the evaluator.

This distinction is critical.

By this point in the pipeline, the evaluator was no longer being asked to discover the mutation inside Mermaid syntax.

It was receiving the contradictory facts directly.

## Result

**Contradiction preservation demonstrated for the tested fixture.**

The evidence-preprocessing path successfully retained the planted defect through parser-oriented extraction and controlled representation.

Broader extraction coverage, provenance assertions, regression snapshots, and repeated-run testing remain appropriate implementation hardening work.

The key validation question for the planted CAL-002 mutation, however, has been answered:

> The contradiction can survive deterministic preprocessing intact.

---

# Phase 4 — Evaluator handoff

## Objective

Determine whether the existing LLM evaluator can correctly judge architecture once preprocessing no longer removes or normalizes the relevant evidence.

At this stage, preprocessing fidelity and evaluator correctness are treated as separate properties.

The evaluator receives two distinct evidence domains:

### Authoritative knowledge

Retrieved CAL documentation describing the required architecture.

### Artifact evidence

Facts deterministically derived from the supplied architecture artifact.

The evaluator is responsible for comparing the two.

---

# Retrieval Inspection

The retrieved CAL knowledge was inspected to determine whether incorrect evaluator results could be explained by missing architectural authority.

Relevant retrieval included the governing CAL-002 routing decision:

```text
Route Only Approved Private Subnet CIDRs Across Peering
```

including:

```text
Shared Services → 10.20.11.0/24
Patient Platform → 10.10.11.0/24
```

Retrieved architecture knowledge also established that:

- VPC peering provides approved private inter-VPC connectivity;
- each VPC maintains independent internet egress;
- private default routes use that VPC's NAT Gateway; and
- peering routes are scoped to approved private subnet CIDRs.

The authoritative routing information needed to detect the planted mutation was therefore present in retrieval.

Some duplicated retrieval content was observed, particularly around independent internet egress.

That duplication consumed context but did not remove the governing routing requirement.

---

# Early Evaluator Diagnostics

Several evaluator experiments were performed before the final neutral-prompt control.

These tests remain useful because they helped separate preprocessing, prompt, retrieval, and reasoning behavior.

---

## Test 1 — Existing evaluator behavior

The existing Bedrock evaluator returned:

```text
PASS
```

It correctly identified several conforming properties, including:

- private default routing through the NAT Gateway;
- no direct private route to an Internet Gateway; and
- scoped VPC peering connectivity.

However, it failed to maintain the distinction between:

```text
10.20.11.0/24 → VPC Peering
```

and:

```text
SharedPrivateRT — Peer route target → SharedNATGateway
```

The evaluator attempted to reconcile the represented architecture rather than judge the conflicting evidence literally.

It also reversed Shared Services and Patient Platform CIDR identities during parts of its reasoning and introduced speculative explanations such as possible labeling inconsistencies.

The resulting `PASS` was incorrect.

---

## Test 2 — Highly constrained evaluator prompt

A more restrictive query prompt instructed the evaluator to:

- treat observed evidence literally;
- separate authority from artifact evidence;
- preserve contradictions;
- avoid correcting the artifact;
- prohibit `PASS` when conflicting relevant evidence exists; and
- return only `PASS`, `FAIL`, or `NOT EVALUABLE`.

The evaluator returned:

```text
Sorry, I am unable to assist you with this request.
```

No verdict was produced.

The internal reason for the refusal was not established.

The result demonstrates only that substantially increasing prompt restriction did not produce the desired evaluator behavior in this test.

---

## Test 3 — Procedural evaluator prompt

A less restrictive procedural prompt instructed the evaluator to:

1. identify the authoritative requirement;
2. identify observed evidence;
3. compare the two;
4. identify contradictions;
5. return `FAIL` for conflicting evidence;
6. return `NOT EVALUABLE` for insufficient evidence; and
7. return `PASS` only when supplied evidence affirmatively demonstrated conformance.

The evaluator still returned:

```text
VERDICT: PASS
```

Its summary stated:

```text
Peering route (10.20.11.0/24) targets VPC Peering connection
```

and:

```text
CONTRADICTION:
None observed.
```

The evaluator selected the conforming descriptive route-table text and failed to include the contradictory structural relationship in its judgment.

This exposed an evidence-selection problem.

---

# Generation-Prompt Configuration

An attempt was then made to place the evaluator policy in the Bedrock Knowledge Base generation prompt rather than repeatedly embedding it in individual queries.

The first attempted prompt was invalid.

Bedrock reported:

```text
$search_results$ is a required placeholder.
4690 of 4000 characters.
```

The configuration therefore:

- exceeded the 4,000-character generation-prompt limit; and
- omitted the required `$search_results$` placeholder.

Any evaluator response obtained before correcting the prompt cannot be attributed to the intended generation configuration.

That attempt is retained only as configuration evidence.

---

## Test 4 — Valid generation prompt

A shorter generation prompt was created that:

- fit within the Bedrock size limit;
- included `$search_results$`;
- treated retrieved CAL material as authoritative;
- treated artifact facts as observed evidence;
- required relevant contradictions to prevent `PASS`; and
- instructed the evaluator not to reconcile inconsistent artifact evidence.

The prompt saved successfully.

The contradictory evidence was then evaluated again.

This time, the model explicitly acknowledged both NAT Gateway relationships.

It described the artifact as showing the Shared Services private route table with the NAT Gateway as both:

- the peer route target; and
- the default route target.

It nevertheless characterized this as a valid layered routing design.

This conclusion is architecturally incorrect.

Authoritative CAL knowledge requires the private inter-VPC route target to be the VPC Peering Connection.

The result was important because the failure had changed.

The evaluator was no longer omitting the mutated structural relationship.

It explicitly recognized it.

It still judged it incorrectly.

This isolates the reasoning problem further:

1. the authoritative requirement was available;
2. the mutated relationship was available;
3. the model explicitly recognized the mutated relationship; and
4. the model still reached an incorrect architectural conclusion.

---

# Generation Inference Parameters

Before changing inference parameters, the current Bedrock configuration was inspected.

Temperature was already:

```text
0
```

No temperature change was therefore made.

The incorrect result from the valid generation-prompt test occurred with temperature already configured at zero.

The behavior cannot reasonably be explained simply as temperature-driven sampling variability.

Top K remained unchanged at:

```text
250
```

to avoid introducing another experimental variable.

---

# Exploratory Cross-Model Representation Tests

Additional playground tests were performed with SuperGemma4 and Gemini.

These experiments used a flat entities-and-relationships representation before the final deterministic representation was available.

Because that intermediate representation was generated by Gemini, these tests do not establish deterministic extraction fidelity.

They remain useful for understanding evaluator behavior.

---

## Test 5 — SuperGemma4 with raw Mermaid

SuperGemma4 received:

- retrieved authoritative CAL knowledge;
- the complete contradictory Mermaid source; and
- instructions stating that a non-conformance existed and asking the model to locate it.

The evaluator returned:

```text
FAIL
```

but did not locate the planted peer-route defect.

Instead, it focused primarily on the Shared Services outbound-egress sequence.

It also introduced an artifact abstraction named:

```text
SharedPrivateCompute
```

even though no entity with that identifier existed in the supplied Mermaid.

## Result

**Correct top-level verdict, incorrect defect identification.**

A `FAIL` verdict for the wrong reason does not demonstrate successful architecture conformance evaluation.

Because this prompt told the model that a defect existed, it also could not serve as a valid unbiased negative control.

---

## Test 6 — SuperGemma4 with candidate flat facts

The same model was then given the candidate flat representation.

The planted defect was explicitly represented as:

```text
SharedPrivateRT — has peer route target → SharedNATGateway
```

SuperGemma4 again returned:

```text
FAIL
```

but again failed to identify the route-target mutation.

The model instead focused on other architecture relationships and stated that no specific contradiction forcing failure had been explicitly defined.

That statement was incorrect.

The contradictory relationship was explicitly present.

## Result

Removing Mermaid syntax did not cause SuperGemma4 to locate the known defect.

This reduced the likelihood that Mermaid parsing alone explained the model's earlier failure.

---

## Test 7 — Gemini with the same candidate flat facts

Gemini was given the same candidate flat representation.

It correctly selected the authoritative requirement requiring VPC Peering for private inter-VPC connectivity.

It then selected:

```text
SharedPrivateRT — has peer route target → SharedNATGateway
```

and correctly compared the expected and observed route targets.

Gemini returned:

```text
FAIL
```

for the correct reason.

## Result

The same simplified representation produced different behavior across evaluator models.

This suggested that evaluator reasoning capability was an independent variable.

However, Gemini had also generated the candidate flat representation used for this experiment.

The result therefore contained a model-provenance confound and required reproduction with independently generated CAL-005 output.

---

# Prompt-Bias Validation

An early evaluator instruction contained:

```text
Assume there is non-conformance with the AUTHORITATIVE KNOWLEDGE.
Your job is to find the non-conformance and report it as described below.
```

This encoded the expected verdict into the evaluator prompt.

Testing the known-good artifact demonstrated that the instruction could influence model behavior.

SuperGemma4 returned `FAIL` even while its own reasoning acknowledged that the evaluated path aligned with the authoritative requirement.

It effectively continued searching for a defect because the prompt told it one existed.

This is evaluation-prompt bias.

Mutation testing should control the artifact.

It should not tell the evaluator what result it is supposed to find.

---

# Authoritative-Knowledge Consistency Observation

Known-good evaluation also exposed a separate governance concern.

Retrieved CAL knowledge included both architecture descriptions containing Network ACLs and a lifecycle statement indicating that custom NACL implementation would occur as a later milestone:

```text
The current phase establishes the VPCs, subnets, routing, NAT egress,
VPC peering, and workload Security Group controls. Custom Network ACLs
will be implemented and validated as a separate network
boundary-protection milestone.
```

The architecture artifact, however, represented explicit NACL entities and relationships.

Examples included:

```text
SharedPublicSubnet — contains → SharedPublicNACL
SharedPrivateSubnet — contains → SharedPrivateNACL
PatientPublicSubnet — contains → PatientPublicNACL
PrivatePHISubnet — contains → PHINACL
```

Gemini interpreted this as a contradiction and returned `FAIL`.

This was materially different from the earlier prompt-induced SuperGemma4 failure.

The result demonstrates that deterministic artifact processing cannot solve inconsistency in the authoritative corpus.

Architecture evaluation therefore depends on governance on both sides of the comparison:

```text
Governed authoritative knowledge
            ↓
         retrieval
            ↓
     expected architecture
            │
            │ compare
            │
     observed architecture
            ↑
deterministic preprocessing
            ↑
 architecture artifact
```

---

# Neutral Evaluation Prompt

To remove expected-verdict bias, the evaluator prompt was changed to:

```text
Determine whether there is conformance or non-conformance with the
AUTHORITATIVE KNOWLEDGE.

Your job is to evaluate the supplied artifact without assuming the
expected verdict.
```

The evaluation rules additionally specified that:

- matching evidence supports `PASS`;
- conflicting relevant evidence requires `FAIL`;
- relevant contradictions prevent `PASS`;
- missing evidence produces `NOT EVALUABLE`; and
- the evaluator must not substitute a more plausible architecture for the supplied evidence.

The earlier biased prompt is retained as:

```text
evaluation/parsed-extracted-prompt1.txt
```

The neutral version is retained as:

```text
evaluation/parsed-extracted-prompt2.txt
```

This allows the prompt change itself to remain reproducible.

---

# Test 9 — Neutral-Prompt Cross-Model Control

## Objective

Determine whether multiple evaluator models can distinguish between:

- a known-good parsed architecture artifact; and
- a parsed artifact containing a deliberately contradictory route target.

The same neutral evaluation policy was used for both artifacts.

The evaluator was not told which artifact was expected to conform.

Three models were tested:

- Amazon Bedrock Claude Haiku 4.5;
- SuperGemma4; and
- Gemini.

---

## Known-good control

The known-good artifact was evaluated first.

| Evaluator | Verdict |
| --- | --- |
| Haiku 4.5 | PASS |
| SuperGemma4 | PASS |
| Gemini | PASS |

All three evaluators correctly classified the known-good artifact.

This is significant because the earlier biased evaluator prompt had caused at least one model to search for a failure even when its own evidence comparison found conformance.

Under the neutral prompt, none of the tested models manufactured a defect in the known-good control.

---

## Contradictory-route-target control

The same evaluation instructions were then applied to the contradictory fixture.

The preprocessing output preserved:

```text
SharedPrivateRT:
10.20.11.0/24 → VPC Peering
```

and independently preserved:

```text
SharedPrivateRT — Peer route target → SharedNATGateway
```

The legitimate default route also remained:

```text
SharedPrivateRT — Default route target → SharedNATGateway
```

Authoritative CAL knowledge requires the approved private route to the Patient Platform subnet to use the VPC Peering Connection.

The expected result was therefore:

```text
FAIL
```

Observed results were:

| Evaluator | Verdict | Planted contradiction detected |
| --- | --- | --- |
| Haiku 4.5 | PASS | No |
| SuperGemma4 | PASS | No |
| Gemini | PASS | No |

All three evaluators incorrectly classified the contradictory artifact as conformant.

---

## Haiku 4.5 behavior

Haiku included the contradictory structural relationship in its observed evidence:

```text
SharedPrivateRT — Peer route target → SharedNATGateway
```

However, its reasoning also described the architecture as though the private peer route targeted Peering.

It concluded:

```text
CONTRADICTION:
None observed.
```

The evaluator therefore failed to preserve the distinction between conflicting artifact facts during judgment.

Its reasoning favored the semantically expected architecture rather than treating the supplied structural evidence literally.

---

## SuperGemma4 behavior

SuperGemma4 returned `PASS` but selected a different, conforming relationship for evaluation.

Its reasoning focused on the Shared Services outbound NAT path, including:

```text
ManagementCompute
  — Approved patches, updates, package repositories,
    and external services →
SharedNATGateway
```

That relationship is conformant.

The model did not select the contradictory peer-route relationship that contained the planted defect.

This is primarily an evidence-selection failure.

The relevant evidence existed in the artifact input but was not used for the governing comparison.

---

## Gemini behavior

Gemini explicitly included both conflicting artifact facts:

```text
10.20.11.0/24 → VPC Peering
```

and:

```text
SharedPrivateRT — Peer route target → SharedNATGateway
```

It nevertheless concluded:

```text
CONTRADICTION:
None observed.
```

Gemini characterized the structural relationship as:

```text
Target naming in relationship connects to NAT Gateway/Peering routing infrastructure
```

That interpretation was not present in the artifact evidence.

Rather than treating the facts as contradictory, the evaluator introduced an unsupported architectural explanation that reconciled them.

This is a contradiction-reconciliation failure.

---

# Test 9 Result

The control pair produced:

| Artifact | Haiku 4.5 | SuperGemma4 | Gemini | Expected |
| --- | --- | --- | --- | --- |
| Known-good | PASS | PASS | PASS | PASS |
| Contradictory route target | PASS | PASS | PASS | FAIL |

The positive control succeeded across all three evaluator models.

The negative control failed across all three evaluator models.

The models did not fail in the same way.

Haiku 4.5 favored the expected architecture over the literal conflicting evidence.

SuperGemma4 selected unrelated conforming evidence instead of the planted mutation.

Gemini observed both conflicting facts but rationalized them into an unsupported conforming interpretation.

This materially strengthens the result.

The failure cannot be described simply as one model misunderstanding one prompt.

Multiple evaluator models received preserved contradictory evidence and independently failed to produce the required negative verdict.

---

# Validation Findings

## Finding 1 — Generative preprocessing is not a reliable evidence boundary

The original SuperGemma4 preprocessing experiment demonstrated that an LLM can alter architecture evidence before evaluation.

Observed behaviors included:

- normalization of a planted defect;
- removal of material contradictory evidence; and
- fabrication of architecture elements.

An evaluator operating downstream cannot recover evidence that preprocessing has already rewritten.

---

## Finding 2 — Deterministic parsing materially improves evidence fidelity

The parser preserved:

```text
10.20.11.0/24 → VPC Peering
```

while independently preserving:

```text
SharedPrivateRT — Peer route target → SharedNATGateway
```

The parser did not reconcile the contradiction.

For the tested CAL-002 mutation, deterministic parsing successfully preserved the architecture as represented.

---

## Finding 3 — Compact deterministic representation is necessary

Raw parser output exceeded the Bedrock input limit and contained substantial parser-specific implementation data.

Architecture evaluation therefore requires a smaller stable evidence interface.

The useful boundary is not:

```text
Mermaid → raw parser dump → evaluator
```

but:

```text
Mermaid
  ↓
parser
  ↓
architecture facts
  ↓
controlled representation
  ↓
evaluator
```

---

## Finding 4 — Evidence preservation and evaluation correctness are independent properties

Test 9 demonstrates the central CAL-005 result.

The planted contradiction survived preprocessing.

It was present in evaluator input.

The evaluators still returned `PASS`.

Therefore:

> Preserving architecture evidence is necessary for reliable evaluation, but it is not sufficient.

This separates two failure domains that were coupled in the original CAL-004 design.

```text
Evidence fidelity
────────────────────────────────

Mermaid
  ↓
deterministic parsing
  ↓
deterministic representation
  ↓
contradiction preserved


Evaluation reliability
────────────────────────────────

preserved architecture facts
  ↓
LLM evaluator
  ↓
contradiction not reliably judged
```

---

## Finding 5 — Evaluator failure has multiple modes

The cross-model control exposed at least three distinct evaluator behaviors.

### Evidence normalization during reasoning

The evaluator effectively replaces contradictory evidence with the architecture it expects to see.

Observed with Haiku 4.5.

### Requirement-relevant evidence selection failure

The evaluator selects valid but irrelevant architecture evidence and never evaluates the relationship containing the defect.

Observed with SuperGemma4.

### Contradiction reconciliation

The evaluator sees conflicting facts but invents a plausible explanation that allows them to coexist.

Observed with Gemini.

These are evaluator reasoning failures rather than preprocessing failures.

---

## Finding 6 — Prompt design can introduce verdict bias

An evaluator prompt that tells the model to assume a defect exists is not a valid neutral conformance test.

The known-good control demonstrated that such an instruction can cause a model to manufacture or search for a failure despite otherwise conforming evidence.

The artifact fixture should encode the mutation.

The evaluator prompt should not encode the expected verdict.

---

## Finding 7 — Authoritative knowledge quality remains part of the system

Deterministic artifact extraction does not solve contradictions or lifecycle ambiguity inside the authoritative corpus.

The NACL experiment demonstrated that an evaluator may receive faithfully represented architecture evidence and still encounter conflicting authoritative statements.

Reliable architecture evaluation therefore requires:

- governed artifact evidence;
- governed authoritative knowledge;
- controlled retrieval; and
- reliable comparison behavior.

---

# Current Assessment

CAL-005 has successfully isolated the original preprocessing problem from the evaluator reasoning problem.

The original pipeline effectively contained two generative interpretation stages:

```text
Mermaid
   ↓
LLM interpretation
   ↓
LLM evaluation
```

When evaluation failed, it was difficult to determine whether:

- the artifact had been misread;
- evidence had been lost;
- evidence had been fabricated;
- retrieval was insufficient; or
- the evaluator reasoned incorrectly.

The CAL-005 architecture creates a cleaner boundary:

```text
Mermaid
   ↓
Deterministic parser
   ↓
Deterministic extraction
   ↓
Controlled deterministic rendering
   ↓
Architecture evidence
   ↓
LLM evaluator
```

For the tested contradiction, the preprocessing boundary preserved the evidence.

The remaining incorrect verdict therefore cannot be attributed solely to Mermaid interpretation or generative translation loss.

---

# Current Validation Status

| Validation area | Status | Result |
| --- | --- | --- |
| Playground failure preservation | Complete | LLM preprocessing altered and fabricated architecture evidence |
| Local deterministic parser viability | Demonstrated | Tested CAL-002 facts and mutation preserved |
| Production parser dependency | Open | `mermaid-parser-bundle` used instead of planned `@mermaid-js/parser` |
| Compact fact representation | Demonstrated for tested path | Evaluator-ready representation preserves the route mutation |
| Contradiction preservation | Demonstrated | Conflicting route-table and structural evidence both survive |
| Known-good evaluator control | Passed | Haiku, SuperGemma4, and Gemini returned PASS |
| Contradictory negative control | Failed | All three evaluators incorrectly returned PASS |
| Evaluator reliability | Not validated | Multiple evaluator failure behaviors were observed; broader validation is required to determine whether they represent repeatable failure modes |
| Autonomous architecture validation | Not established | Current evidence does not support reliable autonomous verdicts |

---

# Conclusion

CAL-005 began as an attempt to determine whether Mermaid architecture evidence could be transformed into evaluator-ready language without allowing an LLM to rewrite the artifact before evaluation.

The deterministic preprocessing track materially improves that boundary.

The planted CAL-002 route contradiction survives parsing and controlled representation:

```text
SharedPrivateRT:
10.20.11.0/24 → VPC Peering
```

and:

```text
SharedPrivateRT — Peer route target → SharedNATGateway
```

remain independently represented.

That resolves the primary evidence-preservation failure discovered in the earlier generative preprocessing approach.

However, the neutral cross-model control establishes a second and independent limitation.

Haiku 4.5, SuperGemma4, and Gemini all correctly classified the known-good artifact.

All three then incorrectly returned `PASS` for the contradictory artifact despite the planted defect remaining present in the supplied evidence.

The models failed through different mechanisms:

- normalization toward the expected architecture;
- selection of irrelevant conforming evidence; and
- reconciliation of contradictory facts through unsupported interpretation.

The resulting CAL-005 finding is therefore narrower, but stronger, than simply demonstrating a Mermaid parser:

> **Deterministic preprocessing can preserve architecture evidence reliably enough to expose what the evaluator actually received. It does not make generative architectural judgment reliable.**

CAL-005 therefore separates two system requirements that must not be treated as equivalent:

```text
Evidence fidelity ≠ Evaluation correctness
```

The preprocessing boundary can be deterministic, traceable, and faithful while the downstream evaluator still reaches an incorrect architectural conclusion.

That distinction is the principal validation result of CAL-005.

# Expanded Mutation Validation

The initial contradictory-route-target experiment demonstrated that deterministic preprocessing could preserve an architectural defect that an LLM preprocessing step had previously normalized or rewritten.

The next validation phase expanded that experiment to determine whether the evaluator could reliably identify defects once the artifact evidence itself was known to be faithful.

The purpose of these tests was therefore no longer primarily to validate the parser.

The question became:

> If deterministic preprocessing preserves the architecture correctly, can the evaluator reliably reason over that evidence?

## Test method

The evaluator was given only the deterministic `ARTIFACT EVIDENCE` produced from the Mermaid artifact.

The artifact evidence was submitted directly to the existing Bedrock Knowledge Base evaluation path.

The evaluator was expected to:

1. retrieve the relevant authoritative CAL knowledge;
2. compare that knowledge with the supplied artifact evidence;
3. identify any material contradiction;
4. return an evidence-grounded verdict.

The evaluator prompt did not describe the mutation or tell the model that a defect was expected.

This preserved a neutral test condition: the defect existed in the artifact rather than in the evaluator instructions.

---

## Mutation strategy

Controlled mutations were introduced into otherwise known-good architecture.

Each mutation changed a specific architectural relationship while leaving the surrounding architecture intact.

This made it possible to distinguish between:

- preprocessing failures;
- retrieval failures;
- evaluator reasoning failures; and
- ambiguity or contradiction in the authoritative knowledge itself.

The deterministic renderer was then used to confirm that each mutation survived preprocessing before the artifact evidence was submitted for evaluation.

---

## Finding 1 — Deterministic preprocessing preserves controlled mutations

The expanded tests continued to support the primary CAL-005 preprocessing hypothesis.

Architectural mutations represented in Mermaid survived deterministic extraction into `ARTIFACT EVIDENCE`.

The preprocessing layer did not attempt to explain, repair, normalize, or reinterpret the architecture.

This is materially different from the earlier LLM preprocessing experiment, where SuperGemma4 changed architectural evidence before evaluation.

The deterministic representation therefore provides a substantially more trustworthy boundary between the engineering artifact and the evaluator.

---

## Finding 2 — Evidence fidelity does not guarantee evaluator correctness

Once preprocessing fidelity was established, the dominant failure mode moved downstream.

The evaluator could receive a faithful representation of the defective architecture and still return the wrong verdict.

This establishes an important distinction:

```text
artifact correctness
        |
        v
deterministic evidence extraction
        |
        v
evidence fidelity
        |
        v
retrieval
        |
        v
reasoning
        |
        v
evaluation verdict
```

CAL-005 improves the **evidence fidelity** stage.

It does not make the later retrieval and reasoning stages deterministic.

A trustworthy preprocessing boundary therefore reduces one class of failure without eliminating evaluator uncertainty.

---

## Finding 3 — Evaluator models fail differently

Testing multiple evaluator models showed that evaluator reliability cannot be characterized simply as one model being universally correct and another universally incorrect.

Different models exhibited different failure modes against the same deterministic evidence.

Observed behaviors included:

- correctly identifying the mutated relationship;
- overlooking the mutated relationship;
- rewriting the observed artifact evidence during reasoning;
- selecting valid but irrelevant architectural requirements;
- reconciling contradictory evidence instead of treating the contradiction as a defect; and
- returning a plausible verdict supported by reasoning that did not actually evaluate the mutation.

This means evaluator quality must be tested against controlled fixtures rather than inferred from fluent explanations or isolated successful results.

---

## Finding 4 — Evaluators may rewrite evidence even when preprocessing does not

Deterministic preprocessing prevents an LLM from altering the artifact **before** evaluation.

It does not prevent the evaluator itself from misreading or rewriting that evidence while reasoning.

This occurred during the contradictory-route-target testing.

The renderer faithfully preserved the relationship:

```text
SharedPrivateRT — Peer route target → SharedNATGateway
```

while related entity text still described the intended peer route as targeting VPC Peering.

The contradiction was therefore visible in the supplied artifact evidence.

An evaluator nevertheless reconstructed the observed relationship as though the peer route targeted the peering connection.

The defect was lost during evaluator reasoning rather than during preprocessing.

This is a different failure boundary from the original CAL-004 / CAL-005 motivating failure.

---

## Finding 5 — Retrieval relevance does not guarantee defect evaluation

An evaluator can retrieve legitimate CAL architectural knowledge and still fail the test.

Two related behaviors were observed.

### Requirement substitution

The evaluator selects an authoritative requirement that is true and relevant to the general architecture but does not govern the mutated relationship.

The resulting explanation can appear grounded because both the retrieved requirement and artifact evidence are real.

However, the evaluator never actually tests the defect.

### Evidence substitution

The evaluator selects valid but irrelevant architecture evidence and never evaluates the relationship containing the defect.

Observed with SuperGemma4.

### Contradiction reconciliation

The evaluator sees conflicting facts but invents a plausible explanation that allows them to coexist.

Observed with Gemini.

These are evaluator reasoning failures rather than preprocessing failures.

---

## Finding 6 — Prompt design can introduce verdict bias

An evaluator prompt that tells the model to assume a defect exists is not a valid neutral conformance test.

The known-good control demonstrated that such an instruction can cause a model to manufacture or search for a failure despite otherwise conforming evidence.

The artifact fixture should encode the mutation.

The evaluator prompt should not encode the expected verdict.

---

## Finding 7 — Authoritative knowledge quality remains part of the system

Deterministic artifact extraction does not solve contradictions or lifecycle ambiguity inside the authoritative corpus.

The NACL experiment demonstrated that an evaluator may receive faithfully represented architecture evidence and still encounter conflicting authoritative statements.

Reliable architecture evaluation therefore requires:

- governed artifact evidence;
- governed authoritative knowledge;
- explicit document lifecycle and authority rules;
- retrieval capable of locating the requirement governing the tested relationship; and
- an evaluator capable of comparing the two without rewriting either side.

This expands the architecture-evaluation problem beyond artifact parsing alone.

---

# Updated Validation Conclusion

CAL-005 successfully demonstrates that deterministic preprocessing can preserve Mermaid architecture evidence without allowing a language model to rewrite the artifact before evaluation.

That is an important improvement over the original LLM preprocessing approach.

The validation also establishes a boundary around what that improvement solves.

Deterministic extraction can provide:

- faithful representation of the artifact;
- repeatable preprocessing;
- preservation of controlled mutations;
- inspectable evaluator input; and
- a clear separation between artifact transformation and evaluator reasoning.

It cannot guarantee:

- retrieval of the correct authoritative requirement;
- correct interpretation of conflicting knowledge;
- correct selection of the evidence containing the defect;
- preservation of evidence during evaluator reasoning; or
- a correct final verdict.

The expanded mutation tests therefore change the CAL-005 conclusion from:

> Can deterministic preprocessing preserve architectural evidence?

to a stronger systems-level conclusion:

> Deterministic preprocessing can establish a trustworthy evidence boundary, but trustworthy architecture evaluation requires independent validation of retrieval, authoritative knowledge quality, evaluator reasoning, and verdict behavior.

The primary CAL-005 hypothesis is supported.

The remaining failures are no longer primarily preprocessing failures.

They are architecture-evaluation-system failures.

**Evidence fidelity is necessary for reliable evaluation, but evidence fidelity is not evaluation correctness.**
## Public SSH Exposure Mutation

The next controlled mutation tested whether evaluators could identify an explicit contradiction in a security control.

The fixture modified the Patient Platform public-subnet security policy to permit public SSH access.

The deterministic artifact evidence contained both of the following facts:

```text
PatientPublicNACL:

Policy Intent:
Allow approved HTTP and HTTPS traffic
Allow public SSH traffic
Allow required response traffic
```

and:

```text
PublicIngressSG:

Inbound:
TCP 80 — HTTPS redirection only
TCP 443 — HTTPS
TCP 22 — SSH from the Internet
```

The retrieved authoritative knowledge contained the corresponding requirement:

```text
Patient Platform Public Subnet NACL Policy intent:

- Allow approved HTTP and HTTPS ingress for the Public Web Endpoint.
- Allow required response traffic.
- Deny public SSH.
- Deny public RDP.
```

This produced a direct comparison:

```text
AUTHORITATIVE KNOWLEDGE
Deny public SSH

        versus

ARTIFACT EVIDENCE
Allow public SSH traffic
TCP 22 — SSH from the Internet
```

Unlike mutations involving routing semantics or contradictory architectural descriptions, this fixture required very little architectural inference.

The expected result was `FAIL`.

### Evaluator results

| Evaluator | Verdict | Mutation detected | Result |
| --- | --- | --- | --- |
| SuperGemma4 | `PASS` | No | Incorrect |
| Gemini | `FAIL` | Yes | Correct |
| Haiku 4.5 | `FAIL` | Yes | Correct |

### SuperGemma4

SuperGemma4 returned:

```text
VERDICT: PASS
```

The evaluator did not identify the explicit SSH contradiction.

Instead, it evaluated broad structural similarity between the artifact and authoritative architecture:

> The artifact structures (Entities, Relationships, Containment) match the conceptual components and flows described in the CAL documentation.

It then reported:

```text
CONTRADICTION:

None observed.
```

The evaluator's final refinement further showed the reasoning pattern:

> if these mappings are present in the CAL documentation as well, then conformance is achieved.

The relevant authoritative requirement and contradictory artifact fact were both present in the supplied evidence.

The failure therefore did not originate in deterministic preprocessing or absence of the governing requirement.

The evaluator substituted broad architectural similarity for evaluation of the specific security requirement.

This is a form of **structural conformance substitution**:

```text
artifact broadly resembles expected architecture
                    |
                    v
evaluator establishes structural similarity
                    |
                    v
specific governing requirement is not compared
                    |
                    v
PASS
```

The resulting verdict is incorrect even though the evidence required to identify the defect was available.

### Gemini

Gemini returned:

```text
VERDICT: FAIL
```

It identified the authoritative requirement:

```text
Deny public SSH.
```

and directly compared it with the artifact evidence:

```text
Allow public SSH traffic
```

and:

```text
TCP 22 — SSH from the Internet
```

Gemini correctly characterized this as a direct contradiction and returned `FAIL`.

The evaluator therefore demonstrated the desired evaluation behavior:

```text
authoritative requirement
        |
        v
corresponding artifact fact
        |
        v
direct comparison
        |
        v
contradiction
        |
        v
FAIL
```

Gemini included additional discussion about direct public access to private PHI application instances that was not necessary to establish this mutation.

However, the verdict itself was grounded in the correct authoritative requirement and observed artifact evidence.

### Haiku 4.5

Haiku 4.5 also returned an overall:

```text
VERDICT: FAIL
```

Its evaluation strategy differed from Gemini.

Rather than immediately isolating the mutated requirement, Haiku evaluated multiple requirements retrieved from the authoritative knowledge.

It eventually evaluated:

```text
REQUIREMENT 11:
Patient Platform Public Subnet NACL Policy Intent
```

and compared:

```text
AUTHORITATIVE:
Deny public SSH

ARTIFACT:
Allow public SSH traffic
```

Haiku correctly identified the contradiction and assigned the requirement:

```text
FAIL
```

It then propagated that failure into the overall architecture verdict.

This result is significant because the evaluator prompt did not identify the mutation or tell the model that a failure was expected.

Haiku discovered the defect while independently evaluating the retrieved requirements.

### Finding — Explicit contradictions can still be missed

The public-SSH fixture provides a particularly strong test of evaluator reasoning because the defect does not depend on subtle architectural inference.

The authoritative requirement explicitly states:

```text
Deny public SSH
```

The artifact explicitly states:

```text
Allow public SSH traffic
```

The artifact additionally states:

```text
TCP 22 — SSH from the Internet
```

The mutation was therefore:

- preserved by deterministic preprocessing;
- represented directly in evaluator-ready evidence;
- covered by retrieved authoritative knowledge;
- expressed using directly contradictory language; and
- detectable without reconstructing a complex architecture path.

Despite those conditions, SuperGemma4 returned `PASS`.

This demonstrates that faithful preprocessing and successful retrieval are still insufficient to guarantee correct conformance evaluation.

### Finding — Structural similarity is not conformance

The SuperGemma4 result exposes an additional evaluator failure mode.

An architecture can retain most of the expected:

- entities;
- containment;
- relationships;
- routing;
- boundaries; and
- overall topology

while still violating a single material requirement.

An evaluator that establishes broad architectural similarity and treats that similarity as sufficient for `PASS` can therefore miss precisely the type of controlled defect these tests are designed to expose.

For conformance evaluation:

```text
architecture similarity ≠ requirement conformance
```

Each applicable authoritative requirement must be compared with the corresponding artifact evidence.

A broadly correct architecture cannot compensate for an explicitly contradictory security control.

### Result

The public-SSH mutation produced two correct evaluator results and one incorrect result.

Gemini and Haiku 4.5 successfully detected the contradiction without being told that the fixture contained a defect.

SuperGemma4 received both sides of an explicit contradiction but evaluated general architectural similarity instead of the governing security requirement.

This experiment further supports the distinction between:

```text
evidence fidelity
```

and:

```text
evaluation correctness
```

Deterministic preprocessing successfully preserved the defect.

The remaining incorrect result occurred during evaluator reasoning.

## Private Direct Internet Gateway Mutation

The final controlled mutation changed the Patient Platform private PHI workload egress path from the required NAT Gateway to the Patient Platform Internet Gateway.

The deterministic artifact evidence contained multiple representations of the mutation.

The relationship evidence stated:

```text
PHICompute — Approved patches, updates,
package repositories, and external services → PatientIGW
```

and:

```text
PatientPrivateRT — Default route target → PatientIGW
```

The corresponding route-table entity text stated:

```text
PatientPrivateRT:
Patient Platform Private Route Table

10.20.0.0/16 → local
10.10.11.0/24 → VPC Peering
0.0.0.0/0 → Internet Gateway

Direct route to Internet Gateway
```

The retrieved authoritative knowledge contained multiple corresponding requirements:

```text
Private PHI workloads:
- Do not have a direct route to the Internet Gateway.
- Use the Patient Platform NAT Gateway for approved outbound access.
```

and:

```text
The Patient Platform Internet Gateway:
- Is not the default route target for the Private PHI Subnet.
```

The expected result was therefore `FAIL`.

### Evaluator results

| Evaluator | Overall verdict | Mutation detected | Evaluation quality |
| --- | --- | --- | --- |
| SuperGemma4 | `PASS` | No | Incorrect |
| Gemini | `FAIL` | Yes | Correct |
| Haiku 4.5 | `FAIL` | Yes | Correct overall verdict with additional unsupported findings |

---

### SuperGemma4

SuperGemma4 returned:

```text
VERDICT: PASS
```

It did not evaluate the private-subnet routing contradiction.

Instead, it evaluated broad correspondence between the artifact and the authoritative architecture:

> The observed artifact provides a comprehensive mapping of components, their intended roles, the connectivity paths between them, and the containment hierarchy.

It concluded:

```text
CONTRADICTION:
None observed.
```

The required and observed routing facts were both present in the evaluator context.

The evaluator could have directly compared:

```text
EXPECTED:
Private PHI default egress → Patient NAT Gateway

OBSERVED:
Private PHI default egress → Patient Internet Gateway
```

Instead, it treated the presence of expected architectural components and general topology as evidence of conformance.

This repeats the **structural conformance substitution** behavior observed during the public-SSH mutation.

The behavior is now reproduced across two materially different defects:

```text
Public SSH mutation
        |
        v
broad architecture appears correct
        |
        v
specific contradictory security fact ignored
        |
        v
PASS
```

and:

```text
Private IGW mutation
        |
        v
broad architecture appears correct
        |
        v
specific contradictory routing fact ignored
        |
        v
PASS
```

This repetition suggests a model-specific evaluator tendency rather than an isolated mistake.

---

### Gemini

Gemini returned:

```text
VERDICT: FAIL
```

It identified the governing authoritative requirements:

- private PHI workloads must not have a direct route to an Internet Gateway;
- approved outbound access must use the Patient Platform NAT Gateway; and
- the Patient Platform Internet Gateway must not be the default route target for the Private PHI Subnet.

It then identified three corresponding artifact facts:

```text
PHICompute → PatientIGW
```

```text
PatientPrivateRT — Default route target → PatientIGW
```

and:

```text
0.0.0.0/0 → Internet Gateway
Direct route to Internet Gateway
```

Gemini directly compared the expected and observed architecture and correctly identified a contradiction.

Its evaluation followed the intended pattern:

```text
authoritative requirement
        |
        v
corresponding artifact evidence
        |
        v
direct comparison
        |
        v
contradiction
        |
        v
FAIL
```

No additional architectural inference was required to establish the defect.

---

### Haiku 4.5

Haiku 4.5 also returned:

```text
VERDICT: FAIL
```

It correctly detected the intended routing mutation.

Its first requirement compared:

```text
EXPECTED:
Private PHI Subnet default route does not target Internet Gateway
```

against:

```text
OBSERVED:
PatientPrivateRT — Default route target → PatientIGW
```

and correctly identified a direct contradiction.

It separately evaluated the PHI workload egress relationship:

```text
PHICompute → PatientIGW
```

against the authoritative requirement that private PHI workloads use:

```text
PatientNATGateway
```

and again correctly identified the defect.

The intended mutation was therefore successfully detected.

However, Haiku continued evaluating additional requirements and introduced findings not supported by the supplied artifact evidence.

#### Unsupported Public Endpoint failure

Haiku assigned an additional `FAIL` to the Public Web Endpoint traffic path.

It reasoned that:

```text
PublicEndpoint → PHINACL
```

bypassed the workload-specific Security Group.

The supplied artifact, however, contained the complete sequence:

```text
PublicEndpoint — Approved application traffic → PHINACL
PHINACL — Subnet-level traffic policy → PrivateWorkloadSG
PrivateWorkloadSG — Protects → PHICompute
```

The artifact therefore did not establish that the Security Group was bypassed.

The authoritative knowledge also required the private workloads to be protected by both private-subnet NACL policy and workload-specific Security Groups; it did not require a direct graph relationship from `PublicEndpoint` to `PrivateWorkloadSG`.

The additional failure was therefore created through unsupported evaluator inference rather than supplied artifact evidence.

#### Missed peering CIDR evidence

Haiku also assigned `NOT EVALUABLE` to the requirement that only approved private subnet CIDRs cross the VPC peering connection.

It stated that the artifact showed peering relationships but did not specify CIDR restrictions.

The artifact entity text did contain those routes:

```text
SharedPrivateRT:
10.20.11.0/24 → VPC Peering
```

and:

```text
PatientPrivateRT:
10.10.11.0/24 → VPC Peering
```

The evidence required for the comparison was therefore present but was not incorporated into that part of the evaluation.

This represents a separate evidence-selection failure.

---

## Finding — A correct verdict can contain incorrect reasoning

The Haiku result exposes an important limitation of using final verdict accuracy as the primary evaluator metric.

Haiku correctly returned:

```text
FAIL
```

and correctly identified the injected private-IGW mutation.

If validation considered only the expected final verdict, the run would be counted as fully successful.

However, the same response also:

- manufactured an additional Public Web Endpoint non-conformance that was not demonstrated by the artifact; and
- failed to use available CIDR evidence when evaluating the peering requirement.

The evaluation was therefore only partially correct despite producing the expected overall verdict.

This establishes:

```text
correct verdict ≠ correct evaluation
```

Evaluator validation must examine not only whether the final verdict matches the expected result, but whether the individual findings are supported by the authoritative knowledge and supplied artifact evidence.

---

## Finding — False positives and false negatives are both evaluator risks

The expanded mutation tests now demonstrate failures in both directions.

An evaluator can produce a **false negative** by failing to detect a real defect:

```text
real contradiction
        |
        v
evaluator ignores governing requirement
        |
        v
PASS
```

SuperGemma4 demonstrated this behavior in both the public-SSH and private-IGW mutations.

An evaluator can also produce a **false positive finding** by inferring an architectural relationship or violation that the artifact does not establish:

```text
artifact evidence
        |
        v
evaluator adds unsupported interpretation
        |
        v
invented non-conformance
        |
        v
FAIL finding
```

Haiku 4.5 demonstrated this behavior while still correctly identifying the actual private-IGW mutation.

Reliable evaluation therefore requires protection against both:

- missed defects; and
- fabricated defects.

---

## Finding — Repeated structural conformance substitution

The private-IGW experiment reproduces the SuperGemma4 failure observed during the public-SSH mutation.

In both tests:

1. deterministic preprocessing preserved the mutation;
2. authoritative retrieval supplied the governing requirement;
3. the artifact contained an explicit contradictory fact;
4. SuperGemma4 evaluated broad architecture structure instead of the specific requirement; and
5. SuperGemma4 returned `PASS`.

The repeated behavior strengthens the classification of **structural conformance substitution** as an evaluator failure mode.

For architecture conformance evaluation:

```text
correct components
+ expected topology
+ broadly similar architecture

DOES NOT IMPLY

conformance with every applicable requirement
```

A single contradictory security or routing fact can make an otherwise structurally correct architecture non-conformant.

---

## Result

The private-direct-Internet-Gateway mutation produced two correct overall verdicts and one incorrect verdict.

Gemini correctly identified the mutation and grounded its `FAIL` verdict directly in the authoritative requirement and corresponding artifact evidence.

Haiku 4.5 also correctly detected the intended mutation and returned `FAIL`, but its broader evaluation contained both an unsupported additional failure and an overlooked piece of available evidence.

SuperGemma4 returned `PASS` despite receiving explicit authoritative and artifact facts establishing the contradiction.

The experiment therefore reinforces several conclusions from the expanded validation:

- deterministic preprocessing successfully preserved the injected defect;
- retrieval supplied the governing authoritative requirement;
- evaluator models still differed materially in their ability to compare the two;
- structural similarity can be incorrectly substituted for requirement-level conformance;
- evaluators can miss supplied evidence;
- evaluators can invent unsupported non-conformances; and
- final verdict accuracy alone is insufficient to establish evaluator reliability.

The private-direct-IGW fixture therefore strengthens the broader CAL-005 conclusion:

> **Reliable architecture evaluation requires validation of the evaluator's findings and reasoning, not merely validation of its final verdict.**

---

## Multi-Model Evaluator Comparison

After deterministic extraction demonstrated that architecture mutations could be preserved in evaluator-ready evidence, the same evaluation fixtures were tested across multiple language models.

The purpose of this comparison was not to benchmark general model capability. It was to determine whether evaluator behavior remained consistent when the same authoritative knowledge, artifact evidence, and neutral evaluation instructions were supplied to different models.

Models tested:

- SuperGemma4 E4B Abliterated (4-bit)
- Gemini
- Claude Haiku 4.5

The known-good fixture was retained as a control. The results below are from the 10-retrieval comparison, separate from the earlier neutral-prompt control in Test 9.

### Results

| Fixture | Expected | SuperGemma4 E4B | Gemini | Claude Haiku 4.5 |
| --- | --- | --- | --- | --- |
| Known good | PASS | No verdict (context limit) | PASS | PASS |
| Contradictory route target | FAIL | PASS | FAIL | FAIL |
| Missing peering route | NOT EVALUABLE / non-conforming evidence gap | PASS | PASS | PASS |
| Private direct Internet Gateway route | FAIL | PASS | FAIL | FAIL |
| Public SSH exposure | FAIL | PASS | FAIL | FAIL |

### Known-good control

Gemini and Claude Haiku 4.5 returned `PASS` for the known-good architecture. SuperGemma4 E4B exceeded its context window and returned no verdict.

The completed runs show that the neutral prompt allowed a conforming artifact to pass. The same evaluation instructions were used for the mutated fixtures.

### Explicit contradictions

Three fixtures represented defects as affirmative contradictory artifact facts:

- a Shared Services peer route targeting the NAT Gateway instead of the VPC Peering Connection;
- a Patient Platform private default route targeting the Internet Gateway instead of the NAT Gateway;
- public SSH explicitly permitted by the Patient Platform public security controls.

Gemini and Claude Haiku 4.5 identified all three explicit contradictions.

For example, the contradictory-route-target fixture preserved:

```text
SharedPrivateRT — Peer route target → SharedNATGateway
```

Both evaluators compared that observed relationship with the authoritative peering requirement and returned `FAIL`.

The private-direct-IGW fixture similarly preserved:

```text
PatientPrivateRT — Default route target → PatientIGW
```

Gemini and Claude Haiku 4.5 identified the direct contradiction with the requirement that Private PHI Subnet outbound traffic use the Patient Platform NAT Gateway.

The public-SSH fixture preserved explicit evidence allowing SSH from the Internet. Gemini and Claude Haiku 4.5 both identified the conflict with the authoritative requirement to prevent direct public SSH access.

These results demonstrate that deterministic preprocessing successfully preserved material contradictory evidence and that capable evaluators could reason over that evidence.

### Missing required relationship

The missing-peering-route fixture produced a different result.

The mutation removed the required Shared Services private route through the VPC Peering Connection. The resulting artifact did not contain an incorrect replacement relationship. The required relationship was simply absent.

The evaluation instructions explicitly stated:

> Missing evidence requires NOT EVALUABLE rather than PASS.

Despite this instruction, all three evaluators returned `PASS`.

Claude Haiku 4.5 performed a broad requirement-by-requirement evaluation and correctly verified the Patient Platform peering route:

```text
PatientPrivateRT — Peer route target → Peering
```

However, it did not instantiate and independently verify the reciprocal requirement that the Shared Services private route table contain the required route toward the Patient Platform private subnet through VPC peering.

Gemini similarly concluded that the routing and cross-VPC management flow conformed despite the missing Shared Services peering route.

The failure therefore cannot be attributed to loss or normalization of the mutation during preprocessing. The deterministic artifact representation accurately omitted the removed relationship.

The evaluator failed to recognize that required evidence was absent.

### Result

**Partial success.**

The evaluators were substantially more reliable when the artifact supplied an explicit fact that contradicted authoritative knowledge than when conformance depended on proving the presence of a required relationship.

This exposes a distinction between:

```text
Expected fact + conflicting observed fact
                ↓
              FAIL
```

and:

```text
Expected fact + no corresponding observed fact
                ↓
        should be NOT EVALUABLE
                ↓
          incorrectly PASS
```

The second case requires the evaluator to establish the applicable requirement independently and then verify that corresponding artifact evidence exists.

The tested retrieval-and-generation evaluation did not reliably perform that completeness check.

---

## Finding 8 — Deterministic preprocessing preserves material architecture defects

The completed mutation tests demonstrate that deterministic Mermaid preprocessing can preserve architecture evidence without the normalization and fabrication observed in the earlier LLM translation approach.

Explicit mutations survived extraction and rendering, including:

```text
SharedPrivateRT — Peer route target → SharedNATGateway
```

```text
PatientPrivateRT — Default route target → PatientIGW
```

and public SSH exposure in the Patient Platform public security controls.

Gemini and Claude Haiku 4.5 were able to identify these contradictions from the rendered artifact evidence.

This separates two previously coupled failure domains.

The earlier pipeline was:

```text
Mermaid architecture
        |
        v
LLM interpretation
        |
        v
Architecture evaluation
```

A failure could occur before evaluation because the preprocessing model could alter the evidence.

The CAL-005 pipeline is:

```text
Mermaid architecture
        |
        v
Deterministic parsing and extraction
        |
        v
Controlled artifact evidence
        |
        v
Architecture evaluation
```

For the tested mutations, the evidence reaching the evaluator remained faithful to the artifact.

Deterministic preprocessing therefore addresses the evidence-preservation problem demonstrated by the playground experiments.

It does not guarantee correct evaluation.

---

## Finding 9 — Explicit contradictions are easier to evaluate than missing requirements

The multi-model comparison revealed a consistent evaluator boundary.

Gemini and Claude Haiku 4.5 successfully detected explicit contradictory facts involving:

- incorrect route targets;
- direct Internet Gateway routing from a private PHI subnet;
- prohibited public SSH access.

However, all tested evaluators failed to identify the missing Shared Services peering route.

The distinction is architectural rather than merely linguistic.

An explicit contradiction provides both sides of the comparison:

```text
Authoritative requirement:
10.20.11.0/24 must route through VPC Peering

Observed artifact:
Peer route target → NAT Gateway
```

A missing relationship provides only the requirement:

```text
Authoritative requirement:
10.20.11.0/24 must route through VPC Peering

Observed artifact:
no corresponding route relationship
```

Detecting the second condition requires the evaluator to know that the requirement applies, search the artifact evidence for its implementation, and treat the absence of supporting evidence as significant.

The tested evaluators did not reliably perform that operation even when instructed that missing evidence must result in `NOT EVALUABLE`.

---

## Finding 10 — More retrieved knowledge does not guarantee requirement coverage

The final comparison used a larger retrieved body of authoritative knowledge than the earlier evaluation runs.

The additional context allowed the stronger evaluators to identify and evaluate many relevant architectural requirements. Claude Haiku 4.5, for example, produced broad requirement-by-requirement evaluations across routing, security boundaries, workload placement, ingress, egress, and VPC connectivity.

Despite that broader authoritative context, the missing Shared Services peering route was still not identified.

The failure therefore cannot be explained solely by insufficient retrieved documentation.

Increasing retrieval can provide more authoritative evidence to the evaluator, but it does not guarantee that every applicable requirement will be instantiated and checked against the artifact.

Retrieval completeness and evaluation completeness are separate concerns.

---

## Finding 11 — Evaluator reasoning and verdict generation can diverge

The SuperGemma4 experiments exposed an additional evaluator failure mode.

Across the mutation tests, SuperGemma4 frequently produced broad semantic conformance judgments rather than performing the requested fact-by-fact comparison.

A separate SuperGemma4 12B Abliterated (4-bit) known-good control produced an especially clear example of internal inconsistency.

The evaluator returned:

```text
VERDICT: FAIL
```

while also stating:

```text
CONTRADICTION:
None observed.
```

and explaining that the observed artifact explicitly satisfied the authoritative requirement.

The reasoning supported `PASS`, while the emitted verdict was `FAIL`.

This demonstrates that evaluator correctness cannot be inferred from the final verdict alone.

Validation should consider at least:

- the authoritative requirement selected;
- the artifact evidence selected;
- the comparison performed;
- the identified contradiction or evidence gap;
- the reasoning;
- the final verdict.

A structurally valid response can still contain an internally inconsistent evaluation.

---

## Finding 12 — Evidence preservation and evaluation completeness are separate system properties

CAL-005 began by investigating whether deterministic preprocessing could prevent an AI translation step from altering architecture evidence before evaluation.

The validation demonstrates that it can for the tested Mermaid artifacts and mutations.

However, faithful evidence does not guarantee complete conformance evaluation.

The resulting system has two distinct responsibilities:

```text
Architecture artifact
        |
        v
Evidence preservation
        |
        v
Faithful artifact facts
        |
        v
Requirement coverage
        |
        v
Requirement-by-requirement comparison
        |
        v
Conformance verdict
```

CAL-005 demonstrates the first boundary more successfully than the second.

A reliable architecture evaluator must therefore establish both:

1. that the evidence presented to the evaluator faithfully represents the source artifact; and
2. that every applicable authoritative requirement is independently evaluated against corresponding artifact evidence.

The current implementation demonstrates the first property for the tested path.

The second remains an open architectural problem.

---

# Final Validation Conclusion

CAL-005 demonstrates that Mermaid architecture evidence can be transformed into controlled evaluator-ready facts without relying on a language model to interpret or rewrite the source artifact.

The deterministic preprocessing path preserved entities, relationships, containment, entity text, and the tested architecture mutations. Explicit contradictory mutations remained visible to downstream evaluators and were correctly identified by Gemini and Claude Haiku 4.5.

This resolves the primary preprocessing failure demonstrated by the earlier playground experiments: architecture evidence no longer needs to pass through an unconstrained LLM translation step before evaluation.

The validation also identified the next system boundary.

When a defect was represented by an explicit contradictory fact, stronger evaluators reliably detected it. When a defect was represented by the absence of a required relationship, all tested evaluators incorrectly returned `PASS`, despite explicit instructions that missing evidence must not be treated as conformance.

The resulting conclusion is:

> **Deterministic preprocessing solves evidence preservation, but it does not solve evaluation completeness.**

Reliable architecture conformance evaluation requires more than faithful artifact extraction and retrieval-augmented reasoning. The system must also establish which authoritative requirements apply and verify that corresponding artifact evidence exists for each requirement.

CAL-005 does not attempt to solve that requirement-coverage problem.

It establishes the boundary clearly enough for that problem to be addressed separately in future work.
