# logic_sub

A JavaScript library for dynamically generating response sets in oTree survey tasks. Provides functions to compute response options based on previous answers, integer ranges, and bookended scales.

## Functions

- **`qid_value`** — Return a response set based on the value of a previous question
- **`int_range`** — Generate an integer range as response options
- **`bookend`** — Generate a range with labeled endpoints (lowest/highest)

## Usage

Used primarily in the [survey_task](https://github.com/bamonroe/survey_task) oTree app. Response functions are specified in YAML survey configs and dispatched at runtime via `resfn.handle()`.
