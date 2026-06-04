import { useState, useEffect, useRef } from "react";
import Card from "./components/Card";

import clickSound from "./assets/click.mp3";
import matchSound from "./assets/match.mp3";
import winSound from "./assets/win.mp3";

import "./App.css";

const allCards = [
  { src: "🍎" },
  { src: "🍌" },
  { src: "🍇" },
  { src: "🍓" },
  { src: "🍉" },
  { src: "🍒" },
  { src: "🥝" },
  { src: "🍍" },
  { src: "🥥" },
  { src: "🍑" },
  { src: "🍋" },
  { src: "🥭" },
];

function App() {
  const clickAudio = useRef(new Audio(clickSound));
  const matchAudio = useRef(new Audio(matchSound));
  const winAudio = useRef(new Audio(winSound));

  const [started, setStarted] = useState(false);

  const [cards, setCards] = useState([]);
  const [choiceOne, setChoiceOne] = useState(null);
  const [choiceTwo, setChoiceTwo] = useState(null);
  const [turns, setTurns] = useState(0);
  const [disabled, setDisabled] = useState(false);

  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(
    Number(localStorage.getItem("bestScore")) || 0
  );

  const [leaderboard, setLeaderboard] = useState(
    JSON.parse(localStorage.getItem("leaderboard")) || []
  );

  const [lives, setLives] = useState(20);
  const [level, setLevel] = useState(1);
  const [time, setTime] = useState(0);
  const [gameWon, setGameWon] = useState(false);

  const getLevelCards = () => {
    const pairs = Math.min(5 + level, allCards.length);
    return allCards.slice(0, pairs);
  };

  const shuffleCards = () => {
    const selectedCards = getLevelCards();

    const shuffledCards = [...selectedCards, ...selectedCards]
      .sort(() => Math.random() - 0.5)
      .map((card) => ({
        ...card,
        id: Math.random(),
        matched: false,
      }));

    setCards(shuffledCards);
    setChoiceOne(null);
    setChoiceTwo(null);
    setTurns(0);
  };

  const handleChoice = (card) => {
    clickAudio.current.currentTime = 0;
    clickAudio.current.play();

    if (!disabled) {
      choiceOne ? setChoiceTwo(card) : setChoiceOne(card);
    }
  };

  useEffect(() => {
    if (choiceOne && choiceTwo) {
      setDisabled(true);

      if (choiceOne.src === choiceTwo.src) {
        matchAudio.current.currentTime = 0;
        matchAudio.current.play();

        setScore((prev) => prev + 100);

        setCards((prevCards) =>
          prevCards.map((card) =>
            card.src === choiceOne.src
              ? { ...card, matched: true }
              : card
          )
        );

        resetTurn();
      } else {
        setLives((prev) => prev - 1);

        setTimeout(() => {
          resetTurn();
        }, 1000);
      }
    }
  }, [choiceOne, choiceTwo]);

  const resetTurn = () => {
    setChoiceOne(null);
    setChoiceTwo(null);
    setTurns((prev) => prev + 1);
    setDisabled(false);
  };

  useEffect(() => {
    if (started) {
      shuffleCards();
    }
  }, [level, started]);

  useEffect(() => {
    let interval;

    if (started && !gameWon) {
      interval = setInterval(() => {
        setTime((prev) => prev + 1);
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [started, gameWon]);

  useEffect(() => {
    if (
      cards.length > 0 &&
      cards.every((card) => card.matched)
    ) {
      winAudio.current.currentTime = 0;
      winAudio.current.play();

      setGameWon(true);
      setScore((prev) => prev + 500);
    }
  }, [cards]);

  useEffect(() => {
    if (score > bestScore) {
      setBestScore(score);
      localStorage.setItem("bestScore", score);
    }
  }, [score, bestScore]);

  useEffect(() => {
    if (lives <= 0) {
      const updated = [...leaderboard, score]
        .sort((a, b) => b - a)
        .slice(0, 5);

      localStorage.setItem(
        "leaderboard",
        JSON.stringify(updated)
      );

      setLeaderboard(updated);

      alert("💀 Game Over!");
      restartGame();
    }
  }, [lives]);

  const nextLevel = () => {
    setLevel((prev) => prev + 1);
    setTime(0);
    setGameWon(false);
  };

  const restartGame = () => {
    setLevel(1);
    setScore(0);
    setTime(0);
    setLives(5);
    setGameWon(false);
    shuffleCards();
  };

  if (!started) {
    return (
      <div className="App">
        <h1>🧠 Memory Quest</h1>

        <h2>Match all cards and conquer every level!</h2>

        <button
          onClick={() => setStarted(true)}
          style={{
            padding: "15px 30px",
            fontSize: "20px",
            cursor: "pointer",
            borderRadius: "10px",
          }}
        >
          ▶️ Start Game
        </button>

        <h3 style={{ marginTop: "30px" }}>
          🥇 Best Score: {bestScore}
        </h3>
      </div>
    );
  }

  return (
    <div className="App">
      <h1>🧠 Memory Quest</h1>

      <div className="stats">
        <h3>🏆 Level: {level}</h3>
        <h3>🎯 Score: {score}</h3>
        <h3>🥇 Best Score: {bestScore}</h3>
        <h3>❤️ Lives: {lives}</h3>
        <h3>⏱️ Time: {time}s</h3>
        <h3>🔄 Turns: {turns}</h3>
      </div>

      {gameWon && (
        <div className="winner">
          <h2>🎉 Level {level} Completed!</h2>

          {level < 7 ? (
            <button onClick={nextLevel}>
              Next Level ➡️
            </button>
          ) : (
            <>
              <h2>🏆 You Finished The Game!</h2>
              <button onClick={restartGame}>
                Play Again
              </button>
            </>
          )}
        </div>
      )}

      <div className="card-grid">
        {cards.map((card) => (
          <Card
            key={card.id}
            card={card}
            handleChoice={handleChoice}
            flipped={
              card === choiceOne ||
              card === choiceTwo ||
              card.matched
            }
          />
        ))}
      </div>

      <div
        style={{
          marginTop: "30px",
          background: "rgba(255,255,255,0.1)",
          padding: "20px",
          borderRadius: "15px",
          maxWidth: "400px",
          marginLeft: "auto",
          marginRight: "auto",
        }}
      >
        <h2>🏆 Leaderboard</h2>

        {leaderboard.length === 0 ? (
          <p>No scores yet</p>
        ) : (
          leaderboard.map((score, index) => (
            <p key={index}>
              {index + 1}. {score}
            </p>
          ))
        )}
      </div>
    </div>
  );
}

export default App;