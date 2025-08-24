import './App.css';
import React, { useContext, useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';

import NavBar from './components/NavBar';
import TransactionList from './components/TransactionList';
import Summary from './components/Summary';
import Charts from './components/Charts';
import TransactionForm from './components/TransactionForm';
import VoiceRecorder from './components/VoiceRecorder';

import { TransactionProvider } from './components/TransactionContext';
import { ThemeProvider, ThemeContext } from './components/ThemeContext';

// ===================== APP CONTENT =====================
const AppContent = () => {
  const { theme } = useContext(ThemeContext);
  const [showVoice, setShowVoice] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    document.body.className = theme;
  }, [theme]);

  // ======== Handle Voice Transcription ========
 // App.js

const handleTranscription = (transcript, transaction) => {
  try {
    // Ensure transaction exists and is an object
    if (!transaction || typeof transaction !== "object") {
      speak("Sorry, could not parse transaction details. Please try again or enter manually.");
      return;
    }

    // Fill missing fields with defaults or guesses
    // 1️⃣ Amount
    if (!transaction.amount) {
      speak("Missing amount. Please provide it manually.");
      // Optionally: navigate to form with missing fields
      navigate("/transactionform", { state: { ...transaction, transcript } });
      return;
    }

    // 2️⃣ Date (defaults to today if missing)
    if (!transaction.date) {
      transaction.date = new Date().toISOString().split("T")[0];
    }

    // 3️⃣ Type logic (income vs expense)
    // If not present, try to infer from context.
    if (!transaction.type) {
      const lowered = transcript ? transcript.toLowerCase() : "";
      if (
        (transaction.amount > 0 && lowered.includes("spent")) ||
        lowered.includes("add")
      ) {
        transaction.type = "expense";
      } else {
        transaction.type = "income";
      }
    }

    // 4️⃣ Category guesses if missing
    if (!transaction.category) {
      const categoryKeywords = {
        Food: ["food", "lunch", "dinner", "breakfast", "snack"],
        Transport: ["bus", "taxi", "cab", "train", "petrol", "fuel"],
        Shopping: ["shopping", "clothes", "mall", "purchase"],
        Health: ["hospital", "medicine", "doctor", "health"],
        Salary: ["salary", "paycheck", "wages"],
        Freelance: ["freelance", "contract", "gig"],
        Investment: ["stocks", "mutual fund", "crypto", "investment"],
      };
      for (const [category, keywords] of Object.entries(categoryKeywords)) {
        if (keywords.some(word => transcript && transcript.toLowerCase().includes(word))) {
          transaction.category = category;
          break;
        }
      }
    }

    // 5️⃣ Speak action/result
    const missing = [];
    if (!transaction.amount) missing.push("amount");
    if (!transaction.category) missing.push("category");

    if (missing.length) {
      speak(`Missing fields: ${missing.join(", ")}. Please provide them manually.`);
    } else {
      speak(
        `Adding ${transaction.type} of ₹${Math.abs(transaction.amount)} for ${transaction.category} on ${transaction.date}`
      );
    }

    // 6️⃣ Navigate to form page with pre-filled state
    navigate("/transactionform", { state: transaction });

  } catch (err) {
    console.error("Parsing failed", err);
    speak("Sorry, I could not understand that.");
  }
};


  // ======== Speak Helper ========
  const speak = (text) => {
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div
      className={`app-container ${theme}`}
      style={{
        paddingTop: '70px',
        paddingLeft: '1rem',
        paddingRight: '1rem',
        maxWidth: '100%',
        overflowX: 'hidden',
      }}
    >
      <NavBar />

      {/* Routes */}
      <Routes>
        <Route path="/" element={<Summary />} />
        <Route path="/summary" element={<Summary />} />
        <Route path="/charts" element={<Charts />} />
        <Route path="/transactions" element={<TransactionList />} />
        <Route path="/transactionform" element={<TransactionForm />} />
        <Route
          path="/voice"
          element={
            <div>
              <h1>Voice Finance Tracker</h1>
              <VoiceRecorder onTranscribe={handleTranscription} />
            </div>
          }
        />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>

      {/* Floating Voice Button */}
      <button
        onClick={() => setShowVoice(!showVoice)}
        className="voice-btn"
        aria-label="Voice Assistant"
      >
        <img src="/mic.png" alt="Voice Assistant" width={28} height={28} />
      </button>

      {/* Voice Popup */}
      {showVoice && (
        <div className="voice-popup">
          <VoiceRecorder onTranscribe={handleTranscription} />
        </div>
      )}
    </div>
  );
};

// ===================== MAIN APP =====================
function App() {
  return (
    <ThemeProvider>
      <TransactionProvider>
        <Router>
          <AppContent />
        </Router>
      </TransactionProvider>
    </ThemeProvider>
  );
}

export default App;



