import { useState, useCallback, useEffect, useRef } from 'react';

export const useSpeech = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [supported, setSupported] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      setSupported(true);
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
    }
    
    // Pre-load voices
    window.speechSynthesis.getVoices();
  }, []);

  const startRecording = useCallback((lang = 'en-US') => {
    return new Promise((resolve, reject) => {
      if (!recognitionRef.current) {
        return reject(new Error('Speech recognition not supported in this browser. Please use Chrome.'));
      }

      const recognition = recognitionRef.current;
      recognition.lang = lang === 'de' ? 'de-DE' : 'en-US';
      recognition.interimResults = true; // Enable interim results
      recognition.continuous = false;

      recognition.onstart = () => {
        setIsRecording(true);
        setTranscript('');
      };

      recognition.onresult = (event) => {
        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            const final = event.results[i][0].transcript;
            setTranscript(final);
            resolve(final);
          } else {
            interimTranscript += event.results[i][0].transcript;
            setTranscript(interimTranscript); // Update UI with interim text
          }
        }
      };

      recognition.onerror = (event) => {
        setIsRecording(false);
        let errorMsg = 'Error occurred in recognition: ' + event.error;
        if (event.error === 'not-allowed') errorMsg = 'Microphone permission denied.';
        if (event.error === 'no-speech') errorMsg = 'No speech detected. Please try again.';
        reject(new Error(errorMsg));
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      try {
        recognition.start();
      } catch (err) {
        recognition.stop();
        setTimeout(() => {
          try { recognition.start(); } catch(e) { reject(e); }
        }, 200);
      }
    });
  }, []);

  const stopRecording = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsRecording(false);
  }, []);

  const speak = useCallback((text, lang = 'en-US') => {
    if (!('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === 'de' ? 'de-DE' : 'en-US';
    
    const voices = window.speechSynthesis.getVoices();
    // Try to find a high-quality voice
    const voice = voices.find(v => v.lang.startsWith(utterance.lang) && v.name.includes('Google')) || 
                  voices.find(v => v.lang.startsWith(utterance.lang));
    
    if (voice) utterance.voice = voice;
    utterance.rate = 0.9; // Slightly slower for learning
    
    window.speechSynthesis.speak(utterance);
  }, []);

  return { isRecording, transcript, startRecording, stopRecording, speak, supported };
};
