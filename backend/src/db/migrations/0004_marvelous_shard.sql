ALTER TABLE "posts" ALTER COLUMN "title" SET DEFAULT '';--> statement-breakpoint
ALTER TABLE "posts" ALTER COLUMN "title" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "posts" ALTER COLUMN "description" SET DEFAULT '';--> statement-breakpoint
ALTER TABLE "posts" ALTER COLUMN "description" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "posts" ALTER COLUMN "image_urls" SET DEFAULT '[]'::jsonb;--> statement-breakpoint
ALTER TABLE "posts" ALTER COLUMN "image_urls" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "posts" ALTER COLUMN "options" SET DEFAULT '[]'::jsonb;--> statement-breakpoint
ALTER TABLE "posts" ALTER COLUMN "options" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "posts" ALTER COLUMN "option_votes" SET DEFAULT '{}'::jsonb;--> statement-breakpoint
ALTER TABLE "posts" ALTER COLUMN "option_votes" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "posts" ALTER COLUMN "blocks" SET DEFAULT '[]'::jsonb;--> statement-breakpoint
ALTER TABLE "posts" ALTER COLUMN "blocks" SET NOT NULL;