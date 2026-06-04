function Card({ card, handleChoice, flipped }) {
  const handleClick = () => {
    handleChoice(card);
  };

  return (
    <div className="card">
      <div className={flipped ? "card-inner flipped" : "card-inner"}>
        <div className="card-front">
          {card.src}
        </div>

        <div
          className="card-back"
          onClick={handleClick}
        >
          ❓
        </div>
      </div>
    </div>
  );
}

export default Card;