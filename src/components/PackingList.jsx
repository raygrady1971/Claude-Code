import { useState } from 'react';

export default function PackingList({ trip, onUpdate }) {
  const [newItem, setNewItem] = useState('');

  const items = trip.packingList || [];

  function handleAdd() {
    const text = newItem.trim();
    if (!text) return;

    const packingList = [...items, { id: crypto.randomUUID(), text, packed: false }];
    onUpdate({ packingList });
    setNewItem('');
  }

  function handleToggle(id) {
    const packingList = items.map((item) =>
      item.id === id ? { ...item, packed: !item.packed } : item
    );
    onUpdate({ packingList });
  }

  function handleRemove(id) {
    const packingList = items.filter((item) => item.id !== id);
    onUpdate({ packingList });
  }

  const packedCount = items.filter((i) => i.packed).length;

  return (
    <div className="packing-list">
      <h2>Packing List</h2>
      {items.length > 0 && (
        <p className="packing-progress">
          {packedCount} / {items.length} packed
        </p>
      )}

      <div className="add-row">
        <input
          placeholder="Add an item..."
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAdd())}
        />
        <button className="btn btn-sm btn-primary" onClick={handleAdd}>Add</button>
      </div>

      <ul className="checklist">
        {items.map((item) => (
          <li key={item.id} className={item.packed ? 'packed' : ''}>
            <label>
              <input type="checkbox" checked={item.packed} onChange={() => handleToggle(item.id)} />
              <span>{item.text}</span>
            </label>
            <button className="btn btn-sm btn-danger" onClick={() => handleRemove(item.id)}>x</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
