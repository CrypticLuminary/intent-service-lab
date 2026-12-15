# Intent service

A small educational service that trains a multinomial Naive Bayes classifier on nine toy phrases, then exposes predictions over HTTP. Built as an AI-assisted learning project: inspect, run and change each part before describing it as your own work.

## What it demonstrates

- Counting words, additive smoothing, class priors and prediction using log probabilities.
- A small HTTP API with input validation and a health check.
- A non-root container definition and GitHub Actions workflow for tests and a container smoke check.

The model is tiny, English-only and **not suitable for real users**. There is no held-out evaluation, authentication, monitoring backend, deployment, or production hardening. Unknown words return `unknown`; recognized words can still be misclassified. There are no accuracy claims.

## Run locally

Install Node.js 20 or later, then run `npm test` and `npm start`. In another terminal:

```sh
curl http://localhost:3000/health
curl -X POST http://localhost:3000/predict -H 'Content-Type: application/json' -d '{"text":"hello"}'
```

## Container

With Docker installed, run `docker build -t intent-service .` and `docker run --rm -p 3000:3000 intent-service`. The Dockerfile and workflow are included for reproducibility, but container execution and hosted CI must be verified in the target environment before claiming success.

## Explain it

1. Training counts the words per intent and computes a prior from the number of examples per intent.
2. Prediction combines log probabilities for known words; additive smoothing handles words absent from a class.
3. `/health` reports availability; `/predict` accepts JSON with a `text` field.
4. GitHub Actions runs the tests and attempts to build and smoke-test the container on each push and pull request.

## Next experiments

Use a licensed dataset, split before training, measure macro F1 on untouched examples, add tests for the real data, and compare against a simple baseline. Document the actual results and failure cases.
