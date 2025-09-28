import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import '../styles/PollCreator.css';

const PollCreator = ({ onCreatePoll, canCreate, currentPoll }) => {
  const { isLoading, error } = useSelector(state => state.poll);
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [timeLimit, setTimeLimit] = useState(60);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleAddOption = () => {
    if (options.length < 6) {
      setOptions([...options, '']);
    }
  };

  const handleRemoveOption = (index) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!question.trim()) {
      return;
    }

    const validOptions = options.filter(opt => opt.trim() !== '');
    if (validOptions.length < 2) {
      return;
    }

    onCreatePoll({
      question: question.trim(),
      options: validOptions.map(opt => opt.trim()),
      timeLimit: timeLimit,
    });

    // Reset form
    setQuestion('');
    setOptions(['', '']);
    setTimeLimit(60);
  };

  const isFormValid = () => {
    return question.trim() !== '' && 
           options.filter(opt => opt.trim() !== '').length >= 2;
  };

  const getDisabledReason = () => {
    if (!canCreate) {
      if (currentPoll && currentPoll.isActive) {
        return 'Wait for all students to answer the current poll';
      }
      return 'A poll is currently active';
    }
    return null;
  };

  return (
    <div className="poll-creator">
      <form onSubmit={handleSubmit} className="poll-form">
        <div className="form-group">
          <label htmlFor="question" className="form-label">
            Poll Question *
          </label>
          <textarea
            id="question"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Enter your poll question here..."
            className="form-input form-textarea"
            rows="3"
            maxLength="500"
            disabled={!canCreate}
          />
          <div className="char-count">
            {question.length}/500
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">
            Answer Options * (minimum 2, maximum 6)
          </label>
          <div className="options-list">
            {options.map((option, index) => (
              <div key={index} className="option-input-group">
                <div className="option-label">
                  {String.fromCharCode(65 + index)}
                </div>
                <input
                  type="text"
                  value={option}
                  onChange={(e) => handleOptionChange(index, e.target.value)}
                  placeholder={`Option ${String.fromCharCode(65 + index)}`}
                  className="form-input option-input"
                  maxLength="200"
                  disabled={!canCreate}
                />
                {options.length > 2 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveOption(index)}
                    className="remove-option-btn"
                    disabled={!canCreate}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="18" y1="6" x2="6" y2="18"/>
                      <line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                  </button>
                )}
              </div>
            ))}
          </div>
          
          {options.length < 6 && (
            <button
              type="button"
              onClick={handleAddOption}
              className="add-option-btn"
              disabled={!canCreate}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19"/>
                <line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              Add Option
            </button>
          )}
        </div>

        <div className="advanced-settings">
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="advanced-toggle"
            disabled={!canCreate}
          >
            <svg 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2"
              className={`chevron ${showAdvanced ? 'expanded' : ''}`}
            >
              <polyline points="6,9 12,15 18,9"/>
            </svg>
            Advanced Settings
          </button>

          {showAdvanced && (
            <div className="advanced-content">
              <div className="form-group">
                <label htmlFor="timeLimit" className="form-label">
                  Time Limit (seconds)
                </label>
                <div className="time-input-group">
                  <input
                    type="range"
                    id="timeLimit"
                    min="30"
                    max="300"
                    step="30"
                    value={timeLimit}
                    onChange={(e) => setTimeLimit(parseInt(e.target.value))}
                    className="time-slider"
                    disabled={!canCreate}
                  />
                  <div className="time-display">
                    {timeLimit}s
                  </div>
                </div>
                <div className="time-presets">
                  {[30, 60, 120, 180].map(preset => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setTimeLimit(preset)}
                      className={`time-preset ${timeLimit === preset ? 'active' : ''}`}
                      disabled={!canCreate}
                    >
                      {preset}s
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {!canCreate && (
          <div className="warning-message">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
              <line x1="12" y1="9" x2="12" y2="13"/>
              <line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
            {getDisabledReason()}
          </div>
        )}

        <button
          type="submit"
          className={`btn btn-primary create-poll-btn ${!canCreate || !isFormValid() ? 'disabled' : ''}`}
          disabled={!canCreate || !isFormValid() || isLoading}
        >
          {isLoading ? (
            <>
              <span className="loading-spinner"></span>
              Creating Poll...
            </>
          ) : (
            <>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 5v14M5 12l7 7 7-7"/>
              </svg>
              Create Poll
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default PollCreator;