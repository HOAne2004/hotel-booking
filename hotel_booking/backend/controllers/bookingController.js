const db = require('../config/db');
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

exports.getBooking = (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  db.query(
    'SELECT b.*, r.hotel_name, r.city, r.room_type FROM bookings b JOIN rooms r ON b.room_id = r.id WHERE b.id = ? AND b.user_id = ?',
    [id, userId],
    (err, results) => {
      if (err || results.length === 0) return res.status(400).json({ message: 'Booking not found' });
      res.json(results[0]);
    }
  );
};

exports.createBooking = (req, res) => {
  const { roomId, checkIn, checkOut } = req.body;
  const userId = req.user.id;

  db.query('SELECT price FROM rooms WHERE id = ?', [roomId], (err, results) => {
    if (err || results.length === 0) return res.status(400).json({ message: 'Room not found' });

    const pricePerDay = results[0].price;
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const days = (checkOutDate - checkInDate) / (1000 * 60 * 60 * 24);
    const totalPrice = days * pricePerDay;

    db.query(
      'INSERT INTO bookings (user_id, room_id, check_in, check_out, total_price) VALUES (?, ?, ?, ?, ?)',
      [userId, roomId, checkIn, checkOut, totalPrice],
      (err, result) => {
        if (err) return res.status(500).json({ message: 'Server error' });
        res.json({ bookingId: result.insertId, totalPrice });
      }
    );
  });
};

exports.completePayment = (req, res) => {
  const { bookingId } = req.body;
  const userId = req.user.id;

  db.query(
    'SELECT b.*, r.hotel_name, r.city, r.price, r.room_type, u.email FROM bookings b JOIN rooms r ON b.room_id = r.id JOIN users u ON b.user_id = u.id WHERE b.id = ? AND b.user_id = ?',
    [bookingId, userId],
    (err, results) => {
      if (err || results.length === 0) return res.status(400).json({ message: 'Booking not found' });

      const booking = results[0];
      if (booking.status === 'paid') {
        return res.status(400).json({ message: 'Booking already paid' });
      }
      
      db.query('UPDATE bookings SET status = ? WHERE id = ?', ['paid', bookingId], (err) => {
        if (err) return res.status(500).json({ message: 'Server error' });

        db.query('UPDATE rooms SET is_available = FALSE WHERE id = ?', [booking.room_id]);
        // res.json({ message: 'Hủy đặt phòng thành công' });
        const mailOptions = {
          from: process.env.EMAIL_USER,
          to: booking.email,
          subject: 'Xác nhận thanh toán đặt phòng',
          html: `
            <h3>Đặt phòng thành công</h3>
            <p>Khách sạn: ${booking.hotel_name}</p>
            <p>Thành phố: ${booking.city}</p>
            <p>Loại phòng: ${booking.room_type}</p>
            <p>Tổng giá: ${booking.total_price} VND</p>
            <p>Vui lòng kiểm tra thông tin đặt phòng.</p>
          `,
        };

        transporter.sendMail(mailOptions, (err) => {
          if (err) {
            console.error('Failed to send email:', err);
            return res.status(500).json({ message: 'Failed to send email' });
          }
          res.send(`<h3>Bạn đã thanh toán thành công</h3>`);

        });
      });
    }
  );
};

exports.waitConfirm = (req, res) => {
  const { bookingId } = req.body;
  const userId = req.user.id;

  db.query(
    'SELECT b.*, r.hotel_name, r.city, r.price, r.room_type, u.email FROM bookings b JOIN rooms r ON b.room_id = r.id JOIN users u ON b.user_id = u.id WHERE b.id = ? AND b.user_id = ?',
    [bookingId, userId],
    (err, results) => {
      if (err || results.length === 0) return res.status(400).json({ message: 'Booking not found' });

      const booking = results[0];
      if (booking.status !== 'pending') {
        return res.status(400).json({ message: 'Booking is not in pending status' });
      }

      db.query('UPDATE bookings SET status = ? WHERE id = ?', ['waiting', bookingId], (err) => {
        if (err) return res.status(500).json({ message: 'Server error' });

        const confirmUrl = `http://localhost:5000/api/bookings/confirm/${bookingId}`;
        const mailOptions = {
          from: process.env.EMAIL_USER,
          to: 'thuc7acxh@gmail.com',
          subject: 'Yêu cầu xác nhận thanh toán đặt phòng',
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h3>Yêu cầu xác nhận thanh toán</h3>
              <p>Đặt phòng ID: ${bookingId}</p>
              <p>Khách sạn: ${booking.hotel_name}</p>
              <p>Thành phố: ${booking.city}</p>
              <p>Loại phòng: ${booking.room_type}</p>
              <p>Giá phòng: ${booking.price} VND/ngày</p>
              <p>Tổng giá: ${booking.total_price} VND</p>
              <p>
                <a href="${confirmUrl}" style="display: inline-block; background-color: #28a745; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
                  Xác nhận đã thanh toán thành công
                </a>
              </p>
            </div>
          `,
        };

        transporter.sendMail(mailOptions, (err) => {
          if (err) return res.status(500).json({ message: 'Gửi Email cho Admin thất bại' });
          res.json({ message: 'Đang chờ admin xác nhận thanh toán.' });//////
        });
      });
    }
  );
};

exports.confirmPayment = (req, res) => {
  const { bookingId } = req.params;

  db.query(
    'SELECT b.*, r.hotel_name, r.city, r.price, r.room_type, u.email, u.id AS user_id FROM bookings b JOIN rooms r ON b.room_id = r.id JOIN users u ON b.user_id = u.id WHERE b.id = ?',
    [bookingId],
    (err, results) => {
      if (err || results.length === 0) return res.status(400).json({ message: 'Booking not found' });

      const booking = results[0];
      if (booking.status !== 'waiting') {
        return res.status(400).json({ message: 'Booking is not in waiting status' });
      }

      // Gọi completePayment với userId từ booking
      exports.completePayment(
        { body: { bookingId }, user: { id: booking.user_id } },
        {
          status: (code) => ({
            json: (data) => res.status(code).send(`<h3>${data.message}</h3>`), // Trả về HTML đơn giản
          }),
        }
      );
    }
  );
};

exports.cancelBooking = (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  db.query(
    'SELECT * FROM bookings WHERE id = ? AND user_id = ?',
    [id, userId],
    (err, results) => {
      if (err || results.length === 0) return res.status(400).json({ message: 'Booking not found' });

      const booking = results[0];
      db.query('DELETE FROM bookings WHERE id = ?', [id], (err) => {
        if (err) return res.status(500).json({ message: 'Server error' });

        db.query('UPDATE rooms SET is_available = TRUE WHERE id = ?', [booking.room_id], (err) => {
          if (err) return res.status(500).json({ message: 'Server error' });
          res.json({ message: 'Hủy đặt phòng thành công' });
        });
      });
    }
  );
};
exports.checkBookingStatus = (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  db.query(
    'SELECT status FROM bookings WHERE id = ? AND user_id = ?',
    [id, userId],
    (err, results) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ message: 'Server error' });
      }
      if (results.length === 0) return res.status(400).json({ message: 'Booking not found' });
      res.json({ status: results[0].status });
    }
  );
};