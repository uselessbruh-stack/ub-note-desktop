import { useState, useEffect } from 'react';
import { HiPlus, HiX } from 'react-icons/hi';

function NoteModal({ note, onClose, onSave }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [checklistItems, setChecklistItems] = useState([]);
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState([]);

  useEffect(() => {
    if (note) {
      setTitle(note.title || '');
      setContent(note.content || '');
      setChecklistItems(note.items ? note.items.map(i => ({ ...i })) : []);
      setQuestion(note.question || '');
      setOptions(note.options ? note.options.map(o => ({ ...o })) : []);
    }
  }, [note]);

  if (!note) return null;

  const handleSave = () => {
    if (!title.trim()) return;

    const updated = { title: title.trim() };

    if (note.type === 'text') {
      updated.content = content.trim();
    } else if (note.type === 'checklist') {
      updated.items = checklistItems.filter(i => i.text.trim());
    } else if (note.type === 'options') {
      updated.question = question.trim();
      updated.options = options.filter(o => o.text.trim());
    }

    onSave(note.id, updated);
    onClose();
  };

  const addChecklistItem = () => {
    setChecklistItems([...checklistItems, { text: '', checked: false }]);
  };

  const updateChecklistItem = (index, value) => {
    const updated = [...checklistItems];
    updated[index] = { ...updated[index], text: value };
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
    updated[index] = { ...updated[index], text: value };
    setOptions(updated);
  };

  const removeOption = (index) => {
    if (options.length <= 2) return;
    setOptions(options.filter((_, i) => i !== index));
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-title">Edit Note</div>

        <input
          className="input-bar-title"
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          autoFocus
        />

        {note.type === 'text' && (
          <textarea
            className="input-content-area"
            placeholder="Write your note…"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4}
          />
        )}

        {note.type === 'checklist' && (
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

        {note.type === 'options' && (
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

        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-submit" onClick={handleSave} disabled={!title.trim()}>
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

export default NoteModal;
