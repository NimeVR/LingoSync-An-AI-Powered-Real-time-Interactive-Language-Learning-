import os
import json
import pickle
import re

class Vocab:
    def __init__(self, name):
        self.name = name
        self.word2index = {"<PAD>": 0, "<SOS>": 1, "<EOS>": 2, "<UNK>": 3}
        self.index2word = {0: "<PAD>", 1: "<SOS>", 2: "<EOS>", 3: "<UNK>"}
        self.n_words = 4
    def add_sentence(self, sentence):
        for word in sentence.split(' '):
            if word not in self.word2index:
                self.word2index[word] = self.n_words
                self.index2word[self.n_words] = word
                self.n_words += 1

def clean_text(text):
    text = str(text).lower().strip()
    text = re.sub(r"[^a-zA-ZäöüÄÖÜß0-9.!?]+", r" ", text)
    text = re.sub(r"([.!?])", r" \1", text)
    return re.sub(r"\s+", r" ", text).strip()

def main():
    data_dir = os.path.join(os.path.dirname(__file__), '..', 'data')
    en_vocab = Vocab("en")
    de_vocab = Vocab("de")
    
    files = ['vocabulary', 'words', 'sentence', 'scenario']
    
    for f_name in files:
        en_path = os.path.join(data_dir, f"{f_name}_en.json")
        de_path = os.path.join(data_dir, f"{f_name}_de.json")
        
        if os.path.exists(en_path):
            with open(en_path, 'r', encoding='utf-8') as f:
                data = json.load(f)
                for item in data:
                    en_vocab.add_sentence(clean_text(item.get('target', '') or item.get('translation', '')))
        
        if os.path.exists(de_path):
            with open(de_path, 'r', encoding='utf-8') as f:
                data = json.load(f)
                for item in data:
                    de_vocab.add_sentence(clean_text(item.get('target', '') or item.get('translation', '')))

    # Save vabs
    with open(os.path.join(os.path.dirname(__file__), 'en_vocab.pkl'), 'wb') as f:
        pickle.dump(en_vocab, f)
    with open(os.path.join(os.path.dirname(__file__), 'de_vocab.pkl'), 'wb') as f:
        pickle.dump(de_vocab, f)
    
    print(f"Bootstrap complete. EN Vocab: {en_vocab.n_words}, DE Vocab: {de_vocab.n_words}")

if __name__ == "__main__":
    main()
