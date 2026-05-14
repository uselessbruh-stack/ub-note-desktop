import { HiOutlinePencil, HiOutlineTrash } from 'react-icons/hi';
import { HiArrowPath, HiCheck, HiCloud } from 'react-icons/hi2';
import ChecklistItem from './ChecklistItem';
import OptionSelector from './OptionSelector';

function NoteCard({ note, index, onEdit, onDelete, onToggleCheck, onSelectOption }) {
  const formatTime = (timestamp) => {
    // Handle both Firestore Timestamp objects and ms values
    if (!timestamp && !note.updated_at_ms) return '';
    if (timestamp?.toDate) {
      const date = timestamp.toDate();
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
    if (note.updated_at_ms) {
      const date = new Date(note.updated_at_ms);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
    return '';
  };

  const renderContent = () => {
    switch (note.type) {
      case 'checklist':
        return (
          <div className="note-card-checklist">
            {(note.items || []).map((item, i) => (
              <ChecklistItem
                key={i}
                item={item}
                index={i}
                onChange={(idx) => onToggleCheck(note.id, idx)}
              />
            ))}
          </div>
        );
      case 'options':
        return (
          <div className="note-card-options">
            <OptionSelector
              question={note.question}
              options={note.options || []}
              selectedOption={note.selectedOption}
              onChange={(idx) => onSelectOption(note.id, idx)}
            />
          </div>
        );
      default:
        return <div className="note-card-content">{note.content}</div>;
    }
  };

  const typeLabels = {
    text: '📝 Text',
    checklist: '☑️ Checklist',
    options: '🔘 Options',
  };

  const getSyncIcon = () => {
    if (!note.syncStatus || note.syncStatus === 'synced') return null;
    if (note.syncStatus === 'pending_create' || note.syncStatus === 'pending_update') {
      return (
        <span className="note-sync-badge pending" title="Pending sync">
          <HiArrowPath />
        </span>
      );
    }
    return null;
  };

  return (
    <div
      className="note-card"
      style={{ animationDelay: `${index * 0.06}s` }}
    >
      <div className="note-card-header-row">
        <div className="note-card-type">{typeLabels[note.type] || '📝 Text'}</div>
        {getSyncIcon()}
      </div>
      {note.title && <div className="note-card-title">{note.title}</div>}
      {renderContent()}
      <div className="note-card-time">{formatTime(note.updated_at)}</div>
      <div className="note-card-actions">
        <button
          className="note-action-btn"
          onClick={(e) => { e.stopPropagation(); onEdit(note); }}
          title="Edit"
        >
          <HiOutlinePencil />
        </button>
        <button
          className="note-action-btn delete"
          onClick={(e) => { e.stopPropagation(); onDelete(note.id); }}
          title="Delete"
        >
          <HiOutlineTrash />
        </button>
      </div>
    </div>
  );
}

export default NoteCard;
