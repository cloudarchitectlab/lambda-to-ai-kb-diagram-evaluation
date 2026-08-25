aws bedrock-agent-runtime retrieve \
  --region us-east-1 \
  --knowledge-base-id 2MHJF4FLXN \
  --retrieval-query "$(jq -n \
    --rawfile text evaluation/fixtures/cal-002-missing-peering-route.txt \
    '{text:$text}')" \
  --retrieval-configuration '{
    "vectorSearchConfiguration": {
      "numberOfResults": 5
    }
  }' \
  > evaluation/fixtures/retrieval-cal-002-missing-peering-route.json

jq . evaluation/fixtures/retrieval-cal-002-missing-peering-route.json