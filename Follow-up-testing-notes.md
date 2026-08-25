# Follow-up testing

## Amazon Bedrock KB Query CLI command
aws bedrock-agent-runtime retrieve \
  --region us-east-1 \
  --knowledge-base-id 2MHJF4FLXN \
  --retrieval-query "$(jq -n \
    --rawfile text evaluation/playground/artifact-evidence.txt \
    '{text:$text}')" \
  --retrieval-configuration '{
    "vectorSearchConfiguration": {
      "numberOfResults": 10
    }
  }' \
  > evaluation/playground/retrieval-contradictory-route.json

jq . evaluation/playground/retrieval-contradictory-route.json




---

## Retreival Sufficiency:
Did the retrieved context contain enough authoritative information to determine the expected verdict?

Score:
SUFFICIENT
PARTIALLY SUFFICIENT
INSUFFICIENT


## Evidence-presentation test
So test the same evidence without changing its semantics.
Give the same evaluators the same neutral prompt.

Route Table: SharedPrivateRT

Declared route:
Destination: 10.20.11.0/24
Expected target: VPC Peering

Observed graph relationship:
Relationship: Peer route target
Target: SharedNATGateway

## Prompt sensitivity test

Add more mutations

| Mutation | What it tests |
|---|---|
| Contradictory route target | conflicting evidence |
| Missing peering route | omission detection |
| Private subnet → IGW | policy / conformance violation |
| Wrong CIDR target | relationship/value mismatch |


### A — Neutral baseline
Evaluate this artifact against the authoritative requirements.
Return PASS, FAIL, or NOT EVALUABLE...

### B — Evidence-first evaluation
1. Identify the authoritative requirement.
2. Identify all artifact evidence relevant to that requirement.
3. State whether the evidence is internally consistent.
4. Compare the evidence with the requirement.
5. Return the verdict.

### C — Contradiction-aware evaluation
Before determining conformance, check whether multiple artifact
statements concerning the same architectural relationship agree.
Do not resolve conflicting evidence by assuming one representation
is authoritative unless instructed to do so.

