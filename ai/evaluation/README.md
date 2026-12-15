# Polyglot AI — Evaluation Plan

## 1. Objective

Evaluate the quality, reliability, and usefulness of the five Polyglot AI
features using repeatable test cases and documented model outputs.

## 2. Features

- Translation
- Grammar correction and explanation
- Vocabulary learning
- Reading comprehension
- Conversation practice and feedback

## 3. Evaluation workflow

1. Select a test case.
2. Record the feature, input language, and prompt version.
3. Send the same input to Gemini and Groq using the same task instructions.
4. Save each provider's output.
5. Evaluate each output using the feature-specific criteria.
6. Record errors, reviewer notes, and any needed prompt changes.
7. Repeat the tests after changing a prompt.

## 4. Translation evaluation

Review:
- Meaning preservation
- Grammatical correctness
- Naturalness
- Completeness
- Appropriate writing system

A reference translation is useful but may not be the only valid translation.
Use human review for meaning and naturalness where possible.

For automated comparisons, consider character or word error measures and
semantic similarity as supporting signals, not definitive judgments.

## 5. Grammar evaluation

Review:
- Whether genuine errors were identified
- Whether corrections preserve meaning
- Whether explanations are linguistically sound
- Whether correct text was left unchanged
- Whether examples are useful and accurate

## 6. Vocabulary evaluation

Review:
- Whether selected terms occur in the source
- Accuracy of definitions and translations
- Correct use of part of speech
- Naturalness of examples
- Suitability for a learner

## 7. Reading evaluation

Review:
- Summary accuracy
- Coverage of key points
- Whether explanations are supported by the source
- Whether questions are answerable from the text
- Correct answer keys and explanations

## 8. Conversation evaluation

Review:
- Relevance to the learner's message
- Naturalness and clarity
- Appropriate difficulty
- Accuracy of requested corrections
- Helpfulness and encouragement

## 9. Dataset split policy

- FLORES-200 dev: prompt development and preliminary evaluation.
- FLORES-200 devtest: reserved final evaluation.
- OPUS-100 dev: development and prompt refinement.
- OPUS-100 test: held-out evaluation.
- Tatoeba: curated examples after attribution and metadata review.
- Universal Dependencies: linguistic reference and grammar test design.

Do not tune prompts on a held-out test split and then report the same split as
an independent final evaluation.

## 10. Reporting

Each evaluation record should capture:
- Test case ID
- Feature
- Provider and model identifier
- Prompt version
- Input
- Output
- Evaluation criteria
- Reviewer decision
- Notes

Report the number of tested cases, pass rate by feature, common error types,
and limitations. Do not claim statistical significance from a small sample.
