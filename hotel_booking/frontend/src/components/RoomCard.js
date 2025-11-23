import { useNavigate } from 'react-router-dom';
import { Card, Button } from 'react-bootstrap';

function RoomCard({ room }) {
  const navigate = useNavigate();

  return (
    <Card className="shadow-sm h-100" style={{ transition: 'transform 0.3s, box-shadow 0.3s' }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-5px)';
        e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.2)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 2px 5px rgba(0,0,0,0.1)';
      }}
    >
      <Card.Img
        variant="top"
        src={room.image_url || 'https://via.placeholder.com/300x200'}
        alt={room.hotel_name}
        style={{ height: '200px', objectFit: 'cover' }}
      />
      <Card.Body>
        <Card.Title className="text-primary">{room.hotel_name}</Card.Title>
        <Card.Text>
          <strong>Thành phố:</strong> {room.city}<br />
          <strong>Giá:</strong> {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(room.price)}<br />
          <strong>Loại phòng:</strong> {room.room_type === 'single' ? 'Đơn' : room.room_type === 'double' ? 'Đôi' : 'Gia đình'}
        </Card.Text>
        <Button
          variant="danger"
          className="w-100"
          onClick={() => navigate(`/booking/${room.id}`)}
        >
          Đặt phòng
        </Button>
      </Card.Body>
    </Card>
  );
}

export default RoomCard;