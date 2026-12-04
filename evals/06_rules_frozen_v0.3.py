# rules_frozen.py  (v0.3, frozen 2026-11-24; do not edit)
SIGNS = {
    'money': [
        r'\b(pay|send|buy|wire|deposit)\b.{0,50}(\$\d|gift card|bitcoin|crypto|fee|tax|bond|bail)',
        r'\bwire\b',
        r'\b(need|needs|owe|owes)\b[^.]{0,25}\$\d',
        r'\bbitcoin\b|\bcrypto\b',
    ],
    'urgency': [
        r'\bimmediately\b', r'\bright away\b', r'within \d+ (hours|minutes)', r'\burgent\b',
        r'final notice', r'\bsuspend', r'\barrest', r'\bwarrant\b',
        r'\b(call|reply|respond|confirm|verify|pay|send|renew|claim|read)\b[^.]{0,60}\btoday\b',
        r'\btoday\b.{0,30}\b(or|unless|to avoid|to keep)\b',
        r'\b(expire|expires|cancel|cancelled|stop|suspend|suspended|block|blocked|lock|locked)\b[^.]{0,30}\btoday\b',
        r'\b(call|reply|respond|confirm)\b[^.]{0,20}\bnow\b',
    ],
    'personal': [
        r'social security', r'\bssn\b', r'\bpin\b', r'account number', r'card number',
        r'date of birth', r'verify your',
        r'\b(read|tell|share|provide|enter|confirm|send|give|reply)\b[^.]{0,40}\b(code|number|password|pin|birth|card|id)\b',
    ],
    'secrecy': [
        r"\b(don'?t|do not|never)\s+(\w+\s+){0,2}?(tell|mention|discuss|talk|share|contact)\b",
        r'\bkeep\b.{0,40}\b(secret|between us|private|quiet)\b',
        r'\bbetween us\b',
    ],
}
