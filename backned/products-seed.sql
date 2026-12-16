-- Kartly demo product seed.
-- 20 deterministic products per category, across all 22 categories (440 rows).
-- Each product gets its own id, name, brand, price, rating, and stock state.
-- image_url reuses the parent category image for now.
-- Safe to rerun: ON CONFLICT (id) DO NOTHING.

BEGIN;

DO $$
DECLARE
    category_count integer;
BEGIN
    SELECT COUNT(*) INTO category_count FROM categories;

    IF category_count < 22 THEN
        RAISE EXCEPTION
            'Expected at least 22 categories before loading demo products; found %.',
            category_count;
    END IF;
END;
$$;

INSERT INTO products (
    id,
    category_id,
    name,
    brand,
    image_url,
    price,
    compare_at_price,
    currency,
    discount_text,
    discount_percent,
    in_stock,
    rating,
    review_count,
    colors,
    sizes,
    created_at,
    updated_at
)
SELECT
    md5(category.id::text || ':kartly-demo-product:' || product_number)::uuid,
    category.id,

    CASE category.name
        WHEN 'Kids Wear'              THEN 'Kids Printed T-Shirt'
        WHEN 'Men''s Footwear'        THEN 'Men''s Casual Sneakers'
        WHEN 'Women''s Footwear'      THEN 'Women''s Everyday Flats'
        WHEN 'Bags, Belts & Wallets'  THEN 'Everyday Crossbody Bag'
        WHEN 'Office Wear'            THEN 'Classic Office Shirt'
        WHEN 'Men''s Ethnic Wear'     THEN 'Men''s Festive Kurta'
        WHEN 'Home Decor'             THEN 'Decorative Cushion Cover'
        WHEN 'Handbags'               THEN 'Structured Handbag'
        WHEN 'Headphones & Speakers'  THEN 'Wireless Headphones'
        WHEN 'Jewellery'              THEN 'Everyday Pendant Necklace'
        WHEN 'Size-Inclusive Styles'  THEN 'Inclusive Fit Cotton Top'
        WHEN 'Inclusive Styles'       THEN 'Adaptive Everyday Shirt'
        WHEN 'Ethnic Wear'            THEN 'Printed Ethnic Kurta'
        WHEN 'Casual Wear'            THEN 'Casual Cotton T-Shirt'
        WHEN 'Men''s Activewear'      THEN 'Men''s Training T-Shirt'
        WHEN 'Women''s Activewear'    THEN 'Women''s Active Leggings'
        WHEN 'Western Wear'           THEN 'Western Denim Jacket'
        WHEN 'Sportswear'             THEN 'Performance Training Tee'
        WHEN 'Loungewear'             THEN 'Soft Lounge Set'
        WHEN 'Watches'                THEN 'Classic Analog Watch'
        WHEN 'Grooming'               THEN 'Daily Grooming Kit'
        WHEN 'Beauty & Makeup'        THEN 'Everyday Makeup Kit'
        ELSE 'Kartly Demo Product'
    END || ' ' || lpad(product_number::text, 2, '0'),

    CASE (product_number % 6)
        WHEN 0 THEN 'Kartly Studio'
        WHEN 1 THEN 'Northstar'
        WHEN 2 THEN 'Everyday Co.'
        WHEN 3 THEN 'Urban Thread'
        WHEN 4 THEN 'Mira & Co.'
        ELSE 'Blue Finch'
    END,

    category.image_url,

    (299.00 + (product_number * 137.55))::numeric(10,2),
    (round((299.00 + (product_number * 137.55)) * 1.25, 2))::numeric(10,2),
    'INR',
    (10 + ((product_number * 3) % 41))::text || '% OFF',
    (10 + ((product_number * 3) % 41)),
    (product_number % 5) != 0,
    (3.5 + ((product_number % 15)::numeric / 10))::numeric(3,2),
    (product_number * 12),
    to_jsonb(ARRAY['Black','Blue','Beige']::text[]),
    to_jsonb(
        CASE
            WHEN category.name IN (
                'Headphones & Speakers',
                'Home Decor',
                'Bags, Belts & Wallets',
                'Handbags',
                'Jewellery',
                'Watches',
                'Grooming',
                'Beauty & Makeup'
            ) THEN ARRAY['One Size']::text[]
            ELSE ARRAY['S','M','L','XL']::text[]
        END
    ),
    NOW() - ((20 - product_number) * interval '1 day'),
    NOW()
FROM categories AS category
CROSS JOIN generate_series(1, 20) AS series(product_number)
ON CONFLICT (id) DO NOTHING;

COMMIT;

-- Verify: each category should show 20 products.
SELECT
    category.id       AS category_id,
    category.name     AS category_name,
    COUNT(product.id) AS product_count
FROM categories AS category
LEFT JOIN products AS product ON product.category_id = category.id
GROUP BY category.id, category.name
ORDER BY category.id;

SELECT COUNT(*) AS total_product_count FROM products;