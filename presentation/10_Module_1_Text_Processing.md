# Module 1 – Text Processing

- Cleaning and normalization of text
- Tokenization (word splitting)
- Removing noise using Regex
- Handling German characters (ä, ö, ü, ß)
- Padding & sequence processing

```python
def clean_text(text, lang='en'):
    text = str(text).lower().strip()
    if lang == 'de':
        text = re.sub(r"[^a-zA-ZäöüÄÖÜß0-9.!?]+", r" ", text)
    else:
        text = re.sub(r"[^a-zA-Z0-9.!?]+", r" ", text)
    text = re.sub(r"([.!?])", r" \1", text)
    return re.sub(r"\s+", r" ", text).strip()
```

Reading deu.txt... Done! Vocab sizes: EN=17979, DE=40820
