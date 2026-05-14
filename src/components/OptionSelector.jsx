function OptionSelector({ question, options, selectedOption, onChange, readOnly = false }) {
  return (
    <div className="option-selector">
      {question && <div className="option-question">{question}</div>}
      {options.map((option, index) => (
        <div
          key={index}
          className={`option-item ${selectedOption === index ? 'selected' : ''}`}
          onClick={() => !readOnly && onChange(index)}
        >
          <div className="option-radio">
            <input
              type="radio"
              name="option"
              checked={selectedOption === index}
              onChange={() => !readOnly && onChange(index)}
              readOnly={readOnly}
            />
            <span className="radio-circle">
              <span className="radio-dot"></span>
            </span>
          </div>
          <span className="option-label">{option.text}</span>
        </div>
      ))}
    </div>
  );
}

export default OptionSelector;
