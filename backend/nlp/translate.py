import sys
import json
import os
import re
import math
import pickle

# Set encoding to UTF-8 for Windows
try:
    sys.stdin.reconfigure(encoding='utf-8')
    sys.stdout.reconfigure(encoding='utf-8')
except AttributeError:
    # Fallback for environments where reconfigure is not available
    pass

try:
    import torch
    import torch.nn as nn
    HAS_TORCH = True
except ImportError:
    HAS_TORCH = False

# --- 1. VOCABULARY CLASS (From User) ---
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

# --- 2. MODEL ARCHITECTURE (From User) ---
class PositionalEncoding(nn.Module):
    def __init__(self, d_model, max_len=5000):
        super().__init__()
        pe = torch.zeros(max_len, d_model)
        position = torch.arange(0, max_len, dtype=torch.float).unsqueeze(1)
        div_term = torch.exp(torch.arange(0, d_model, 2).float() * (-math.log(10000.0) / d_model))
        pe[:, 0::2] = torch.sin(position * div_term)
        pe[:, 1::2] = torch.cos(position * div_term)
        self.register_buffer('pe', pe)
    def forward(self, x):
        return x + self.pe[:x.size(1), :]

class TransformerModel(nn.Module):
    def __init__(self, src_vocab_size, trg_vocab_size):
        super().__init__()
        self.d_model = 128
        self.src_embedding = nn.Embedding(src_vocab_size, 128)
        self.trg_embedding = nn.Embedding(trg_vocab_size, 128)
        self.pos_encoder = PositionalEncoding(128)
        self.transformer = nn.Transformer(128, 8, 3, 3, batch_first=True)
        self.fc_out = nn.Linear(128, trg_vocab_size)

    def forward(self, src, trg):
        tgt_mask = self.transformer.generate_square_subsequent_mask(trg.size(1)).to(src.device)
        src_emb = self.pos_encoder(self.src_embedding(src))
        trg_emb = self.pos_encoder(self.trg_embedding(trg))
        output = self.transformer(src_emb, trg_emb, tgt_mask=tgt_mask)
        return self.fc_out(output)

# --- 3. UTILS ---
def clean_text(text):
    text = str(text).lower().strip()
    text = re.sub(r"[^a-zA-ZäöüÄÖÜß0-9.!?]+", r" ", text)
    text = re.sub(r"([.!?])", r" \1", text)
    return re.sub(r"\s+", r" ", text).strip()

def tokenize(text, vocab):
    tokens = [vocab.word2index.get(w, 3) for w in text.split(' ')]
    tokens = [1] + tokens[:18] + [2]
    return torch.tensor(tokens + [0]*(20-len(tokens)))

def translate_sentence(model, sentence, en_vocab, de_vocab, device):
    model.eval()
    sentence = clean_text(sentence)
    src = tokenize(sentence, en_vocab).unsqueeze(0).to(device)
    
    trg_indices = [1]
    for _ in range(20):
        trg_tensor = torch.LongTensor(trg_indices).unsqueeze(0).to(device)
        with torch.no_grad():
            output = model(src, trg_tensor)
        
        next_token = output.argmax(2)[:, -1].item()
        
        # Stop if <EOS> or if it starts repeating
        if next_token == 2 or next_token in trg_indices[-2:]: 
            break
        trg_indices.append(next_token)
            
    return " ".join([de_vocab.index2word.get(idx, "<UNK>") for idx in trg_indices[1:]])

# --- 4. MAIN LOOP ---
def main():
    model = None
    en_vocab = None
    de_vocab = None
    device = torch.device("cpu")
    
    model_path = os.path.join(os.path.dirname(__file__), 'model.pt')
    improved_model_path = os.path.join(os.path.dirname(__file__), 'improved_cpu_translator.pt')
    en_vocab_path = os.path.join(os.path.dirname(__file__), 'en_vocab.pkl')
    de_vocab_path = os.path.join(os.path.dirname(__file__), 'de_vocab.pkl')
    
    # Use improved path if it exists
    if os.path.exists(improved_model_path):
        model_path = improved_model_path
    
    # Load Vocabs
    if os.path.exists(en_vocab_path) and os.path.exists(de_vocab_path):
        with open(en_vocab_path, 'rb') as f: en_vocab = pickle.load(f)
        with open(de_vocab_path, 'rb') as f: de_vocab = pickle.load(f)
    
    # Load Model
    if HAS_TORCH and os.path.exists(model_path) and en_vocab and de_vocab:
        try:
            # Initialize architecture
            model = TransformerModel(en_vocab.n_words, de_vocab.n_words).to(device)
            
            # Load weights or model
            checkpoint = torch.load(model_path, map_location=device)
            
            if isinstance(checkpoint, dict):
                # It's a state_dict, try loading it into our architecture
                try:
                    model.load_state_dict(checkpoint)
                except Exception as e:
                    sys.stderr.write(f"Architecture mismatch (likely vocab size): {str(e)}\n")
                    model = None
            else:
                # It's a full model object
                model = checkpoint
            
            if model and hasattr(model, 'eval'):
                model.eval()
            else:
                model = None
        except Exception as e:
            sys.stderr.write(f"Error loading model: {str(e)}\n")
            model = None

    for line in sys.stdin:
        try:
            data = json.loads(line)
            text = data.get('text', '')
            source = data.get('source', 'en')
            
            translated_text = ""
            
            if model and source == 'en':
                try:
                    translated_text = translate_sentence(model, text, en_vocab, de_vocab, device)
                except Exception as e:
                    translated_text = fallback_translate(text, source)
            else:
                translated_text = fallback_translate(text, source)

            # Ensure we have both parts
            if source == 'en':
                output_json = {
                    "original": text,
                    "translated": translated_text,
                    "source": "en",
                    "target": "de"
                }
            else:
                output_json = {
                    "original": text,
                    "translated": translated_text,
                    "source": "de",
                    "target": "en"
                }

            print(json.dumps({"translation": output_json}))
            sys.stdout.flush()

        except Exception as e:
            print(json.dumps({"error": str(e)}))
            sys.stdout.flush()

def fallback_translate(text, source_lang):
    data_dir = os.path.join(os.path.dirname(__file__), '..', 'data')
    lang = 'en' if source_lang == 'en' else 'de'
    module_types = ['vocabulary', 'words', 'sentence', 'scenario']
    
    clean_t = text.lower().replace('"', '').strip()
    
    # 1. Try full sentence match
    for m_type in module_types:
        file_path = os.path.join(data_dir, f"{m_type}_{lang}.json")
        if os.path.exists(file_path):
            with open(file_path, 'r', encoding='utf-8') as f:
                data = json.load(f)
                for item in data:
                    target = item.get('target', '').lower()
                    translation = item.get('translation', '').lower()
                    if target == clean_t or translation == clean_t:
                        return item['translation'] if source_lang == 'en' else item['target']
    
    # 2. Try word-by-word translation for small sentences
    words = clean_t.split()
    if len(words) <= 5:
        translated_words = []
        # Pre-load all words into a dictionary for speed
        word_dict = {}
        for m_type in ['vocabulary', 'words']:
            file_path = os.path.join(data_dir, f"{m_type}_{lang}.json")
            if os.path.exists(file_path):
                with open(file_path, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                    for item in data:
                        t = item.get('target', '').lower()
                        tr = item.get('translation', '').lower()
                        if source_lang == 'en': word_dict[t] = item['translation']
                        else: word_dict[tr] = item['target']
        
        for w in words:
            translated_words.append(word_dict.get(w, w))
        
        result = " ".join(translated_words)
        if result != clean_t:
            return result

    return f"[Translation Pending] {text}"

if __name__ == "__main__":
    main()

