import { HiCheck } from 'react-icons/hi';

function ChecklistItem({ item, index, onChange, readOnly = false }) {
  return (
    <div className="checklist-item">
      <div className="checklist-checkbox">
        <input
          type="checkbox"
          checked={item.checked}
          onChange={() => !readOnly && onChange(index)}
          readOnly={readOnly}
        />
        <span className="checkmark">
          <HiCheck />
        </span>
      </div>
      <span className={`checklist-label ${item.checked ? 'checked' : ''}`}>
        {item.text}
      </span>
    </div>
  );
}

export default ChecklistItem;
