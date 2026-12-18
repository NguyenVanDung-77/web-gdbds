CREATE TABLE `amenities` (
  `id` bigint(20) NOT NULL,
  `icon` varchar(255) DEFAULT NULL,
  `name` varchar(100) NOT NULL,
  `slug` varchar(100) NOT NULL,
  `status` enum('ACTIVE','INACTIVE') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `articles` (
  `id` bigint(20) NOT NULL,
  `content` longtext DEFAULT NULL,
  `created_at` datetime(6) NOT NULL,
  `excerpt` text DEFAULT NULL,
  `published_at` datetime(6) DEFAULT NULL,
  `slug` varchar(255) NOT NULL,
  `status` enum('DRAFT','HIDDEN','PUBLISHED') NOT NULL,
  `thumbnail_url` varchar(500) DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  `author_id` bigint(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `audit_logs` (
  `id` bigint(20) NOT NULL,
  `request_id` varchar(36) NOT NULL,
  `actor_id` bigint(20) NOT NULL,
  `actor_role` varchar(30) NOT NULL,
  `http_method` varchar(10) NOT NULL,
  `endpoint` varchar(255) NOT NULL,
  `target_ids` varchar(255) DEFAULT NULL,
  `http_status` int(11) NOT NULL,
  `success` tinyint(1) NOT NULL,
  `duration_ms` bigint(20) NOT NULL,
  `created_at` timestamp(3) NOT NULL DEFAULT current_timestamp(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `consignments` (
  `id` bigint(20) NOT NULL,
  `address` varchar(500) DEFAULT NULL,
  `area` decimal(10,2) DEFAULT NULL,
  `bedrooms` int(11) DEFAULT NULL,
  `created_at` datetime(6) NOT NULL,
  `description` text DEFAULT NULL,
  `email` varchar(150) DEFAULT NULL,
  `expected_price` decimal(18,2) DEFAULT NULL,
  `full_name` varchar(150) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `status` enum('CONTACTED','CONVERTED','NEW','REJECTED','VERIFIED') NOT NULL,
  `transaction_type` enum('RENT','SALE') NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  `assigned_agent_id` bigint(20) DEFAULT NULL,
  `project_id` bigint(20) DEFAULT NULL,
  `property_type_id` bigint(20) DEFAULT NULL,
  `claimed_at` datetime(6) DEFAULT NULL,
  `completed_at` datetime(6) DEFAULT NULL,
  `bathrooms` int(11) DEFAULT NULL,
  `direction` enum('EAST','NORTH','NORTHEAST','NORTHWEST','SOUTH','SOUTHEAST','SOUTHWEST','WEST') DEFAULT NULL,
  `furniture_status` enum('BASIC','FULL','NONE') DEFAULT NULL,
  `legal_status` enum('OTHER','PINK_BOOK','SALE_CONTRACT','WAITING_BOOK') DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `converted_property_id` bigint(20) DEFAULT NULL,
  `submitted_by_user_id` bigint(20) DEFAULT NULL,
  `latitude` decimal(10,7) DEFAULT NULL,
  `longitude` decimal(10,7) DEFAULT NULL,
  `balcony_direction` enum('EAST','NORTH','NORTHEAST','NORTHWEST','SOUTH','SOUTHEAST','SOUTHWEST','WEST') DEFAULT NULL,
  `floor` int(11) DEFAULT NULL,
  `price_negotiable` bit(1) DEFAULT NULL,
  `property_status` enum('AVAILABLE','HIDDEN','RENTED','RESERVED','SOLD') DEFAULT NULL,
  `property_view` varchar(150) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `consignment_amenities` (
  `consignment_id` bigint(20) NOT NULL,
  `amenity_id` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `consignment_images` (
  `id` bigint(20) NOT NULL,
  `alt_text` varchar(255) DEFAULT NULL,
  `created_at` datetime(6) NOT NULL,
  `image_url` varchar(500) NOT NULL,
  `sort_order` int(11) NOT NULL,
  `consignment_id` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `favorites` (
  `id` bigint(20) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `property_id` bigint(20) NOT NULL,
  `user_id` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `inquiries` (
  `id` bigint(20) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `email` varchar(150) DEFAULT NULL,
  `full_name` varchar(150) NOT NULL,
  `message` text DEFAULT NULL,
  `phone` varchar(20) NOT NULL,
  `status` enum('APPOINTMENT','CANCELLED','CLOSED','CONTACTED','NEW') NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  `assigned_agent_id` bigint(20) DEFAULT NULL,
  `property_id` bigint(20) DEFAULT NULL,
  `user_id` bigint(20) DEFAULT NULL,
  `claimed_at` datetime(6) DEFAULT NULL,
  `completed_at` datetime(6) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `projects` (
  `id` bigint(20) NOT NULL,
  `address` varchar(500) DEFAULT NULL,
  `created_at` datetime(6) NOT NULL,
  `description` text DEFAULT NULL,
  `developer` varchar(255) DEFAULT NULL,
  `handover_year` int(11) DEFAULT NULL,
  `latitude` decimal(10,7) DEFAULT NULL,
  `legal_info` text DEFAULT NULL,
  `longitude` decimal(10,7) DEFAULT NULL,
  `name` varchar(255) NOT NULL,
  `project_code` varchar(50) DEFAULT NULL,
  `slug` varchar(255) NOT NULL,
  `status` enum('ACTIVE','INACTIVE') NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  `floor_plan_info` text DEFAULT NULL,
  `price_info` text DEFAULT NULL,
  `sale_status` enum('HANDED_OVER','SELLING','UPCOMING') NOT NULL,
  `scale_info` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `project_amenities` (
  `project_id` bigint(20) NOT NULL,
  `amenity_id` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `project_images` (
  `id` bigint(20) NOT NULL,
  `alt_text` varchar(255) DEFAULT NULL,
  `created_at` datetime(6) NOT NULL,
  `image_url` varchar(1000) NOT NULL,
  `sort_order` int(11) DEFAULT NULL,
  `is_thumbnail` tinyint(1) NOT NULL DEFAULT 0,
  `project_id` bigint(20) NOT NULL,
  `is_primary` bit(1) NOT NULL,
  `image_type` enum('COVER','FLOOR_PLAN','GALLERY','OVERVIEW') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `properties` (
  `id` bigint(20) NOT NULL,
  `area` decimal(10,2) DEFAULT NULL,
  `balcony_direction` enum('EAST','NORTH','NORTHEAST','NORTHWEST','SOUTH','SOUTHEAST','SOUTHWEST','WEST') DEFAULT NULL,
  `bathrooms` int(11) DEFAULT NULL,
  `bedrooms` int(11) DEFAULT NULL,
  `code` varchar(50) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `currency` varchar(3) NOT NULL,
  `deleted_at` datetime(6) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `direction` enum('EAST','NORTH','NORTHEAST','NORTHWEST','SOUTH','SOUTHEAST','SOUTHWEST','WEST') DEFAULT NULL,
  `featured` bit(1) NOT NULL,
  `floor` varchar(100) DEFAULT NULL,
  `furniture_status` enum('BASIC','FULL','NONE') DEFAULT NULL,
  `legal_status` enum('OTHER','PINK_BOOK','SALE_CONTRACT','WAITING_BOOK') DEFAULT NULL,
  `price` decimal(18,2) NOT NULL,
  `price_negotiable` bit(1) NOT NULL,
  `property_view` varchar(150) DEFAULT NULL,
  `published_at` datetime(6) DEFAULT NULL,
  `slug` varchar(255) NOT NULL,
  `status` enum('AVAILABLE','HIDDEN','RENTED','RESERVED','SOLD') NOT NULL,
  `title` varchar(255) NOT NULL,
  `transaction_type` enum('RENT','SALE') NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  `assigned_agent_id` bigint(20) DEFAULT NULL,
  `created_by` bigint(20) DEFAULT NULL,
  `project_id` bigint(20) DEFAULT NULL,
  `property_type_id` bigint(20) NOT NULL,
  `verified` bit(1) NOT NULL,
  `verified_at` datetime(6) DEFAULT NULL,
  `verified_by` bigint(20) DEFAULT NULL,
  `address` varchar(500) DEFAULT NULL,
  `latitude` decimal(10,7) DEFAULT NULL,
  `longitude` decimal(10,7) DEFAULT NULL,
  `building_amenities_text` text DEFAULT NULL,
  `deposit_months` int(11) DEFAULT NULL,
  `external_amenities_text` text DEFAULT NULL,
  `interior_description` text DEFAULT NULL,
  `monthly_costs_text` text DEFAULT NULL,
  `occupancy_status` enum('BUSINESS','LONG_TERM_CONTRACT','OCCUPIED','RENTED','VACANT') DEFAULT NULL,
  `payment_cycle_months` int(11) DEFAULT NULL,
  `sale_transfer_type` enum('BOOK_TRANSFER','PINK_BOOK_TRANSFER','SALE_CONTRACT_TRANSFER') DEFAULT NULL,
  `transfer_fee_description` text DEFAULT NULL,
  `property_condition_text` text DEFAULT NULL,
  `transfer_fee_buyer_text` text DEFAULT NULL,
  `transfer_fee_seller_text` text DEFAULT NULL,
  `price_note_text` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `property_amenities` (
  `property_id` bigint(20) NOT NULL,
  `amenity_id` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `property_images` (
  `id` bigint(20) NOT NULL,
  `alt_text` varchar(255) DEFAULT NULL,
  `created_at` datetime(6) NOT NULL,
  `image_url` varchar(1000) NOT NULL,
  `sort_order` int(11) DEFAULT NULL,
  `is_thumbnail` tinyint(1) NOT NULL DEFAULT 0,
  `property_id` bigint(20) NOT NULL,
  `is_primary` bit(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `property_types` (
  `id` bigint(20) NOT NULL,
  `name` varchar(100) NOT NULL,
  `slug` varchar(100) NOT NULL,
  `status` enum('ACTIVE','INACTIVE') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `revoked_tokens` (
  `token_id` varchar(36) NOT NULL,
  `expires_at` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `users` (
  `id` bigint(20) NOT NULL,
  `avatar_url` varchar(500) DEFAULT NULL,
  `created_at` datetime(6) NOT NULL,
  `email` varchar(150) NOT NULL,
  `full_name` varchar(150) NOT NULL,
  `password_hash` varchar(255) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `role` enum('ADMIN','AGENT','USER') NOT NULL,
  `status` enum('ACTIVE','BLOCKED') NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  `google_subject` varchar(255) DEFAULT NULL,
  `email_verified` tinyint(1) NOT NULL DEFAULT 0,
  `security_stamp` varchar(36) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

ALTER TABLE `amenities`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `UK26crry6wn4jr1tu04otkna7h5` (`slug`),
  ADD KEY `idx_amenities_slug` (`slug`);

ALTER TABLE `articles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `UKsn7al9fwhgtf98rvn8nxhjt4f` (`slug`),
  ADD KEY `idx_articles_slug` (`slug`),
  ADD KEY `idx_articles_status` (`status`),
  ADD KEY `idx_articles_published` (`published_at`),
  ADD KEY `FKe02fs2ut6qqoabfhj325wcjul` (`author_id`);

ALTER TABLE `audit_logs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_audit_request_id` (`request_id`),
  ADD KEY `idx_audit_actor` (`actor_id`),
  ADD KEY `idx_audit_created` (`created_at`),
  ADD KEY `idx_audit_success` (`success`);

ALTER TABLE `consignments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_consignments_status` (`status`),
  ADD KEY `idx_consignments_project` (`project_id`),
  ADD KEY `idx_consignments_agent` (`assigned_agent_id`),
  ADD KEY `FK3vuttlbdcpv5dgut8ms34j9oc` (`property_type_id`),
  ADD KEY `fk_consignments_converted_property` (`converted_property_id`),
  ADD KEY `FK8y4ln1rv7610g01o003nbw3wg` (`submitted_by_user_id`);

ALTER TABLE `consignment_amenities`
  ADD PRIMARY KEY (`consignment_id`,`amenity_id`),
  ADD KEY `fk_consignment_amenities_amenity` (`amenity_id`);

ALTER TABLE `consignment_images`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_consignment_images_consignment` (`consignment_id`),
  ADD KEY `idx_consignment_images_sort` (`consignment_id`,`sort_order`);

ALTER TABLE `favorites`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_favorite_user_property` (`user_id`,`property_id`),
  ADD KEY `idx_favorites_user` (`user_id`),
  ADD KEY `idx_favorites_property` (`property_id`);

ALTER TABLE `inquiries`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_inquiries_property` (`property_id`),
  ADD KEY `idx_inquiries_user` (`user_id`),
  ADD KEY `idx_inquiries_status` (`status`),
  ADD KEY `idx_inquiries_agent` (`assigned_agent_id`);

ALTER TABLE `projects`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `UKcxqk67qijm09gpgig8a997mb0` (`slug`),
  ADD KEY `idx_projects_slug` (`slug`),
  ADD KEY `idx_projects_status` (`status`),
  ADD KEY `idx_projects_sale_status` (`sale_status`);

ALTER TABLE `project_amenities`
  ADD UNIQUE KEY `uk_project_amenity` (`project_id`,`amenity_id`),
  ADD KEY `FKe8hs19dfafvc2q68rc2vfabqj` (`amenity_id`);

ALTER TABLE `project_images`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_project_images_project` (`project_id`),
  ADD KEY `idx_project_images_type` (`image_type`);

ALTER TABLE `properties`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `UK3sct5begnveppanerhm8d3i50` (`code`),
  ADD UNIQUE KEY `UKsxx1k606bl5uco51vugnld65h` (`slug`),
  ADD KEY `idx_properties_project` (`project_id`),
  ADD KEY `idx_properties_type` (`property_type_id`),
  ADD KEY `idx_properties_transaction` (`transaction_type`),
  ADD KEY `idx_properties_status` (`status`),
  ADD KEY `idx_properties_price` (`price`),
  ADD KEY `idx_properties_area` (`area`),
  ADD KEY `idx_properties_bedrooms` (`bedrooms`),
  ADD KEY `idx_properties_featured` (`featured`),
  ADD KEY `FK7i7j5sbv40lbcjvatccc49ivb` (`assigned_agent_id`),
  ADD KEY `FKci2fet5mvd39l06hnwdni7j73` (`created_by`),
  ADD KEY `FKifn5ls4m5qijhvyhgmp5i1one` (`verified_by`);

ALTER TABLE `property_amenities`
  ADD UNIQUE KEY `uk_property_amenity` (`property_id`,`amenity_id`),
  ADD KEY `FK5g4ktxqyl67p36qygdb6kxp0q` (`amenity_id`);

ALTER TABLE `property_images`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_property_images_property` (`property_id`);

ALTER TABLE `property_types`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `UKa90anubg4n1qhv35m03kneuxs` (`slug`),
  ADD KEY `idx_property_types_slug` (`slug`);

ALTER TABLE `revoked_tokens`
  ADD PRIMARY KEY (`token_id`),
  ADD KEY `idx_revoked_tokens_expires` (`expires_at`);

ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `UK6dotkott2kjsp8vw4d0m25fb7` (`email`),
  ADD UNIQUE KEY `uk_users_google_subject` (`google_subject`),
  ADD KEY `idx_users_email` (`email`),
  ADD KEY `idx_users_phone` (`phone`),
  ADD KEY `idx_users_role` (`role`);

ALTER TABLE `amenities`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

ALTER TABLE `articles`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

ALTER TABLE `audit_logs`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

ALTER TABLE `consignments`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

ALTER TABLE `consignment_images`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

ALTER TABLE `favorites`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

ALTER TABLE `inquiries`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

ALTER TABLE `projects`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

ALTER TABLE `project_images`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

ALTER TABLE `properties`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

ALTER TABLE `property_images`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

ALTER TABLE `property_types`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

ALTER TABLE `users`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

ALTER TABLE `articles`
  ADD CONSTRAINT `FKe02fs2ut6qqoabfhj325wcjul` FOREIGN KEY (`author_id`) REFERENCES `users` (`id`);

ALTER TABLE `consignments`
  ADD CONSTRAINT `FK3vuttlbdcpv5dgut8ms34j9oc` FOREIGN KEY (`property_type_id`) REFERENCES `property_types` (`id`),
  ADD CONSTRAINT `FK50r12xs087xiee5hap87iyfwl` FOREIGN KEY (`assigned_agent_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `FK8y4ln1rv7610g01o003nbw3wg` FOREIGN KEY (`submitted_by_user_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `FKqnqgu61bisoytcdpep2vy2c40` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`),
  ADD CONSTRAINT `fk_consignments_converted_property` FOREIGN KEY (`converted_property_id`) REFERENCES `properties` (`id`);

ALTER TABLE `consignment_amenities`
  ADD CONSTRAINT `fk_consignment_amenities_amenity` FOREIGN KEY (`amenity_id`) REFERENCES `amenities` (`id`),
  ADD CONSTRAINT `fk_consignment_amenities_consignment` FOREIGN KEY (`consignment_id`) REFERENCES `consignments` (`id`);

ALTER TABLE `consignment_images`
  ADD CONSTRAINT `fk_consignment_images_consignment` FOREIGN KEY (`consignment_id`) REFERENCES `consignments` (`id`);

ALTER TABLE `favorites`
  ADD CONSTRAINT `FKd1rhumcrlv6g55lt8eprudthc` FOREIGN KEY (`property_id`) REFERENCES `properties` (`id`),
  ADD CONSTRAINT `FKk7du8b8ewipawnnpg76d55fus` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

ALTER TABLE `inquiries`
  ADD CONSTRAINT `FK1pmm6v9cotqt9rss6csxku8m1` FOREIGN KEY (`assigned_agent_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `FKfks94q8sobcuibrudbr3im380` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `FKl34yfi8alk59ugdmv7nhj6qbd` FOREIGN KEY (`property_id`) REFERENCES `properties` (`id`);

ALTER TABLE `project_amenities`
  ADD CONSTRAINT `FKe8hs19dfafvc2q68rc2vfabqj` FOREIGN KEY (`amenity_id`) REFERENCES `amenities` (`id`),
  ADD CONSTRAINT `FKlh5prnr0n6ifgan8qgvugkc2o` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`);

ALTER TABLE `project_images`
  ADD CONSTRAINT `FKoej10untas4roy2rqxcmbdj42` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`);

ALTER TABLE `properties`
  ADD CONSTRAINT `FK7i7j5sbv40lbcjvatccc49ivb` FOREIGN KEY (`assigned_agent_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `FK9kogppid3dqet1tptnohat21d` FOREIGN KEY (`property_type_id`) REFERENCES `property_types` (`id`),
  ADD CONSTRAINT `FKci2fet5mvd39l06hnwdni7j73` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `FKev1rvgy8cdnmwc94rub8go6fc` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`),
  ADD CONSTRAINT `FKifn5ls4m5qijhvyhgmp5i1one` FOREIGN KEY (`verified_by`) REFERENCES `users` (`id`);

ALTER TABLE `property_amenities`
  ADD CONSTRAINT `FK5g4ktxqyl67p36qygdb6kxp0q` FOREIGN KEY (`amenity_id`) REFERENCES `amenities` (`id`),
  ADD CONSTRAINT `FKflie0u6fwgptlapkkqgpyh05` FOREIGN KEY (`property_id`) REFERENCES `properties` (`id`);

ALTER TABLE `property_images`
  ADD CONSTRAINT `FKemw5i1cysiorfaxfba7tgtpiu` FOREIGN KEY (`property_id`) REFERENCES `properties` (`id`);
