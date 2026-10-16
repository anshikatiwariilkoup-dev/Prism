import React, { useState, useEffect, useCallback } from 'react';
import { loadProgress, saveProgress, clearProgress, DEFAULT_STORAGE_STATE } from './storage';
import {
  SURFACES,
  calcDecel,
  calcDistance,
  calcStoppingTime,
  validateInputs,
  evaluateAchievements,
} from './physics';
import { fetchFriction } from '../../api';

// Screen components
import S01_Discovery from './screens/S01_Discovery';
import S02_Introduction from './screens/S02_Introduction';
import S03_Mission from './screens/S03_Mission';
import S04_Prediction from './screens/S04_Prediction';
import S05_Experiment from './screens/S05_Experiment';
import S06_Results from './screens/S06_Results';
import S07_Explanation from './screens/S07_Explanation';
import S08_Challenge from './screens/S08_Challenge';
import S09_Rewards from './screens/S09_Rewards';
import S10_DiscoverMore from './screens/S10_DiscoverMore';

const BACKEND_SURFACE_MAP = {
  slippery: 'ice',
  ordinary: 'wood',
  grippy: 'concrete',
};

/**
 * SkateLabFlow: Master 11-Screen State Machine
 * S01 (Discovery) → S02 (Intro) → S03 (Mission) → S04 (Prediction) → S05 (Experiment)
 * → S06 (Results) → S07 (Explanation) → S08 (Challenge) → S09 (Rewards) → S10 (Discover More)
 * S11 (Recovery) is handled transparently on mount by loadProgress().
 */
export default function SkateLabFlow({ onGoToSolidState }) {
  // Navigation state
  const [screen, setScreen] = useState('S01');

  // Experiment parameters
  const [surface, setSurface] = useState('ordinary');
  const [speed, setSpeed] = useState(8); // m/s (1–20)
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [animating, setAnimating] = useState(false);

  // User state & persistence
  const [prediction, setPrediction] = useState(null);
  const [trials, setTrials] = useState([]);
  const [simResult, setSimResult] = useState(null);
  const [challengeResult, setChallengeResult] = useState(null);
  const [challengeAttempts, setChallengeAttempts] = useState(0);
  const [challengeCompleted, setChallengeCompleted] = useState(false);
  const [achievements, setAchievements] = useState([]);
  const [missionsCompleted, setMissionsCompleted] = useState([]);

  // Load progress from localStorage on mount (S11 Recovery)
  useEffect(() => {
    const saved = loadProgress();
    if (saved) {
      if (Array.isArray(saved.trials)) setTrials(saved.trials);
      if (Array.isArray(saved.achievements)) setAchievements(saved.achievements);
      if (saved.prediction) setPrediction(saved.prediction);
      if (typeof saved.challengeAttempts === 'number') setChallengeAttempts(saved.challengeAttempts);
      if (typeof saved.challengeCompleted === 'boolean') setChallengeCompleted(saved.challengeCompleted);
      if (Array.isArray(saved.missionsCompleted)) setMissionsCompleted(saved.missionsCompleted);

      // If mission_01 was completed, ensure user starts at S01 with replay allowed
      if (saved.missionsCompleted && saved.missionsCompleted.includes('mission_01')) {
        setScreen('S01');
      }
    }
  }, []);

  // Update achievements helper (saves immediately, never removes earned achievements)
  const syncAchievements = useCallback(
    (newTrials, isChallengeComplete) => {
      setAchievements((prevAchievements) => {
        const nextAchievements = evaluateAchievements(prevAchievements, newTrials, isChallengeComplete);
        saveProgress({ achievements: nextAchievements });
        return nextAchievements;
      });
    },
    []
  );

  // Surface selector handler
  const handleSurfaceChange = (newSurface) => {
    setSurface(newSurface);
    setError(null);
  };

  // Speed slider handler
  const handleSpeedChange = (newSpeed) => {
    setSpeed(newSpeed);
    setError(null);
  };

  // Prediction submit handler (S04)
  const handlePredict = (predictionData) => {
    setPrediction(predictionData);
    saveProgress({ prediction: predictionData });
    setScreen('S05');
  };

  // Run experiment handler (S05)
  const handleRunExperiment = async () => {
    const validation = validateInputs(surface, speed);
    if (!validation.valid) {
      setError(validation.error);
      return;
    }

    setLoading(true);
    setError(null);
    setAnimating(true);

    // Call existing fetchFriction API for experiment, catching any network/backend error gracefully
    try {
      const backendSurface = BACKEND_SURFACE_MAP[surface] || 'wood';
      await fetchFriction(backendSurface, 60, speed);
    } catch (apiErr) {
      // Backend may be offline or in another mode; continue seamlessly with deterministic client physics
      console.info('[SkateLabFlow] fetchFriction API call completed with notice:', apiErr?.message || apiErr);
    }

    // Precise physics calculations in JS using physics.js
    const mu = SURFACES[surface].mu;
    const decel = calcDecel(mu);
    const distance = calcDistance(speed, mu);
    const stopTime = calcStoppingTime(speed, mu);

    // Create immutable trial record
    const newTrial = {
      id: `trial_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      surface,
      speed,
      mu,
      decel,
      distance,
      ts: Date.now(),
    };

    const nextTrials = [...trials, newTrial];
    setTrials(nextTrials);

    const resultData = {
      stopping_distance_m: distance,
      deceleration_ms2: decel,
      stopping_time_s: stopTime,
      surface,
      speed,
      mu,
    };
    setSimResult(resultData);

    // Persist trial & update achievements immediately
    saveProgress({ trials: nextTrials });
    syncAchievements(nextTrials, challengeCompleted);

    setLoading(false);
    setAnimating(false);
    setScreen('S06');
  };

  // Challenge test handler (S08)
  const handleChallengeResult = (res) => {
    const nextAttempts = challengeAttempts + 1;
    setChallengeAttempts(nextAttempts);
    setChallengeResult(res);

    if (res.success) {
      setChallengeCompleted(true);
      const updatedMissions = Array.from(new Set([...missionsCompleted, 'mission_01']));
      setMissionsCompleted(updatedMissions);

      saveProgress({
        challengeAttempts: nextAttempts,
        challengeCompleted: true,
        missionsCompleted: updatedMissions,
      });

      // Award detective & possibly skate_master
      syncAchievements(trials, true);
    } else {
      saveProgress({
        challengeAttempts: nextAttempts,
      });
    }
  };

  // Reset experiment inputs
  const handleResetExperiment = () => {
    setSurface('ordinary');
    setSpeed(8);
    setError(null);
  };

  // Reset/Clear all saved user progress
  const handleClearProgress = () => {
    clearProgress();
    setTrials([]);
    setAchievements([]);
    setPrediction(null);
    setMissionsCompleted([]);
    setChallengeAttempts(0);
    setChallengeCompleted(false);
    setSimResult(null);
    setChallengeResult(null);
    setSurface('ordinary');
    setSpeed(8);
    setScreen('S01');
  };

  // Navigation steps
  const handleNext = () => {
    const sequence = ['S01', 'S02', 'S03', 'S04', 'S05', 'S06', 'S07', 'S08', 'S09', 'S10'];
    const idx = sequence.indexOf(screen);
    if (idx >= 0 && idx < sequence.length - 1) {
      setScreen(sequence[idx + 1]);
    }
  };

  const handleBack = () => {
    const sequence = ['S01', 'S02', 'S03', 'S04', 'S05', 'S06', 'S07', 'S08', 'S09', 'S10'];
    const idx = sequence.indexOf(screen);
    if (idx > 0) {
      setScreen(sequence[idx - 1]);
    }
  };

  return (
    <div style={{ width: '100%', minHeight: '600px', display: 'flex', flexDirection: 'column' }}>
      {/* Global Error Banner if any */}
      {error && (
        <div className="error-banner" style={{ maxWidth: '780px', margin: '0 auto 1.5rem', width: '100%' }}>
          ⚠ {error}
        </div>
      )}

      {/* Screen Renderer */}
      {screen === 'S01' && (
        <S01_Discovery
          onSelectActivity={() => setScreen('S02')}
          hasActivities={true}
        />
      )}

      {screen === 'S02' && (
        <S02_Introduction
          onSkip={() => setScreen('S03')}
          onReplay={() => {}}
        />
      )}

      {screen === 'S03' && (
        <S03_Mission
          onStart={() => setScreen('S04')}
        />
      )}

      {screen === 'S04' && (
        <S04_Prediction
          onPredict={handlePredict}
          onSkip={() =>
            handlePredict({
              questionId: 'stopping_surface',
              response: null,
              uncertainty: false,
              skipped: true,
            })
          }
        />
      )}

      {screen === 'S05' && (
        <S05_Experiment
          surface={surface}
          speed={speed}
          onSurface={handleSurfaceChange}
          onSpeed={handleSpeedChange}
          onRun={handleRunExperiment}
          loading={loading}
          trialCount={trials.length}
          trials={trials}
          onReset={handleResetExperiment}
        />
      )}

      {screen === 'S06' && (
        <S06_Results
          simResult={simResult}
          trials={trials}
          surface={surface}
          speed={speed}
          onNewTrial={() => setScreen('S05')}
          onContinue={() => setScreen('S07')}
        />
      )}

      {screen === 'S07' && (
        <S07_Explanation
          trials={trials}
          surface={surface}
          simResult={simResult}
          prediction={prediction}
          onContinue={() => setScreen('S08')}
        />
      )}

      {screen === 'S08' && (
        <S08_Challenge
          onResult={handleChallengeResult}
          attempts={challengeAttempts}
          onContinue={() => setScreen('S09')}
        />
      )}

      {screen === 'S09' && (
        <S09_Rewards
          achievements={achievements}
          trials={trials}
          onRestart={() => setScreen('S05')}
          onContinue={() => setScreen('S10')}
        />
      )}

      {screen === 'S10' && (
        <S10_DiscoverMore
          onRestart={() => setScreen('S01')}
          onGoToSolidState={onGoToSolidState}
          onClearProgress={handleClearProgress}
        />
      )}
    </div>
  );
}
