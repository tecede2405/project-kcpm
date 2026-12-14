import { Drawer, Menu, Grid, Layout } from 'antd';
import {
  MobileOutlined,
  LaptopOutlined,
  TabletOutlined,
  AppstoreOutlined,
  LogoutOutlined,
  LoginOutlined
} from '@ant-design/icons';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useCart } from '../context/CartContext';

const { Sider } = Layout;
const { useBreakpoint } = Grid;

function SidebarNav({ visible, onClose }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setCart } = useCart();
  const screens = useBreakpoint();
  const isDesktop = screens.md;

  const activeCategory = searchParams.get('category');
  const activeBrand = searchParams.get('brand');
  const isLoggedIn = Boolean(localStorage.getItem('token'));

  const brandMap = {
    iphone: 'Apple',
    samsung: 'Samsung',
    xiaomi: 'Xiaomi',
    oppo: 'Oppo',
    vivo: 'Vivo',
    asus: 'Asus',
    acer: 'Acer',
    dell: 'Dell',
    hp: 'HP',
    lenovo: 'Lenovo',
    apple: 'Apple',
  };

  const items = [
    {
      key: 'sub1',
      icon: <MobileOutlined />,
      label: 'Điện thoại',
      children: [
        { key: 'smartphone-iphone', label: 'iPhone' },
        { key: 'smartphone-samsung', label: 'Samsung' },
        { key: 'smartphone-xiaomi', label: 'Xiaomi' },
        { key: 'smartphone-oppo', label: 'Oppo' },
        { key: 'smartphone-vivo', label: 'Vivo' }
      ]
    },
    {
      key: 'sub2',
      icon: <LaptopOutlined />,
      label: 'Laptop',
      children: [
        { key: 'laptop-asus', label: 'Asus' },
        { key: 'laptop-acer', label: 'Acer' },
        { key: 'laptop-dell', label: 'Dell' },
        { key: 'laptop-hp', label: 'HP' },
        { key: 'laptop-lenovo', label: 'Lenovo' }
      ]
    },
    {
      key: 'sub3',
      icon: <TabletOutlined />,
      label: 'Máy tính bảng',
      children: [
        { key: 'tablet-samsung', label: 'Samsung' },
        { key: 'tablet-apple', label: 'iPad' },
        { key: 'tablet-xiaomi', label: 'Xiaomi' }
      ]
    }
  ];

  // Tìm key đang active để highlight trên Menu
  const selectedKey = (() => {
    if (!activeCategory || !activeBrand) return [];
    const normalizedBrand = activeBrand.toLowerCase();
    const matchedKey = Object.entries(brandMap).find(
      ([, val]) => val.toLowerCase() === normalizedBrand
    )?.[0];
    return matchedKey ? [`${activeCategory}-${matchedKey}`] : [`${activeCategory}-${normalizedBrand}`];
  })();

  const handleClick = (e) => {
    const [category, brandKey] = e.key.split('-');
    const brand = brandMap[brandKey] || brandKey;
    navigate(`/search?category=${category}&brand=${brand}`);
    onClose();
  };

  const handleLogout = () => {
    Swal.fire({
      title: 'Bạn có chắc chắn muốn đăng xuất?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Có, đăng xuất',
      cancelButtonText: 'Hủy',
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        setCart([]);
        onClose();
        Swal.fire({
          icon: 'success',
          title: 'Đăng xuất thành công',
          text: 'Shop hẹn gặp lại bạn nhé!',
          timer: 1800,
          showConfirmButton: false,
        });
        navigate('/login');
      }
    });
  };

  const renderFooterAction = () => (
    <div className="sidebar-footer">
      {isLoggedIn ? (
        <button
          type="button"
          className="sidebar-logout-btn"
          onClick={handleLogout}
        >
          <LogoutOutlined />
          <span>Đăng xuất</span>
        </button>
      ) : (
        <button
          type="button"
          className="sidebar-login-btn"
          onClick={() => {
            onClose();
            navigate('/login');
          }}
        >
          <LoginOutlined />
          <span>Đăng nhập</span>
        </button>
      )}
    </div>
  );

  if (isDesktop) {
    return (
      <Sider width={205} className="sidebar-modern">
        <Menu
          mode="inline"
          defaultOpenKeys={['sub1', 'sub2', 'sub3']}
          selectedKeys={selectedKey}
          items={items}
          onClick={handleClick}
          inlineIndent={14}
          className="sidebar-menu"
        />
        {renderFooterAction()}
      </Sider>
    );
  }

  return (
    <Drawer
      title={
        <span>
          <AppstoreOutlined className="me-2 text-primary" />
          Danh mục
        </span>
      }
      placement="left"
      onClose={onClose}
      open={visible}
      zIndex={10001}
      width={255}
      className="drawer-modern"
      styles={{
        mask: { backgroundColor: 'rgba(15, 23, 42, 0.45)', backdropFilter: 'blur(4px)' },
        body: { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '6px 0' }
      }}
    >
      <Menu
        mode="inline"
        defaultOpenKeys={['sub1', 'sub2', 'sub3']}
        selectedKeys={selectedKey}
        items={items}
        onClick={handleClick}
        inlineIndent={14}
        className="sidebar-menu"
      />
      {renderFooterAction()}
    </Drawer>
  );
}

export default SidebarNav;