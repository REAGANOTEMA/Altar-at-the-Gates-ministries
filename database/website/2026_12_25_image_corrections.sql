-- 2026_12_25 image corrections for WEBSITE DB (altaratthegate_website)
-- Run AFTER importing altaratthegate_website.sql (or on an existing website DB).
-- Safe / rerunnable. Does not alter the original dump.

-- Remove duplicate hero slides (original dump imported the same 5 slides 3 times)
DELETE h FROM hero_slides h
JOIN hero_slides k ON k.sort_order = h.sort_order AND k.id < h.id;

-- Align hero slide images with their titles / frontend/src/components/cinematic/HeroSlider.tsx
UPDATE hero_slides
SET media_url = './imgs/all-members-and-directors-group-images.jpeg',
    fallback_image_url = './imgs/all-members-and-directors-group-images.jpeg'
WHERE sort_order = 1;

UPDATE hero_slides
SET media_url = './imgs/source-of-the-River-Nile.jpg',
    fallback_image_url = './imgs/source-of-the-River-Nile.jpg'
WHERE sort_order = 2;

UPDATE hero_slides
SET media_url = './imgs/vision-bearer-teaching-intercessors-also-use-this-image-because-it-is-the-best-of-her.jpeg',
    fallback_image_url = './imgs/vision-bearer-teaching-intercessors-also-use-this-image-because-it-is-the-best-of-her.jpeg'
WHERE sort_order = 3;

UPDATE hero_slides
SET media_url = './imgs/altar-members-prayer-watchers.jpeg',
    fallback_image_url = './imgs/altar-members-prayer-watchers.jpeg'
WHERE sort_order = 4;

UPDATE hero_slides
SET media_url = './imgs/vision-bearer-preaching-to-prayer-wariors.jpeg',
    fallback_image_url = './imgs/vision-bearer-preaching-to-prayer-wariors.jpeg'
WHERE sort_order = 5;

-- Mission cover images
UPDATE missions SET cover_image_url = './imgs/Migingo-Island.webp'
WHERE slug = 'migingo-island';

UPDATE missions SET cover_image_url = './imgs/Kaiso-Hoima Oil Region.jpg'
WHERE slug = 'kaiso-hoima-oil-region';

UPDATE missions SET cover_image_url = './imgs/Mt. moroto and napak.jpeg'
WHERE slug = 'moroto-napak';
