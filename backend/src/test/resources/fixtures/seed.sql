-- Synthetic test data only. No real users, properties or credentials.
SET NAMES utf8mb4;

INSERT INTO `property_types` (`id`, `name`, `slug`, `status`) VALUES
  (1, 'Can ho', 'can-ho', 'ACTIVE'),
  (2, 'Nha pho', 'nha-pho', 'ACTIVE');

INSERT INTO `users` (
  `id`, `full_name`, `email`, `phone`, `password_hash`, `role`, `status`,
  `email_verified`, `security_stamp`, `created_at`, `updated_at`
) VALUES (
  1, 'Fixture Admin', 'admin@example.test', NULL, NULL, 'ADMIN', 'ACTIVE',
  0, 'fixture-security-stamp', NOW(6), NOW(6)
);

INSERT INTO `projects` (
  `id`, `name`, `slug`, `project_code`, `address`, `developer`,
  `description`, `scale_info`, `price_info`, `legal_info`, `handover_year`,
  `sale_status`, `status`, `created_at`, `updated_at`
) VALUES (
  1, 'Fixture Project', 'fixture-project', 'FIX-01', 'Fixture Address',
  'Fixture Developer', 'Fixture project description', 'Fixture scale',
  'Fixture price', 'Fixture legal', 2030, 'SELLING', 'ACTIVE',
  NOW(6), NOW(6)
);

INSERT INTO `properties` (
  `id`, `code`, `title`, `slug`, `project_id`, `property_type_id`,
  `transaction_type`, `address`, `price`, `currency`, `price_negotiable`,
  `area`, `bedrooms`, `bathrooms`, `status`, `featured`, `verified`,
  `created_at`, `updated_at`, `published_at`
) VALUES
  (
    1, 'FIX-P1', 'Fixture Property', 'fixture-property', 1, 1,
    'SALE', 'Fixture Address', 2500000000, 'VND', 0,
    75.00, 2, 2, 'AVAILABLE', 1, 0,
    NOW(6), NOW(6), NOW(6)
  ),
  (
    2, 'FIX-P2', 'Fixture Rental', 'fixture-rental', NULL, 1,
    'RENT', 'Fixture Address 2', 15000000, 'VND', 1,
    50.00, 1, 1, 'AVAILABLE', 0, 0,
    NOW(6), NOW(6), NOW(6)
  );
