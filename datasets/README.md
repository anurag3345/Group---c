# Polyglot AI — Dataset Documentation

## 1. Purpose

The datasets in this directory support prompt development, multilingual testing,
and evaluation of Polyglot AI. They are not used to train or fine-tune Gemini
or Groq models.

The application sends user requests to its configured AI provider. Our
datasets provide reference examples and test cases for checking the quality
of those responses.

## 2. Supported languages

- English
- Japanese
- Korean
- Spanish
- Nepali

## 3. Dataset inventory

| Dataset | Purpose | Current use |
|---|---|---|
| Tatoeba | Parallel sentences | Curated translation examples |
| FLORES-200 | Multilingual benchmark | Translation evaluation |
| OPUS-100 | English-centric parallel corpus | Additional translation evaluation |
| Universal Dependencies | Linguistic annotations | Grammar reference and test design |
| Team-authored examples | Learning examples | Prompt development and feature evaluation |

## 4. Collection and validation results

### Tatoeba

Official sentence-pair exports were collected for English-Japanese,
English-Korean, English-Nepali, and English-Spanish.

| Pair | Records |
|---|---:|
| English-Japanese | 280,632 |
| English-Korean | 11,592 |
| English-Nepali | 3,919 |
| English-Spanish | 284,374 |
| Total | 580,517 |

All 580,517 pair records passed the four-column structural validation.

Detailed sentence metadata was also downloaded for English, Japanese, Korean,
Nepali, and Spanish. The metadata matching audit found 73 missing sentence IDs
and three text differences. These issues are recorded in the raw validation
reports. They should not be silently treated as verified matches.

Tatoeba content has licensing and attribution information that must be
preserved. The collection includes CC BY 2.0 FR and some CC0 contributions.
The detailed metadata export does not establish the individual license of
every sentence. Check the applicable source information before redistributing
any selected example.

### FLORES-200

The original FLORES-200 archive was downloaded and extracted without requiring
a Hugging Face account.

Languages collected:

- English: eng_Latn
- Japanese: jpn_Jpan
- Korean: kor_Hang
- Spanish: spa_Latn
- Nepali: npi_Deva

| Split | Records per language | Total records |
|---|---:|---:|
| dev | 997 | 4,985 |
| devtest | 1,012 | 5,060 |
| Total | | 10,045 |

All ten language files passed the structural validation.

Use `dev` for prompt development and preliminary evaluation. Keep `devtest`
separate and reserved for final evaluation. Do not tune prompts against the
devtest references and then report those same results as independent final
evaluation.

The downloaded FLORES-200 data is distinct from FLORES+. Preserve its
README, metadata, source attribution, and CC BY-SA 4.0 license information.

### OPUS-100

Development and test files were extracted for four language pairs:

- English-Japanese
- English-Korean
- English-Spanish
- English-Nepali

Each pair has 2,000 development records and 2,000 test records.

| Pair | Dev | Test | Total |
|---|---:|---:|---:|
| English-Japanese | 2,000 | 2,000 | 4,000 |
| English-Korean | 2,000 | 2,000 | 4,000 |
| English-Spanish | 2,000 | 2,000 | 4,000 |
| English-Nepali | 2,000 | 2,000 | 4,000 |
| Total | 8,000 | 8,000 | 16,000 |

All eight source-target file pairs passed line-count alignment checks.
No blank records were found.

The component-level licensing of OPUS-100 must be checked before external
redistribution. For now, keep the downloaded material for internal research
and evaluation and retain its original source information.

### Universal Dependencies

The following treebanks were cloned and inspected:

| Treebank | Train | Dev | Test | License |
|---|---:|---:|---:|---|
| English EWT | Yes | Yes | Yes | CC BY-SA 4.0 |
| Japanese GSD | Yes | Yes | Yes | CC BY-SA 4.0 |
| Korean GSD | Yes | Yes | Yes | CC BY-SA 4.0 |
| Nepali BK | No | No | Yes | CC BY-SA 4.0 |
| Spanish AnCora | Yes | Yes | Yes | CC BY 4.0 |

English EWT contains additional CoNLL-U files beyond its three principal
split files. The Nepali BK treebank currently provides only a test split.

Universal Dependencies provides linguistic annotations such as tokens,
lemmas, parts of speech, and grammatical relationships. It is a linguistic
reference, not a ready-made collection of student-friendly grammar lessons.

Preserve each treebank's README, license, and attribution information.

## 5. Raw data and curated data

Downloaded external archives and extracted source files are kept under
`datasets/raw/`. This directory is excluded from Git to avoid committing
large external datasets.

Only selected, documented, and appropriately licensed examples should be
copied into tracked project datasets. Every curated example should retain
source, language pair, license information where available, and review status.

## 6. Evaluation rules

1. Use FLORES-200 dev for development and prompt refinement.
2. Reserve FLORES-200 devtest for final evaluation.
3. Keep OPUS-100 dev and test records separate.
4. Do not use unresolved Tatoeba metadata matches as verified references.
5. Review translations with language-appropriate human judgment where possible.
6. Do not treat automated similarity scores as a complete measure of meaning.
7. Keep model name, prompt version, test input, output, and evaluation result
   in evaluation reports.

## 7. Validation scripts

| Script | Responsibility |
|---|---|
| `scripts/validate_tatoeba_exports.py` | Validate Tatoeba metadata exports |
| `scripts/match_tatoeba_metadata.py` | Match sentence-pair IDs to metadata |
| `scripts/inspect_tatoeba_mismatches.py` | Record Tatoeba matching issues |
| `scripts/inspect_missing_tatoeba_context.py` | Inspect missing metadata context |
| `scripts/inspect_flores_download.py` | Inspect FLORES archive |
| `scripts/extract_flores200.py` | Extract selected FLORES languages |
| `scripts/validate_flores200.py` | Validate FLORES language files |
| `scripts/extract_opus100.py` | Extract OPUS-100 dev/test files |
| `scripts/validate_opus100.py` | Validate OPUS-100 alignment |
| `scripts/inspect_ud_datasets.py` | Inspect UD treebanks |

## 8. Important limitation

Dataset availability does not mean that every example is approved for
redistribution or production use. Review source terms and attribution
requirements before publishing or bundling external examples with the
application.
