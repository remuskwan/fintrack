-- Add notes and tags fields to categories
ALTER TABLE public.categories ADD COLUMN notes text;
ALTER TABLE public.categories ADD COLUMN tags  text[] NOT NULL DEFAULT '{}';
