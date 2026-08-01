import React, { useState, useEffect } from 'react';

const CountdownTimer = ({ daysRemaining, expiryDate, allocationId }) => {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const expiry = new Date(expiryDate).getTime();
      const diff = expiry - now;

      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((diff % (1000 * 60)) / 1000),
      });
    };

    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(interval);
  }, [expiryDate]);

  const urgency = daysRemaining <= 2 ? 'timer-urgent' : daysRemaining <= 5 ? 'timer-warning' : 'timer-normal';

  const handleDownloadPDF = () => {
    window.open(`/api/allocations/${allocationId}/download/pdf`, '_blank');
  };

  const handleDownloadExcel = () => {
    window.open(`/api/allocations/${allocationId}/download/excel`, '_blank');
  };

  return (
    <section className={`countdown-section ${urgency}`} aria-label="Allocation countdown">
      <div className="countdown-inner">
        <div className="countdown-left">
          <h2 className="countdown-title">
            {daysRemaining === 0 ? '⚠ Allocation Expiring Soon' : '⏱ Next Rotation In'}
          </h2>
          <p className="countdown-subtitle">
            Room allocation valid until{' '}
            <strong>{new Date(expiryDate).toLocaleDateString('en-IN', {
              weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
            })}</strong>
          </p>

          <div className="timer-blocks" aria-live="polite" aria-atomic="true">
            {[
              { value: timeLeft.days, label: 'Days' },
              { value: timeLeft.hours, label: 'Hours' },
              { value: timeLeft.minutes, label: 'Minutes' },
              { value: timeLeft.seconds, label: 'Seconds' },
            ].map(({ value, label }) => (
              <div className="timer-block" key={label}>
                <span className="timer-value">{String(value).padStart(2, '0')}</span>
                <span className="timer-label">{label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="countdown-right">
          <h3 className="download-title">📥 Download Report</h3>
          <p className="download-subtitle">Save the current allocation as a document</p>
          <div className="download-btns">
            <button className="btn btn-download-pdf" onClick={handleDownloadPDF} aria-label="Download PDF report">
              <span>📄</span> Download PDF
            </button>
            <button className="btn btn-download-excel" onClick={handleDownloadExcel} aria-label="Download Excel report">
              <span>📊</span> Download Excel
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CountdownTimer;
