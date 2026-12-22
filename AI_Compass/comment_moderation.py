"""Small shared-policy filter for explicit Turkish and English abusive terms.

This is a literal whole-word policy, not a semantic classifier. The browser
uses the same JSON and matching steps. Manual review remains available for
context-dependent abuse that a word policy cannot identify reliably.
"""
import json
import re
import unicodedata
from functools import lru_cache
from pathlib import Path


POLICY = json.loads(Path(__file__).with_name("comment_policy.json").read_text(encoding="utf-8"))
POLICY_VERSION = POLICY["version"]


def normalize_comment(text):
    """Normalize lettering while preserving word boundaries and punctuation."""
    normalization = POLICY["normalization"]
    result = unicodedata.normalize(normalization["form"], text)
    result = "".join(character for character in result
                     if not any(unicodedata.category(character).startswith(category)
                                for category in normalization["strip_categories"]))
    replacements = normalization["replacements"]
    return "".join(replacements.get(character, character) for character in result.lower())


def _compile_patterns():
    gap = "[" + re.escape(POLICY["separators"]) + "]"
    optional_gap = gap + "{0," + str(POLICY["max_separator_run"]) + "}"
    required_gap = gap + "{1," + str(POLICY["max_separator_run"]) + "}"
    repeat = "{1," + str(POLICY["max_letter_repeat"]) + "}"
    patterns = []
    for term in POLICY["terms"]:
        if not re.fullmatch(r"[a-z]+(?: [a-z]+)*", term):
            raise ValueError("Comment policy terms must be normalized ASCII words")
        words = []
        for word in term.split(" "):
            letters = ["[" + re.escape(letter + POLICY["leet"].get(letter, "")) + "]" + repeat
                       for letter in word]
            words.append(optional_gap.join(letters))
        # Complete terms only: 'class', 'assistant', 'sıkıntı' and similar
        # innocent containing words must never be rejected by substring.
        patterns.append(re.compile(r"(?:^|[^a-z0-9])" + required_gap.join(words) + r"(?![a-z0-9])"))
    return tuple(patterns)


PATTERNS = _compile_patterns()


@lru_cache(maxsize=2048)
def comment_blocked(text):
    """Return whether a comment matches the current shared explicit-term list."""
    if not text:
        return False
    normalized = normalize_comment(text)
    return any(pattern.search(normalized) is not None for pattern in PATTERNS)
