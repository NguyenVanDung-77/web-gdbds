
-- =====================================================
-- KHOI TAO DANH MUC LOAI BAT DONG SAN
-- VAN TIN LAND
-- =====================================================

INSERT INTO property_types (name, slug, status)
VALUES
    ('Căn hộ', 'can-ho', 'ACTIVE'),
    ('Biệt thự', 'biet-thu', 'ACTIVE'),
    ('Nhà phố', 'nha-pho', 'ACTIVE'),
    ('Đất nền', 'dat-nen', 'ACTIVE'),
    ('Shophouse', 'shophouse', 'ACTIVE'),
    ('Penthouse', 'penthouse', 'ACTIVE'),
    ('Officetel', 'officetel', 'ACTIVE')
ON DUPLICATE KEY UPDATE
    slug = property_types.slug;

-- =====================================================
-- CAP NHAT DANH MUC CU
-- =====================================================

UPDATE property_types
SET name = 'Căn hộ',
    status = 'ACTIVE'
WHERE slug = 'can-ho';

-- AN STUDIO KHOI DANH MUC LUA CHON
-- KHONG XOA DU LIEU CU

UPDATE property_types
SET status = 'INACTIVE'
WHERE slug = 'studio';
