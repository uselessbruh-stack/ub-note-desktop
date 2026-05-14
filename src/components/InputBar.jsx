import { useState } from 'react';
import { HiOutlineDocumentText, HiOutlineClipboardList, HiOutlineViewList, HiPlus, HiX } from 'react-icons/hi';

function InputBar({ onSubmit }) {
  const [expanded, setExpanded] = useState(false);
  const [type, setType] = useState('text');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [checklistItems, setChecklistItems] = useState([{ text: '', checked: false }]);
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState([{ text: '' }, { text: '' }]);

  const resetForm = () => {
    setTitle('');
    setContent('');
    setType('text');
    setChecklistItems([{ text: '', checked: false }]);
    setQuestion('');
    setOptions([{ text: '' }, { text: '' }]);
    setExpanded(false);
  };

  const handleSubmit = () => {
    if (!title.trim()) return;

    const noteData = { title: title.trim(), type };

    if (type === 'text') {
      if (!content.trim()) return;
      noteData.content = content.trim();
    } else if (type === 'checklist') {
      const validItems = checklistItems.filter(item => item.text.trim());
      if (validItems.length === 0) return;
      noteData.items = validItems.map(item => ({ text: item.text.trim(), checked: false }));
    } else if (type === 'options') {
      if (!question.trim()) return;
      const validOptions = options.filter(opt => opt.text.trim());
      if (validOptions.length < 2) return;
      noteData.question = question.trim();
      noteData.options = validOptions.map(opt => ({ text: opt.text.trim() }));
      noteData.selectedOption = null;
    }

    onSubmit(noteData);
    resetForm();
  };

  const addChecklistItem = () => {
    setChecklistItems([...checklistItems, { text: '', checked: false }]);
  };

  const updateChecklistItem = (index, value) => {
    const updated = [...checklistItems];
    updated[index].text = value;
    setChecklistItems(updated);
  };

  const removeChecklistItem = (index) => {
    if (checklistItems.length <= 1) return;
    setChecklistItems(checklistItems.filter((_, i) => i !== index));
  };

  const addOption = () => {
    setOptions([...options, { text: '' }]);
  };

  const updateOption = (index, value) => {
    const updated = [...options];
    updated[index].text = value;
    setOptions(updated);
  };

  const removeOption = (index) => {
    if (options.length <= 2) return;
    setOptions(options.filter((_, i) => i !== index));
  };

  const isValid = () => {
    if (!title.trim()) return false;
    if (type === 'text') return content.trim().length > 0;
    if (type === 'checklist') return checklistItems.some(item => item.text.trim());
    if (type === 'options') return question.trim() && options.filter(o => o.text.trim()).length >= 2;
    return false;
  };

  if (!expanded) {
    return (
      <div className="input-bar input-bar-collapsed" onClick={() => setExpanded(true)}>
        <span className="input-bar-placeholder">✏️ Take a note…</span>
      </div>
    );
  }

  return (
    <div className="input-bar">
      <div className="input-bar-header">
        <input
          className="input-bar-title"
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          autoFocus
        />
      </div>

      <div className="type-selector">
        <button
          className={`type-btn ${type === 'text' ? 'active' : ''}`}
          onClick={() => setType('text')}
        >
          <HiOutlineDocumentText /> Text
        </button>
        <button
          className={`type-btn ${type === 'checklist' ? 'active' : ''}`}
          onClick={() => setType('checklist')}
        >
          <HiOutlineClipboardList /> Checklist
        </button>
        <button
          className={`type-btn ${type === 'options' ? 'active' : ''}`}
          onClick={() => setType('options')}
        >
          <HiOutlineViewList /> Options
        </button>
      </div>

      {type === 'text' && (
        <textarea
          className="input-content-area"
          placeholder="Write your note…"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={3}
        />
      )}

      {type === 'checklist' && (
        <div className="checklist-input-area">
          {checklistItems.map((item, index) => (
            <div className="checklist-input-row" key={index}>
              <input
                type="text"
                placeholder={`Item ${index + 1}`}
                value={item.text}
                onChange={(e) => updateChecklistItem(index, e.target.value)}
              />
              <button
                className="remove-item-btn"
                onClick={() => removeChecklistItem(index)}
                title="Remove"
              >
                <HiX />
              </button>
            </div>
          ))}
          <button className="add-item-btn" onClick={addChecklistItem}>
            <HiPlus /> Add item
          </button>
        </div>
      )}

      {type === 'options' && (
        <div className="options-input-area">
          <input
            className="options-question-input"
            type="text"
            placeholder="Your question…"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />
          {options.map((option, index) => (
            <div className="option-input-row" key={index}>
              <div className="option-radio-placeholder"></div>
              <input
                type="text"
                placeholder={`Option ${index + 1}`}
                value={option.text}
                onChange={(e) => updateOption(index, e.target.value)}
              />
              <button
                className="remove-item-btn"
                onClick={() => removeOption(index)}
                title="Remove"
              >
                <HiX />
              </button>
            </div>
          ))}
          <button className="add-item-btn" onClick={addOption}>
            <HiPlus /> Add option
          </button>
        </div>
      )}

      <div className="input-bar-footer">
        <button className="btn-cancel" onClick={resetForm}>Cancel</button>
        <button className="btn-submit" onClick={handleSubmit} disabled={!isValid()}>
          Save Note
        </button>
      </div>
    </div>
  );
}

export default InputBar;
