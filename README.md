# Intent service

A small educational service that trains a multinomial Naive Bayes classifier on nine toy phrases, then exposes predictions over HTTP. Built as an AI-assisted learning project: inspect, run and change each part before describing it as your own work.

## What it demonstrates

- Counting words, additive smoothing, class priors and prediction using log probabilities.
- A small HTTP API with input validation and a health check.
- A small held-out example set and a reproducible evaluation command.
- Aggregate per-process request and prediction counters at `/metrics`.
- A non-root container definition and GitHub Actions workflow for tests and a container smoke check.

The model is tiny, English-only and **not suitable for real users**. Its evaluation examples are hand-written and tiny, with substantial vocabulary overlap with training; they are not representative of real traffic. There is no authentication, monitoring backend, deployment, or production hardening. Unknown words return `unknown`; recognized words can still be misclassified.

## Architecture

```mermaid
flowchart LR
    A["Nine training phrases"] --> B["Train word counts at startup"]
    B --> C["In-memory classifier"]
    D["POST /predict"] --> E["Validate request"]
    E --> C
    C --> F["Intent or unknown"]
```

The service trains once at startup; it does not load a saved model or retrain when requests arrive. Tokenization recognizes English letters only. Words outside the training vocabulary are ignored; if none remain, the response is `unknown`. For known words, the classifier adds log class priors and Laplace-smoothed word likelihoods. The winning label is returned without a confidence score, so a familiar word in an unrelated sentence can produce a misleading prediction.

## Run locally

Install Node.js 20 or later, then run `npm test` and `npm start`. In another terminal:

```sh
curl http://localhost:3000/health
curl http://localhost:3000/metrics
curl -X POST http://localhost:3000/predict -H 'Content-Type: application/json' -d '{"text":"hello"}'
```

## Container

With Docker installed, run `docker build -t intent-service .` and `docker run --rm -p 3000:3000 intent-service`. The test, evaluation, container build and HTTP smoke check passed in [GitHub Actions run 2](https://github.com/CrypticLuminary/intent-service-lab/actions/runs/49534913591) for commit `bb40538`. This verifies that CI environment; it is not a production deployment.

## Evaluate the toy model

Run `npm run evaluate` to classify 12 hand-written phrases that are separate from the nine training phrases. In a local run it classified 9/12 correctly; the other three returned `unknown` because they contained no known words. The script also reports per-class precision, recall and F1, plus macro F1. An unknown prediction counts as a false negative for its expected class. These examples deliberately overlap in wording with the training set, so this is a smoke check and error illustration, not a reliable measure of general accuracy.

## Inspect the service

`GET /metrics` returns JSON with total requests, valid predictions, unknown predictions, invalid requests and total model prediction time in milliseconds. It does not record input text. The counters reset on restart, are local to one process, and are not a monitoring backend; the endpoint has no access control. The timing measures classifier execution only, not HTTP latency.

## Explain it

1. Training counts the words per intent and computes a prior from the number of examples per intent.
2. Prediction combines log probabilities for known words; additive smoothing handles words absent from a class.
3. `/health` reports availability; `/predict` accepts JSON with a `text` field.
4. GitHub Actions runs the tests and attempts to build and smoke-test the container on each push and pull request.

## Next experiments

Use a licensed dataset, split before training, measure macro F1 on representative untouched examples, add tests for the real data, and compare against a simple baseline. Document the actual results and failure cases.


