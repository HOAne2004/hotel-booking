const db = require('../config/db');

exports.searchRooms = (req, res) => {
  const { city, maxPrice,minPrice, roomType } = req.query;
  let query = 'SELECT * FROM rooms WHERE is_available = TRUE';
  const params = [];

  // Nếu không có bộ lọc, chỉ trả về phòng còn trống (kiểm tra bookings)
  if (!city && !maxPrice && !roomType) {
    query += `
      AND id NOT IN (
        SELECT room_id
        FROM bookings
        WHERE status IN ('pending', 'confirmed', 'waiting')
        AND (
          CURDATE() BETWEEN check_in AND check_out
          OR check_in >= CURDATE()
        )
      )
    `;
  }

  // Bộ lọc
  if (city) {
    query += ' AND city = ?';
    params.push(city);
  }
  if (minPrice){
    query+= ' AND price >= ?'
    params.push(minPrice);
  }
  if (maxPrice) {
    query += ' AND price <= ?';
    params.push(maxPrice);
  }
  if (roomType) {
    query += ' AND room_type = ?';
    params.push(roomType);
  }

  db.query(query, params, (err, results) => {
    if (err) {
      console.error('Error searching rooms:', err);
      return res.status(500).json({ message: 'Server error' });
    }
    res.json(results);
  });
};