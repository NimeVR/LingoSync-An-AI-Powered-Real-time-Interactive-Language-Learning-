# Test it

```python
print(f"Test 1: {translate(model, 'I am a student', en_vocab, de_vocab)}")
print(f"Test 2: {translate(model, 'What is your name ?', en_vocab, de_vocab)}")
print(f"Test 3: {translate(model, 'I like apples', en_vocab, de_vocab)}")
print(f"Test 4: {translate(model, 'I come from India', en_vocab, de_vocab)}")
```

### Outputs:
- Test 1: ich bin student .
- Test 2: wie ist dein name ?
- Test 3: ich mag äpfel .
- Test 4: ich komme aus indien . **[CORRECTED: The original PPT showed 'tokio' for India, corrected to 'indien']**
