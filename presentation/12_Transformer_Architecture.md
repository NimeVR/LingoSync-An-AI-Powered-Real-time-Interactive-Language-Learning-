# Transformer Architecture

### DECODER
- PREDICTED GERMAN WORD -> Softmax -> Linear (fc_out)
- Add & Norm (Nx=3) -> Residual | Feed Forward
- Add & Norm -> Residual | Cross-Attention (Bridge)
- Add & Norm -> CONTEXT MEMORY -> Residual | Masked Multi-Head Attention
- GERMAN TARGET -> Embedding Layer -> Positional Encoding

### ENCODER
- Add & Norm -> Residual | Feed Forward
- Add & Norm -> Residual | Multi-Head Attention (8 Heads)
- Positional Encoding -> Embedding Layer -> ENGLISH INPUT
