import { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Card, Button, Image, Spinner } from 'react-bootstrap';

function Payment() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState({
    total_price: 0,
    status: null,
    hotel_name: '',
    city: '',
    room_type: '',
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchBooking = async () => {
      setIsLoading(true);
      try {
        const res = await axios.get(`http://localhost:5000/api/bookings/${bookingId}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        setBooking({
          total_price: res.data.total_price,
          status: res.data.status,
          hotel_name: res.data.hotel_name,
          city: res.data.city,
          room_type: res.data.room_type,
        });
      } catch (err) {
        console.error('Lỗi lấy thông tin đặt phòng:', err);
        alert('Lỗi lấy thông tin đặt phòng');
      } finally {
        setIsLoading(false);
      }
    };
    fetchBooking();
  }, [bookingId]);

  const checkStatus = async () => {
    setIsLoading(true);
    try {
      const res = await axios.get(`http://localhost:5000/api/bookings/${bookingId}/status`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      setBooking((prev) => ({ ...prev, status: res.data.status }));
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi kiểm tra trạng thái');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePayment = async () => {
    setIsLoading(true);
    try {
      const res = await axios.post(
        'http://localhost:5000/api/bookings/wait-confirm',
        { bookingId },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );
      alert(res.data.message);
      setBooking((prev) => ({ ...prev, status: 'waiting' }));
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi gửi yêu cầu thanh toán');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Bạn có chắc muốn hủy đặt phòng này?')) return;
    setIsLoading(true);
    try {
      const res = await axios.delete(`http://localhost:5000/api/bookings/${bookingId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      alert(res.data.message);
      navigate('/home');
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi hủy đặt phòng');
    } finally {
      setIsLoading(false);
    }
  };

  const handleContinueShopping = () => {
    navigate('/home');
  };

  return (
    <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
      <Card className="shadow-sm" style={{ maxWidth: '500px', width: '100%' }}>
        <Card.Body>
          {isLoading ? (
            <div className="text-center">
              <Spinner animation="border" variant="primary" />
              <p className="text-muted mt-2">Đang xử lý...</p>
            </div>
          ) : booking.status === 'paid' ? (
            
            <>
              <h2 className="text-center mb-4 text-success">Bạn đã thanh toán thành công</h2>
              <div className="text-center">
                <p><strong>Khách sạn:</strong> {booking.hotel_name}</p>
                <p><strong>Thành phố:</strong> {booking.city}</p>
                <p><strong>Loại phòng:</strong> {booking.room_type}</p>
                <p><strong>Tổng giá:</strong>{' '}
                  {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(booking.total_price)}
                </p>
              </div>
              <Button
                variant="primary"
                className="w-100 mb-3"
                onClick={handleContinueShopping}
              >
                Tiếp tục đặt phòng
              </Button>
              <Button
                variant="outline-danger"
                className="w-100"
                onClick={handleCancel}
                disabled={isLoading}
              >
                Hủy đặt phòng
              </Button>
            </>
          ) : (
            <>
              <h2 className="text-center mb-4 text-primary">Thanh toán</h2>
              <p className="text-center">
                <strong>Tổng giá:</strong>{' '}
                {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(booking.total_price)}
              </p>
              <p className="text-center">
                <strong>Trạng thái:</strong>{' '}
                {booking.status === 'pending' ? 'Chờ thanh toán' : booking.status === 'waiting' ? 'Đang chờ xác nhận' : 'Không xác định'}
              </p>
              <div className="d-flex justify-content-center">
                <Image
                  src="http://localhost:5000/uploads/qr_code.png"
                  alt="QR Code"
                  fluid
                  className="mb-3"
                  style={{ maxWidth: '200px' }}
                />
              </div>
              {booking.status === 'pending' && (
                <Button
                  variant="danger"
                  className="w-100 mb-3"
                  onClick={handlePayment}
                  disabled={isLoading}
                >
                  Hoàn tất thanh toán
                </Button>
              )}
              {booking.status === 'waiting' && (
                <Button
                  variant="primary"
                  className="w-100 mb-3"
                  onClick={checkStatus}
                  disabled={isLoading}
                >
                  Kiểm tra thanh toán
                </Button>
              )}
              {/* {booking.status === 'paid' && (
                <Button
                  variant="primary"
                  className="w-100 mb-3"
                  onClick={checkStatus}
                  disabled={isLoading}
                >
                  đặt phòng thành công, kiểm tra trạng thái
                </Button>
              )} */}
              <Button
                variant="outline-secondary"
                className="w-100"
                onClick={handleCancel}
                disabled={isLoading || booking.status === 'paid'}
              >
                Hủy đặt phòng
              </Button>
            </>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
}

export default Payment;