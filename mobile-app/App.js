import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import * as Speech from 'expo-speech';

// Use your PC's Wi-Fi IPv4 address for Expo Go on a phone (e.g., http://192.168.11.109:8080/api/translator/translate)
// Use http://10.0.2.2:8080/api/translator/translate for Android Studio Emulator
const API_URL = 'http://192.168.11.109:8080/api/translator/translate';

// Base64 for "admin:darija123"
const AUTH_HEADER = 'Basic YWRtaW46ZGFyaWphMTIz';

const LANGUAGES = ['English', 'French', 'Spanish', 'Standard Arabic'];

export default function App() {
  const [sourceLang, setSourceLang] = useState('English');
  const [inputText, setInputText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTranslate = async () => {
    if (!inputText.trim()) {
      setError('Please enter some text to translate.');
      return;
    }

    Speech.stop();
    setLoading(true);
    setError('');
    setTranslatedText('');

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: AUTH_HEADER,
        },
        body: JSON.stringify({
          text: inputText.trim(),
          sourceLang: sourceLang,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP Error ${response.status}`);
      }

      setTranslatedText(data.translatedText);
    } catch (err) {
      setError(`Connection failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSpeakDarija = () => {
    if (!translatedText) return;
    Speech.stop();
    // Read only the Arabic-script part (drop the Latin transcription in parentheses)
    const textToSpeak = translatedText.replace(/\(.*?\)/g, '').trim();
    Speech.speak(textToSpeak, {
      language: 'ar-MA',
      rate: 0.95,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.header}>Darija Translator</Text>
        <Text style={styles.subHeader}>Moroccan Arabic LLM Client</Text>

        <Text style={styles.label}>Source Language</Text>
        <View style={styles.langRow}>
          {LANGUAGES.map((lang) => (
            <TouchableOpacity
              key={lang}
              style={[
                styles.langChip,
                sourceLang === lang && styles.langChipSelected,
              ]}
              onPress={() => setSourceLang(lang)}
            >
              <Text
                style={[
                  styles.langChipText,
                  sourceLang === lang && styles.langChipTextSelected,
                ]}
              >
                {lang}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Text to Translate</Text>
        <TextInput
          style={styles.input}
          multiline
          placeholder="Type text to translate into Darija..."
          value={inputText}
          onChangeText={setInputText}
        />

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleTranslate}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Translate to Darija</Text>
          )}
        </TouchableOpacity>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        {translatedText ? (
          <View style={styles.resultCard}>
            <Text style={styles.resultLabel}>Moroccan Darija:</Text>
            <Text style={styles.resultText}>{translatedText}</Text>
            <TouchableOpacity style={styles.speakButton} onPress={handleSpeakDarija}>
              <Text style={styles.buttonText}>Read Aloud</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f6f9',
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#c1272d',
    marginTop: 10,
  },
  subHeader: {
    fontSize: 14,
    color: '#006233',
    fontWeight: '600',
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 12,
  },
  langRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  langChip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: '#e9ecef',
  },
  langChipSelected: {
    backgroundColor: '#006233',
  },
  langChipText: {
    fontSize: 13,
    color: '#333',
  },
  langChipTextSelected: {
    color: '#fff',
    fontWeight: 'bold',
  },
  input: {
    backgroundColor: '#fff',
    borderColor: '#ced4da',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    minHeight: 110,
    textAlignVertical: 'top',
    fontSize: 16,
  },
  button: {
    backgroundColor: '#006233',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  buttonDisabled: {
    backgroundColor: '#6c757d',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  speakButton: {
    backgroundColor: '#c1272d',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  errorText: {
    color: '#b02a37',
    backgroundColor: '#f8d7da',
    padding: 10,
    borderRadius: 6,
    marginTop: 14,
  },
  resultCard: {
    backgroundColor: '#fff',
    borderLeftWidth: 4,
    borderLeftColor: '#c1272d',
    borderRadius: 8,
    padding: 16,
    marginTop: 20,
    elevation: 2,
  },
  resultLabel: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#006233',
    marginBottom: 6,
  },
  resultText: {
    fontSize: 18,
    color: '#212529',
    lineHeight: 26,
  },
});