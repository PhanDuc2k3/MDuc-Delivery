INSERT INTO shipment (id, shop_order_id, tracking_code, shop_name, service_area, handover_method, payment_status, status,
                      pickup_address, delivery_address)
VALUES ('10000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001',
        'MDUC-DEMO-001', 'Cửa hàng mẫu MDuc', 'DEMO_CITY', 'SHOP_PICKUP', 'PAID', 'WAITING_PICKUP',
        '12 Đường Mẫu, Thành phố Demo', '35 Đường Mẫu, Thành phố Demo')
ON CONFLICT (shop_order_id) DO NOTHING;
