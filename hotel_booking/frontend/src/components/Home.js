import { useState, useEffect } from 'react';
import axios from 'axios';
import { Container, Row, Col, Form, Button, Card, Spinner } from 'react-bootstrap';
import RoomCard from './RoomCard';

function Home() {
  const [city, setCity] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [roomType, setRoomType] = useState('');
  const [rooms, setRooms] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Hàm lấy danh sách phòng
  const fetchRooms = async (filters = {}) => {
    setIsLoading(true);
    try {
      const res = await axios.get('http://localhost:5000/api/rooms/search', {
        params: filters,
      });
      setRooms(res.data);
    } catch (err) {
      console.error('Lỗi tìm kiếm phòng:', err);
      setRooms([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Tự động lấy tất cả phòng còn trống khi trang được tải
  useEffect(() => {
    fetchRooms(); // Gọi API không truyền tham số
  }, []);

  // Xử lý tìm kiếm khi nhấn nút
  const handleSearch = async (e) => {
    e.preventDefault();
    const filters = {};
    if (city) filters.city = city;
    if (maxPrice) filters.maxPrice = maxPrice;
    if (minPrice) filters.minPrice = minPrice;
    if (roomType) filters.roomType = roomType;
    await fetchRooms(filters);
  };

  return (
    <Container className="my-4">
      <Card className="shadow-sm mb-4">
        <Card.Body>
          <h2 className="text-center mb-4 text-primary">Tìm kiếm phòng khách sạn</h2>
          <Form onSubmit={handleSearch}>
            <Row className="g-3 align-items-center">
              <Col xs={12} md={3}>
                <Form.Group>
                  <Form.Label>Thành phố</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Nhập thành phố"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col xs={12} md={2}>
                <Form.Group>
                  <Form.Label>Giá tối thiểu (VND)</Form.Label>
                  <Form.Control
                    type="number"
                    placeholder="Nhập giá tối thiểu"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col xs={12} md={2}>
                <Form.Group>
                  <Form.Label>Giá tối đa (VND)</Form.Label>
                  <Form.Control
                    type="number"
                    placeholder="Nhập giá tối đa"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col xs={12} md={3}>
                <Form.Group>
                  <Form.Label>Loại phòng</Form.Label>
                  <Form.Select
                    value={roomType}
                    onChange={(e) => setRoomType(e.target.value)}
                  >
                    <option value="">Tất Cả</option>
                    <option value="single">Đơn</option>
                    <option value="double">Đôi</option>
                    <option value="family">Gia đình</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col xs={12} md={2} className="d-flex align-items-end">
                <Button type="submit" variant="primary" className="w-100">
                  <i className="bi bi-search me-2"></i>Tìm kiếm
                </Button>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>
      <h3 className="mb-3">Kết quả tìm kiếm</h3>
      {isLoading ? (
        <div className="text-center">
          <Spinner animation="border" variant="primary" />
          <p className="text-muted mt-2">Đang tải...</p>
        </div>
      ) : rooms.length > 0 ? (
        <Row xs={1} md={2} lg={3} className="g-4">
          {rooms.map((room) => (
            <Col key={room.id}>
              <RoomCard room={room} />
            </Col>
          ))}
        </Row>
      ) : (
        <p className="text-muted">Không tìm thấy phòng. Vui lòng thử lại với các bộ lọc khác.</p>
      )}
    </Container>
  );
}

export default Home;