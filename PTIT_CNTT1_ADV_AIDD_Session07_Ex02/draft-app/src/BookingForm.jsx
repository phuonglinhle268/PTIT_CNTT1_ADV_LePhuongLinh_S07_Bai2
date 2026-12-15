import {useEffect, useState} from 'react';

const DEFAULT_FORM = {
  roomId: '1',
  title: '',
  date: '2026-12-16',
  startTime: '09:00',
  endTime: '10:00',
};

export default function BookingForm({currentUser = 'Nam', initialRoomId, initialOnBehalf = false}) {
  const [rooms, setRooms] = useState([]);
  const [colleagues, setColleagues] = useState([]);
  const [form, setForm] = useState({
    ...DEFAULT_FORM,
    roomId: initialRoomId ? String(initialRoomId) : DEFAULT_FORM.roomId,
  });
  const [bookForColleague, setBookForColleague] = useState(initialOnBehalf);
  const [colleagueName, setColleagueName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({type: '', text: ''});

  useEffect(() => {
    let active = true;
    fetch('/api/rooms')
      .then((response) => response.json())
      .then((data) => {
        if (active) setRooms(data);
      })
      .catch(() => {});

    fetch(`/api/colleagues?exclude=${encodeURIComponent(currentUser)}`)
      .then((response) => response.json())
      .then((data) => {
        if (active) setColleagues(data);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [currentUser]);

  const field = (name) => ({
    value: form[name],
    onChange: (event) => {
      setForm({...form, [name]: event.target.value});
      if (feedback.text) setFeedback({type: '', text: ''});
    },
  });

  const handleModeChange = (onBehalf) => {
    setBookForColleague(onBehalf);
    setFeedback({type: '', text: ''});
    if (!onBehalf) {
      setColleagueName('');
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    const trimmedColleague = colleagueName.trim();
    const trimmedTitle = form.title.trim();

    if (bookForColleague) {
      if (!trimmedColleague) {
        setFeedback({type: 'error', text: 'Vui lòng chọn hoặc nhập tên đồng nghiệp được đặt hộ.'});
        return;
      }
      if (trimmedColleague.toLowerCase() === currentUser.toLowerCase()) {
        setFeedback({type: 'error', text: 'Vui lòng chọn đồng nghiệp khác với bạn.'});
        return;
      }
    }

    if (!trimmedTitle) {
      setFeedback({type: 'error', text: 'Vui lòng nhập nội dung cuộc họp.'});
      return;
    }

    if (!form.date || !form.startTime || !form.endTime) {
      setFeedback({type: 'error', text: 'Vui lòng chọn đầy đủ ngày và giờ.'});
      return;
    }

    if (form.endTime <= form.startTime) {
      setFeedback({type: 'error', text: 'Giờ kết thúc phải sau giờ bắt đầu.'});
      return;
    }

    const targetOwner = bookForColleague ? trimmedColleague : currentUser;
    setSubmitting(true);
    setFeedback({type: '', text: ''});
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({
          roomId: Number(form.roomId),
          owner: targetOwner,
          bookedBy: currentUser,
          title: trimmedTitle,
          date: form.date,
          startTime: form.startTime,
          endTime: form.endTime,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setFeedback({type: 'error', text: result.error || 'Không thể đặt phòng'});
        return;
      }
      setFeedback({
        type: 'success',
        text: bookForColleague ? `Đã đặt phòng hộ ${targetOwner}` : 'Đã đặt phòng',
      });
      setForm((prev) => ({...prev, title: ''}));
    } catch {
      setFeedback({type: 'error', text: 'Không thể kết nối máy chủ'});
    } finally {
      setSubmitting(false);
    }
  };

  const submitLabel = bookForColleague
    ? colleagueName.trim()
      ? `Đặt phòng hộ ${colleagueName.trim()}`
      : 'Đặt phòng hộ đồng nghiệp'
    : 'Đặt phòng';

  return (
    <form className="booking-form" onSubmit={submit}>
      <fieldset className="booking-mode-fieldset">
        <legend className="booking-mode-legend">Người sử dụng phòng</legend>
        <div className="booking-mode-options">
          <label className={!bookForColleague ? 'mode-option active' : 'mode-option'}>
            <input
              type="radio"
              name="bookingMode"
              checked={!bookForColleague}
              onChange={() => handleModeChange(false)}
            />
            <span>Đặt cho bản thân ({currentUser})</span>
          </label>
          <label className={bookForColleague ? 'mode-option active' : 'mode-option'}>
            <input
              type="radio"
              name="bookingMode"
              checked={bookForColleague}
              onChange={() => handleModeChange(true)}
            />
            <span>Đặt hộ đồng nghiệp</span>
          </label>
        </div>
      </fieldset>

      {bookForColleague && (
        <div className="colleague-picker">
          <label>
            Đồng nghiệp được đặt hộ
            <input
              type="text"
              placeholder="Nhập tên đồng nghiệp hoặc chọn bên dưới"
              value={colleagueName}
              onChange={(event) => {
                setColleagueName(event.target.value);
                if (feedback.text) setFeedback({type: '', text: ''});
              }}
            />
          </label>
          {colleagues.length > 0 && (
            <div className="colleague-suggestions" aria-label="Gợi ý đồng nghiệp">
              {colleagues.map((colleague) => {
                const isSelected = colleagueName.trim().toLowerCase() === colleague.name.toLowerCase();
                return (
                  <button
                    key={colleague.id}
                    type="button"
                    className={isSelected ? 'colleague-chip active' : 'colleague-chip'}
                    onClick={() => {
                      setColleagueName(colleague.name);
                      if (feedback.text) setFeedback({type: '', text: ''});
                    }}
                  >
                    {colleague.name} · {colleague.department}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      <label>
        Phòng
        <select {...field('roomId')}>
          {rooms.map((room) => (
            <option key={room.id} value={room.id}>
              {room.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Nội dung
        <input placeholder="Ví dụ: Họp nhóm tuần" {...field('title')} />
      </label>
      <label>
        Ngày
        <input type="date" {...field('date')} />
      </label>
      <div className="booking-time-row">
        <label>
          Từ
          <input type="time" {...field('startTime')} />
        </label>
        <label>
          Đến
          <input type="time" {...field('endTime')} />
        </label>
      </div>
      <button type="submit" className="btn-primary" disabled={submitting}>
        {submitting ? 'Đang đặt phòng...' : submitLabel}
      </button>
      {feedback.text && (
        <p className={feedback.type === 'error' ? 'form-message error' : 'form-message success'}>
          {feedback.text}
        </p>
      )}
    </form>
  );
}
