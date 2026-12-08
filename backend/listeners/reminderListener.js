const appointmentEvents = require('../events/appointmentEvents');

appointmentEvents.on('appointment-booked', ({ appointmentNo, doctorName, date, timeSlot }) => {
  try {
    const startTs = new Date().toISOString();
    console.log(`[REMINDER] start [${startTs}] appointment=${appointmentNo} doctor=${doctorName} slot=${timeSlot}`);

    setTimeout(() => {
      try {
        const doneTs = new Date().toISOString();
        const formattedDate = new Date(date).toISOString().split('T')[0];
        console.log(
          `[REMINDER] done [${doneTs}] SMS sent for ${appointmentNo} (${doctorName} on ${formattedDate} at ${timeSlot})`
        );
      } catch (err) {
        console.error('[REMINDER] error in async callback:', err.message);
      }
    }, 2000);
  } catch (err) {
    console.error('[REMINDER] error:', err.message);
  }
});
