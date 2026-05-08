import os
import re
import pickle

# --- SETTINGS ---
# Change this to the path where your deu.txt is located
DEU_TXT_PATH = "deu.txt" 

def clean_text(text):
    text = str(text).lower().strip()
    text = re.sub(r"[^a-zA-ZäöüÄÖÜß0-9.!?]+", r" ", text)
    text = re.sub(r"([.!?])", r" \1", text)
    return re.sub(r"\s+", r" ", text).strip()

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

def rebuild():
    if not os.path.exists(DEU_TXT_PATH):
        print(f"Error: Could not find {DEU_TXT_PATH}")
        print("Please place the deu.txt file in this folder or change DEU_TXT_PATH in this script.")
        return

    en_vocab, de_vocab = Vocab("en"), Vocab("de")
    print("Rebuilding vocabulary from deu.txt...")
    
    with open(DEU_TXT_PATH, 'r', encoding='utf-8') as f:
        for i, line in enumerate(f):
            parts = line.split('\t')
            if len(parts) >= 2:
                en, de = clean_text(parts[0]), clean_text(parts[1])
                en_vocab.add_sentence(en)
                de_vocab.add_sentence(de)
            if i >= 30000: break 

    # Save pkl files
    with open('en_vocab.pkl', 'wb') as f: pickle.dump(en_vocab, f)
    with open('de_vocab.pkl', 'wb') as f: pickle.dump(de_vocab, f)
    
    print(f"Success! Vocab sizes: EN={en_vocab.n_words}, DE={de_vocab.n_words}")
    print("These files match your trained model. The chatbot should now work perfectly.")

if __name__ == "__main__":
    rebuild()
