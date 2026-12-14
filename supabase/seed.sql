-- ==============================================================================
-- BELOKIRI® Baseline Seed Data (Non-sensitive defaults for Foundation/CMS)
-- Note: Does NOT seed fake products or fake credentials (PRD Section 21.7).
-- ==============================================================================

-- Journal Categories (PRD Section 10)
insert into public.article_categories (name, slug, description)
values
  ('Culture', 'culture', 'Underground youth culture, subcultures, and movements.'),
  ('Art', 'art', 'Visual arts, graphic rebellion, and independent illustrators.'),
  ('Music', 'music', 'Punk, hardcore, hip-hop, and independent soundscapes.'),
  ('Street', 'street', 'Street photography, skate, and urban stories.'),
  ('Opinion', 'opinion', 'Critical essays, satire, and cultural commentary.'),
  ('Stories', 'stories', 'Profiles and narratives from independent creators.'),
  ('Creative Ideas', 'creative-ideas', 'Experimental design processes and creative manifestos.')
on conflict (slug) do nothing;

-- Default Site Settings (PRD Section 5 & 13.6)
insert into public.site_settings (key, value, is_public)
values
  (
    'hero',
    '{
      "headline": "MELAWAN SEPERLUNYA.",
      "subheadline": "Independent Streetwear for Independent Minds.",
      "cta_label": "SHOP NOW",
      "cta_href": "/shop",
      "image_url": ""
    }'::jsonb,
    true
  ),
  (
    'brand',
    '{
      "name": "BELOKIRI®",
      "tagline": "Melawan Seperlunya, Jualan Selamanya.",
      "logo_url": "",
      "whatsapp_number": "",
      "contact_email": "",
      "instagram_url": ""
    }'::jsonb,
    true
  ),
  (
    'seo',
    '{
      "default_title": "BELOKIRI® — Melawan Seperlunya, Jualan Selamanya.",
      "default_description": "Official Website & E-Commerce BELOKIRI® Independent Dark Streetwear & Creative Culture Platform."
    }'::jsonb,
    true
  )
on conflict (key) do nothing;
