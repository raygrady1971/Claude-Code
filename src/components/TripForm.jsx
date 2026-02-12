import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { addTrip, getTrip, updateTrip } from '../utils/storage';

export default function TripForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    name: '',
    destination: '',
    startDate: '',
    endDate: '',
    notes: '',
    budgetGoal: '',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEdit) {
      const trip = getTrip(id);
      if (trip) {
        setForm({
          name: trip.name || '',
          destination: trip.destination || '',
          startDate: trip.startDate || '',
          endDate: trip.endDate || '',
          notes: trip.notes || '',
          budgetGoal: trip.budgetGoal || '',
        });
      }
    }
  }, [id, isEdit]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!form.name.trim() || !form.destination.trim() || !form.startDate || !form.endDate) {
      setError('Please fill in all required fields.');
      return;
    }

    if (form.endDate < form.startDate) {
      setError('End date must be on or after the start date.');
      return;
    }

    const tripData = {
      ...form,
      budgetGoal: form.budgetGoal ? Number(form.budgetGoal) : 0,
    };

    if (isEdit) {
      updateTrip(id, tripData);
      navigate(`/trip/${id}`);
    } else {
      addTrip({
        ...tripData,
        itinerary: {},
        packingList: [],
        expenses: [],
      });
      navigate('/');
    }
  }

  return (
    <div className="trip-form">
      <h1>{isEdit ? 'Edit Trip' : 'Plan a New Trip'}</h1>
      <form onSubmit={handleSubmit}>
        {error && <p className="form-error">{error}</p>}

        <label>
          Trip Name *
          <input name="name" value={form.name} onChange={handleChange} placeholder="Summer Getaway" />
        </label>

        <label>
          Destination *
          <input name="destination" value={form.destination} onChange={handleChange} placeholder="Paris, France" />
        </label>

        <div className="form-row">
          <label>
            Start Date *
            <input type="date" name="startDate" value={form.startDate} onChange={handleChange} />
          </label>
          <label>
            End Date *
            <input type="date" name="endDate" value={form.endDate} onChange={handleChange} />
          </label>
        </div>

        <label>
          Budget Goal ($)
          <input type="number" name="budgetGoal" value={form.budgetGoal} onChange={handleChange} placeholder="2000" min="0" />
        </label>

        <label>
          Notes
          <textarea name="notes" value={form.notes} onChange={handleChange} placeholder="Any notes about your trip..." rows={3} />
        </label>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">{isEdit ? 'Save Changes' : 'Create Trip'}</button>
          <button type="button" className="btn" onClick={() => navigate(-1)}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
